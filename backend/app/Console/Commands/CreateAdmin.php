<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdmin extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'admin:create {email?} {password?} {--force}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Créer ou mettre à jour le compte administrateur principal';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = $this->argument('email') ?? 'tabsartsimo@gmail.com';
        $password = $this->argument('password');
        $force = $this->option('force');

        // Vérifier si l'utilisateur existe déjà
        $admin = User::where('email', $email)->first();

        if ($admin && !$force) {
            $this->error("Un compte avec l'email {$email} existe déjà.");
            $this->info("Utilisez l'option --force pour le mettre à jour.");
            return self::FAILURE;
        }

        // Demander le mot de passe s'il n'est pas fourni
        if (!$password) {
            $password = $this->secret('Entrez le mot de passe pour l\'administrateur:');
            
            if (!$password) {
                $this->error('Le mot de passe est requis.');
                return self::FAILURE;
            }

            $confirmPassword = $this->secret('Confirmez le mot de passe:');

            if ($password !== $confirmPassword) {
                $this->error('Les mots de passe ne correspondent pas.');
                return self::FAILURE;
            }

            if (strlen($password) < 8) {
                $this->error('Le mot de passe doit contenir au moins 8 caractères.');
                return self::FAILURE;
            }
        }

        // Créer ou mettre à jour l'administrateur
        $userData = [
            'nom' => 'Admin',
            'prenom' => 'Principal',
            'email' => $email,
            'password' => Hash::make($password),
            'role' => 'admin',
            'actif' => true,
            'email_verified_at' => now(),
        ];

        if ($admin) {
            $admin->update($userData);
            $this->info("Compte administrateur mis à jour avec succès.");
        } else {
            User::create($userData);
            $this->info("Compte administrateur créé avec succès.");
        }

        $this->table(
            ['Email', 'Rôle', 'Statut'],
            [[$email, 'admin', 'actif']]
        );

        $this->warn('IMPORTANT: Changez ce mot de passe après la première connexion!');

        return self::SUCCESS;
    }
}
