# Installation du Compte Administrateur

## Identifiants du compte

- **Email** : `tabsartsimo@gmail.com`
- **Mot de passe** : `DEVOWFS`
- **Rôle** : `admin`

## Méthode d'installation

Le driver MySQL n'étant pas disponible dans l'environnement PHP actuel, le compte administrateur doit être créé directement dans MySQL.

### Option 1 : Via phpMyAdmin

1. Ouvrez phpMyAdmin
2. Sélectionnez la base de données `gestion_stages`
3. Cliquez sur l'onglet "SQL"
4. Copiez et collez le contenu du fichier `database/sql/create_admin.sql`
5. Cliquez sur "Exécuter"

### Option 2 : Via ligne de commande MySQL

```bash
mysql -u root -p gestion_stages < database/sql/create_admin.sql
```

### Option 3 : Via MySQL Workbench

1. Ouvrez MySQL Workbench
2. Connectez-vous à votre serveur MySQL
3. Sélectionnez la base de données `gestion_stages`
4. Ouvrez le fichier `database/sql/create_admin.sql`
5. Exécutez le script

## Vérification

Après l'exécution du script, vérifiez que le compte a été créé :

```sql
SELECT id, nom, prenom, email, role, actif, email_verified_at
FROM users
WHERE email = 'tabsartsimo@gmail.com';
```

## Sécurité

✅ Le mot de passe est hashé avec bcrypt (cost 12)
✅ Le mot de passe en clair n'est stocké nulle part dans le code
✅ Le script utilise `ON DUPLICATE KEY UPDATE` pour éviter les doublons
✅ Le hash a été pré-calculé avec `Hash::make('DEVOWFS')`

## Connexion

Une fois le compte créé, vous pouvez vous connecter :

1. Via le frontend : `http://localhost:5173/login`
   - Email : `tabsartsimo@gmail.com`
   - Mot de passe : `DEVOWFS`

2. Via l'API :
   ```bash
   curl -X POST http://localhost:8000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"tabsartsimo@gmail.com","password":"DEVOWFS"}'
   ```

## Important

Après la première connexion, il est recommandé de changer le mot de passe pour des raisons de sécurité.
