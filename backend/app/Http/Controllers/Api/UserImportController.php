<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\XlsxReader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class UserImportController extends Controller
{
    private const COLUMNS = ['email', 'password', 'role'];

    private const MAX_USERS = 500;

    private const ROLES = [
        'admin' => 'admin',
        'administrateur' => 'admin',
        'encadrant' => 'encadrant',
        'stagiaire' => 'stagiaire',
    ];

    public function store(Request $request, XlsxReader $reader)
    {
        $request->validate([
            'fichier' => 'required|file|extensions:xlsx|max:2048',
        ], [
            'fichier.required' => 'Veuillez choisir un fichier Excel.',
            'fichier.extensions' => 'Le fichier doit être au format .xlsx.',
            'fichier.max' => 'Le fichier ne doit pas dépasser 2 Mo.',
        ]);

        try {
            $rows = $reader->read($request->file('fichier')->getRealPath());
        } catch (RuntimeException $e) {
            $this->fail([$e->getMessage()]);
        }

        [$accounts, $password] = $this->validateRows($rows, $request->user()->estAdmin());

        // Mot de passe commun : un seul hachage pour tout le lot
        $hash = Hash::make($password);

        // Tout ou rien : aucun compte n'est créé si l'un d'eux échoue
        DB::transaction(function () use ($accounts, $hash) {
            foreach ($accounts as $account) {
                User::create($account + ['password' => $hash, 'actif' => true]);
            }
        });

        return response()->json([
            'message' => count($accounts) . ' compte(s) créé(s).',
            'created' => count($accounts),
        ], 201);
    }

    /**
     * @return array{0: array<int, array<string, string>>, 1: string}
     */
    private function validateRows(array $rows, bool $byAdmin): array
    {
        $header = array_map(fn ($value) => Str::lower(trim($value)), reset($rows) ?: []);
        // Conserver les numéros de ligne Excel pour les messages d'erreur
        $rows = array_slice($rows, 1, null, true);

        if (count($header) !== 3 || array_diff(self::COLUMNS, $header)) {
            $this->fail(['La première ligne doit contenir exactement les colonnes Email, Password et Role.']);
        }

        if (!$rows) {
            $this->fail(['Le fichier ne contient aucun utilisateur.']);
        }

        if (count($rows) > self::MAX_USERS) {
            $this->fail(['Le fichier ne doit pas dépasser ' . self::MAX_USERS . ' utilisateurs.']);
        }

        $columns = array_flip($header);
        $accounts = $errors = $seen = [];
        $password = null;

        $existing = User::withTrashed()->pluck('email')
            ->mapWithKeys(fn ($email) => [Str::lower($email) => true]);

        foreach ($rows as $number => $cells) {
            $email = trim($cells[$columns['email']] ?? '');
            $rowPassword = $cells[$columns['password']] ?? '';
            $role = self::ROLES[Str::lower(trim($cells[$columns['role']] ?? ''))] ?? null;
            $key = Str::lower($email);
            $password ??= $rowPassword;

            if (array_diff(array_keys($cells), $columns)) {
                $errors[] = "Ligne {$number} : seules les colonnes Email, Password et Role sont autorisées.";
            }

            if (Validator::make(['email' => $email], ['email' => 'required|email|max:255'])->fails()) {
                $errors[] = "Ligne {$number} : adresse e-mail absente ou invalide.";
            } elseif (isset($existing[$key])) {
                $errors[] = "Ligne {$number} : {$email} est déjà utilisé.";
            } elseif (isset($seen[$key])) {
                $errors[] = "Ligne {$number} : {$email} figure déjà à la ligne {$seen[$key]}.";
            }

            if (mb_strlen($rowPassword) < 8) {
                $errors[] = "Ligne {$number} : le mot de passe doit contenir au moins 8 caractères.";
            } elseif ($rowPassword !== $password) {
                $errors[] = "Ligne {$number} : le mot de passe doit être identique sur toutes les lignes.";
            }

            if ($role === null) {
                $errors[] = "Ligne {$number} : rôle invalide (Admin, Encadrant ou Stagiaire).";
            } elseif ($role === 'admin' && !$byAdmin) {
                $errors[] = "Ligne {$number} : seul un administrateur peut créer un compte administrateur.";
            }

            $seen[$key] ??= $number;
            $accounts[] = ['email' => $email, 'role' => $role] + $this->namesFromEmail($email);
        }

        if ($errors) {
            $this->fail($errors);
        }

        return [$accounts, $password];
    }

    // Le fichier n'a pas de colonne nom : « jean.dupont@… » donne Jean Dupont
    private function namesFromEmail(string $email): array
    {
        $parts = preg_split('/[._\-+]+/', Str::before($email, '@'), -1, PREG_SPLIT_NO_EMPTY);
        $parts = array_map(fn ($part) => Str::ucfirst($part), $parts);

        return [
            'prenom' => array_shift($parts) ?? '',
            'nom' => implode(' ', $parts),
        ];
    }

    private function fail(array $errors): never
    {
        throw ValidationException::withMessages(['fichier' => $errors]);
    }
}
