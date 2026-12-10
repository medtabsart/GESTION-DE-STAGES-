<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Vérifier si l'administrateur existe déjà pour éviter les doublons
        $admin = User::where('email', 'tabsartsimo@gmail.com')->first();

        if (!$admin) {
            // Mot de passe sécurisé par défaut (doit être changé après la première connexion)
            // Il est recommandé de définir ADMIN_PASSWORD dans le fichier .env
            $defaultPassword = env('ADMIN_PASSWORD', 'Admin@2024!');

            User::create([
                'nom' => 'Admin',
                'prenom' => 'Principal',
                'email' => 'tabsartsimo@gmail.com',
                'password' => Hash::make($defaultPassword),
                'role' => 'admin',
                'actif' => true,
                'email_verified_at' => now(),
            ]);

            $this->command->info('Compte administrateur principal créé avec succès.');
            $this->command->warn('Email: tabsartsimo@gmail.com');
            $this->command->warn('Mot de passe: ' . $defaultPassword);
            $this->command->warn('IMPORTANT: Changez ce mot de passe après la première connexion!');
        } else {
            $this->command->info('Le compte administrateur existe déjà. Aucune création nécessaire.');
        }
    }
}
