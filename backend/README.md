# Backend - API Laravel

API REST pour l'application de gestion des stages.

## Installation

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
```

## Lancement

```bash
php artisan serve
```

Serveur disponible sur http://localhost:8000

## WebSocket (Reverb)

```bash
php artisan reverb:start
```

WebSocket disponible sur ws://localhost:8080

## Structure

- `app/Http/Controllers/Api/` : Contrôleurs API
- `app/Models/` : Modèles Eloquent
- `app/Policies/` : Policies d'autorisation
- `app/Http/Requests/` : Form Requests de validation
- `database/migrations/` : Migrations de base de données
- `routes/api.php` : Routes API
- `routes/channels.php` : Channels WebSocket

## Routes API

### Authentification
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/me` - Profil utilisateur
- `PUT /api/profile` - Mettre à jour le profil
- `PUT /api/profile/password` - Changer le mot de passe

### Utilisateurs (Admin)
- `GET /api/users` - Liste des utilisateurs
- `POST /api/users` - Créer un utilisateur
- `GET /api/users/{id}` - Détails utilisateur
- `PUT /api/users/{id}` - Modifier utilisateur
- `DELETE /api/users/{id}` - Supprimer utilisateur
- `PATCH /api/users/{id}/status` - Activer/Désactiver

### Stages (Admin/Encadrant)
- `GET /api/stages` - Liste des stages
- `POST /api/stages` - Créer un stage (Admin)
- `GET /api/stages/{id}` - Détails stage
- `PUT /api/stages/{id}` - Modifier stage (Admin)
- `DELETE /api/stages/{id}` - Supprimer stage (Admin)
- `PATCH /api/stages/{id}/status` - Modifier statut

### Affectations (Admin)
- `GET /api/assignments` - Liste des affectations
- `POST /api/assignments` - Créer une affectation
- `PUT /api/assignments/{id}` - Modifier affectation
- `DELETE /api/assignments/{id}` - Supprimer affectation

### Mes stagiaires (Encadrant)
- `GET /api/my-interns` - Liste de mes stagiaires
- `GET /api/my-interns/{id}` - Détails d'un stagiaire

### Mon encadrant (Stagiaire)
- `GET /api/my-supervisor` - Informations de mon encadrant

### Messagerie (Encadrant/Stagiaire)
- `GET /api/conversations` - Liste des conversations
- `POST /api/conversations` - Créer conversation privée
- `GET /api/conversations/{id}` - Détails conversation
- `GET /api/conversations/{id}/messages` - Messages d'une conversation
- `POST /api/conversations/{id}/messages` - Envoyer un message
- `POST /api/messages/{id}/read` - Marquer comme lu
- `POST /api/announcements` - Créer annonce (Encadrant)

### Documents
- `GET /api/documents` - Liste des documents
- `POST /api/documents` - Déposer un document (Stagiaire)
- `GET /api/documents/{id}` - Détails document
- `GET /api/documents/{id}/download` - Télécharger document
- `DELETE /api/documents/{id}` - Supprimer document

### Notifications
- `GET /api/notifications` - Liste des notifications
- `POST /api/notifications/{id}/read` - Marquer comme lue
- `POST /api/notifications/read-all` - Tout marquer comme lu

### Dashboard
- `GET /api/dashboard` - Données du tableau de bord
- `GET /api/statistics` - Statistiques (Admin/Encadrant)

### PFE
- `GET /api/pfe-projects` - Liste des projets PFE
- `POST /api/pfe-projects` - Créer projet PFE (Admin)
- `GET /api/pfe-projects/{id}` - Détails projet PFE
- `PUT /api/pfe-projects/{id}` - Modifier projet PFE
- `GET /api/pfe-projects/{projectId}/phases` - Étapes du projet
- `PUT /api/pfe-phases/{id}` - Modifier étape (Stagiaire)
- `PATCH /api/pfe-phases/{id}/status` - Modifier statut étape (Stagiaire)
- `GET /api/pfe-projects/{projectId}/deliverables` - Livrables du projet
- `POST /api/pfe-deliverables` - Déposer livrable (Stagiaire)
- `PUT /api/pfe-deliverables/{id}` - Modifier livrable
- `DELETE /api/pfe-deliverables/{id}` - Supprimer livrable
- `POST /api/pfe-deliverables/{id}/review` - Réviser livrable (Encadrant)

## Sécurité

Toutes les routes API (sauf login et reset password) sont protégées par Sanctum.

Les policies vérifient les autorisations :
- `UserPolicy` : Gestion des utilisateurs
- `StagePolicy` : Gestion des stages
- `ConversationPolicy` : Accès aux conversations
- `DocumentPolicy` : Accès aux documents
- `PfeProjectPolicy` : Accès aux projets PFE
