# Configuration du Compte Administrateur Principal

## Informations du compte

- **Email** : `tabsartsimo@gmail.com`
- **Rôle** : `admin`
- **Statut** : `actif`

## Méthodes de création du compte administrateur

### Méthode 1 : Via Seeder (Recommandée pour le déploiement initial)

1. Configurez le mot de passe par défaut dans le fichier `.env` :
   ```bash
   ADMIN_PASSWORD=VotreMotDePasseSecurise123!
   ```

2. Exécutez le seeder :
   ```bash
   php artisan db:seed --class=AdminSeeder
   ```

   Ou exécutez tous les seeders :
   ```bash
   php artisan db:seed
   ```

**Note** : Le seeder vérifie si l'administrateur existe déjà et ne crée pas de doublon.

### Méthode 2 : Via Commande Artisan (Recommandée pour la gestion manuelle)

1. Créer avec un mot de passe interactif :
   ```bash
   php artisan admin:create
   ```

   Le système vous demandera d'entrer et confirmer le mot de passe.

2. Créer avec des arguments en ligne de commande :
   ```bash
   php artisan admin:create tabsartsimo@gmail.com "VotreMotDePasse123!"
   ```

3. Mettre à jour un compte existant (forcer la mise à jour) :
   ```bash
   php artisan admin:create tabsartsimo@gmail.com "NouveauMotDePasse123!" --force
   ```

## Sécurité

### ⚠️ IMPORTANT

- **NE JAMAIS** stocker le mot de passe en clair dans le code source ou sur GitHub
- Le mot de passe est hashé avec `Hash::make()` de Laravel (bcrypt)
- Changez le mot de passe après la première connexion
- Utilisez un mot de passe fort (minimum 8 caractères, majuscules, minuscules, chiffres, caractères spéciaux)

### Bonnes pratiques

1. Définissez `ADMIN_PASSWORD` dans le fichier `.env` (non versionné)
2. Ne committez jamais le fichier `.env` dans le repository
3. Utilisez des variables d'environnement pour les secrets
4. Changez le mot de passe par défaut immédiatement après la première connexion

## Vérification de l'authentification

Après la création du compte, vous pouvez vérifier qu'il fonctionne correctement :

1. Via API (curl ou Postman) :
   ```bash
   curl -X POST http://localhost:8000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"tabsartsimo@gmail.com","password":"VotreMotDePasse"}'
   ```

2. Via Frontend :
   - Accédez à `http://localhost:5173/login`
   - Entrez l'email et le mot de passe
   - Vous serez redirigé vers le dashboard Admin

## Protection des routes Admin

Les routes protégées par le middleware `role:admin` sont déjà configurées dans `routes/api.php` :

```php
Route::middleware('auth:sanctum')->group(function () {
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::patch('/users/{id}/status', [UserController::class, 'updateStatus']);
        Route::apiResource('stages', StageController::class);
        Route::patch('/stages/{id}/status', [StageController::class, 'updateStatus']);
        Route::apiResource('assignments', AssignmentController::class);
        Route::get('/statistics', [DashboardController::class, 'statistics']);
    });
});
```

Seuls les utilisateurs avec le rôle `admin` peuvent accéder à ces routes.

## Réinitialisation du mot de passe

Si vous avez oublié le mot de passe de l'administrateur :

1. Utilisez la commande avec l'option `--force` :
   ```bash
   php artisan admin:create tabsartsimo@gmail.com "NouveauMotDePasse" --force
   ```

2. Ou utilisez la fonctionnalité de réinitialisation de mot de passe de l'application :
   ```bash
   POST /api/auth/forgot-password
   POST /api/auth/reset-password
   ```

## Dépannage

### Erreur : "Un compte avec l'email existe déjà"

Le compte administrateur existe déjà. Utilisez l'option `--force` pour le mettre à jour :
```bash
php artisan admin:create tabsartsimo@gmail.com "NouveauMotDePasse" --force
```

### Erreur : "Les mots de passe ne correspondent pas"

Assurez-vous que vous entrez le même mot de passe lors de la confirmation.

### Erreur : "Le mot de passe doit contenir au moins 8 caractères"

Le mot de passe doit avoir un minimum de 8 caractères pour des raisons de sécurité.

## Structure du compte

Le compte administrateur créé a les propriétés suivantes :

| Champ | Valeur |
|-------|--------|
| nom | Admin |
| prenom | Principal |
| email | tabsartsimo@gmail.com |
| role | admin |
| actif | true |
| email_verified_at | (date actuelle) |

## Notes supplémentaires

- Le modèle `User` utilise le trait `HasApiTokens` de Laravel Sanctum pour l'authentification API
- Le middleware `CheckRole` vérifie que l'utilisateur a le rôle requis
- Les policies (`UserPolicy`) autorisent les administrateurs à effectuer toutes les actions sur les utilisateurs
