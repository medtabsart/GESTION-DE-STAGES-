<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EncadrantStagiaire;
use App\Models\User;
use App\Services\Filieres;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query()->with('filieres');

        if ($request->filled('role')) {
            $query->where('role', $request->role);
        }

        if ($request->filled('statut')) {
            $query->where('actif', $request->statut === 'actif');
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate(min($request->integer('per_page', 15), 200)));
    }

    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'telephone' => 'nullable|string|max:20',
            'role' => 'required|in:admin,encadrant,stagiaire',
            'etablissement' => 'nullable|string|max:255',
            'filiere' => 'nullable|string|max:255',
            'fonction' => 'nullable|string|max:255',
            'service' => 'nullable|string|max:255',
            'filieres_encadrees' => 'nullable|string|max:500',
        ]);

        $user = DB::transaction(function () use ($request) {
            $user = User::create([
                'nom' => $request->nom,
                'prenom' => $request->prenom,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'telephone' => $request->telephone,
                'role' => $request->role,
                'etablissement' => $request->etablissement,
                'filiere' => $request->filiere,
                'fonction' => $request->fonction,
                'service' => $request->service,
                'actif' => true,
            ]);

            if ($user->role === 'encadrant') {
                Filieres::definir($user, Filieres::liste($request->filieres_encadrees));
            }
            Filieres::affecter($user);

            return $user;
        });

        return response()->json($user, 201);
    }

    /**
     * Import depuis un fichier Excel (lu côté navigateur). Tout ou rien.
     * Un encadrant ne peut créer que des stagiaires, qui lui sont affectés.
     */
    public function import(Request $request)
    {
        // le hachage de 100 mots de passe peut dépasser les 30 s par défaut de PHP
        set_time_limit(180);

        $auteur = $request->user();
        $roles = $auteur->estAdmin() ? 'admin,encadrant,stagiaire' : 'stagiaire';

        $rows = collect($request->input('users', []))->map(function ($row) {
            $row = array_map(fn ($v) => is_scalar($v) ? trim((string) $v) : $v, (array) $row);
            $row['email'] = mb_strtolower($row['email'] ?? '');
            $row['role'] = mb_strtolower(($row['role'] ?? '') ?: 'stagiaire');
            return $row;
        })->all();

        $lignes = [];
        foreach (array_keys($rows) as $i) {
            // la ligne 1 du fichier contient les titres
            $numero = $rows[$i]['ligne'] ?? $i + 2;
            foreach (['nom', 'prenom', 'email', 'role', 'password', 'telephone', 'etablissement', 'filiere', 'fonction', 'service'] as $champ) {
                $lignes["users.$i.$champ"] = "$champ (ligne $numero)";
            }
        }

        Validator::make(['users' => $rows], [
            'users' => 'required|array|min:1|max:100',
            'users.*.nom' => 'required|string|max:255',
            'users.*.prenom' => 'required|string|max:255',
            'users.*.email' => 'required|email|distinct|unique:users,email',
            'users.*.role' => "required|in:$roles",
            'users.*.password' => 'nullable|string|min:8',
            'users.*.telephone' => 'nullable|string|max:20',
            'users.*.etablissement' => 'nullable|string|max:255',
            'users.*.filiere' => 'nullable|string|max:500',
            'users.*.fonction' => 'nullable|string|max:255',
            'users.*.service' => 'nullable|string|max:255',
        ], [
            'users.required' => 'Le fichier ne contient aucune ligne.',
            'users.max' => 'Importez 100 lignes au maximum à la fois.',
            'required' => ':attribute : valeur obligatoire.',
            'email' => ':attribute : adresse e-mail invalide.',
            'distinct' => ':attribute : présent deux fois dans le fichier.',
            'unique' => ':attribute : un compte existe déjà avec cette adresse.',
            'in' => ':attribute : valeur non autorisée.',
            'min.string' => ':attribute : 8 caractères minimum.',
            'max.string' => ':attribute : texte trop long.',
        ], $lignes)->validate();

        if ($auteur->estEncadrant()) {
            $rows = $this->limiterAuxFilieres($rows, $auteur);
        }

        $encadrants = [];
        $stagiaires = [];

        $crees = DB::transaction(function () use ($rows, $auteur, &$encadrants, &$stagiaires) {
            $crees = collect($rows)->map(function ($row) use ($auteur, &$encadrants, &$stagiaires) {
            $genere = empty($row['password']) ? Str::random(10) : null;

            $user = User::create([
                'nom' => $row['nom'],
                'prenom' => $row['prenom'],
                'email' => $row['email'],
                'password' => Hash::make($genere ?? $row['password']),
                'role' => $row['role'],
                'telephone' => ($row['telephone'] ?? '') ?: null,
                'etablissement' => ($row['etablissement'] ?? '') ?: null,
                // pour un encadrant, la colonne liste les filières qu'il encadre
                'filiere' => $row['role'] === 'encadrant' ? null : (($row['filiere'] ?? '') ?: null),
                'fonction' => ($row['fonction'] ?? '') ?: null,
                'service' => ($row['service'] ?? '') ?: null,
                'actif' => true,
            ]);

            if ($auteur->estEncadrant()) {
                EncadrantStagiaire::create([
                    'encadrant_id' => $auteur->id,
                    'stagiaire_id' => $user->id,
                    'date_debut' => now()->toDateString(),
                    'actif' => true,
                ]);
            }

            if ($user->role === 'encadrant') {
                $encadrants[] = [$user, Filieres::liste($row['filiere'] ?? '')];
            } else {
                $stagiaires[] = $user;
            }

            // le mot de passe n'est renvoyé que s'il a été généré ici
            return [...$user->only('prenom', 'nom', 'email', 'role'), 'password' => $genere];
            });

            foreach ($encadrants as [$encadrant, $codes]) {
                Filieres::definir($encadrant, $codes);
            }
            foreach ($stagiaires as $stagiaire) {
                Filieres::affecter($stagiaire);
            }

            return $crees;
        });

        return response()->json(['users' => $crees], 201);
    }

    // Un encadrant n'importe que dans ses filières, et jamais dans celles d'un collègue
    private function limiterAuxFilieres(array $rows, User $encadrant): array
    {
        $miennes = $encadrant->filieres()->pluck('filiere')->all();

        foreach ($rows as $i => $row) {
            $code = Filieres::code($row['filiere'] ?? '');

            if ($code === '' && count($miennes) === 1) {
                $code = $rows[$i]['filiere'] = $miennes[0];
            }

            $autre = Filieres::encadrantDe($code);
            if (($miennes && !in_array($code, $miennes)) || ($autre && $autre !== $encadrant->id)) {
                $numero = $row['ligne'] ?? $i + 2;
                throw ValidationException::withMessages([
                    'filiere' => "filiere (ligne $numero) : indiquez une de vos filières" . ($miennes ? ' (' . implode(', ', $miennes) . ').' : '.'),
                ]);
            }
        }

        return $rows;
    }

    public function show(User $user)
    {
        $this->authorize('view', $user);
        return response()->json($user);
    }

    public function update(Request $request, User $user)
    {
        $this->authorize('update', $user);

        $request->validate([
            'nom' => 'sometimes|required|string|max:255',
            'prenom' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:users,email,' . $user->id,
            'telephone' => 'nullable|string|max:20',
            'role' => 'sometimes|required|in:admin,encadrant,stagiaire',
            'etablissement' => 'nullable|string|max:255',
            'filiere' => 'nullable|string|max:255',
            'fonction' => 'nullable|string|max:255',
            'service' => 'nullable|string|max:255',
            'filieres_encadrees' => 'nullable|string|max:500',
        ]);

        DB::transaction(function () use ($request, $user) {
            $ancienne = (string) $user->filiere;

            $user->update($request->only([
                'nom', 'prenom', 'email', 'telephone',
                'role', 'etablissement', 'filiere',
                'fonction', 'service'
            ]));

            if ($user->role !== 'encadrant') {
                Filieres::definir($user, []);
            } elseif ($request->has('filieres_encadrees')) {
                Filieres::definir($user, Filieres::liste($request->filieres_encadrees));
            }

            if ($user->wasChanged(['filiere', 'role'])) {
                Filieres::affecter($user, $ancienne);
            }
        });

        return response()->json($user);
    }

    public function destroy(User $user)
    {
        $this->authorize('delete', $user);
        $user->delete();
        return response()->json(['message' => 'Utilisateur supprimé.']);
    }

    public function updateStatus(Request $request, User $user)
    {
        $this->authorize('updateStatus', $user);

        $request->validate([
            'actif' => 'required|boolean',
        ]);

        $user->update(['actif' => $request->actif]);

        return response()->json($user);
    }
}
