# Application Web de Gestion des Stages et de Communication

Application web complète pour la gestion des stages et la communication entre stagiaires, encadrants et administrateurs.

## 📋 Table des matières

- [Présentation](#présentation)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [Structure du projet](#structure-du-projet)
- [Documentation API](#documentation-api)

## 🎯 Présentation

Cette application centralise la gestion des stages et la communication, remplaçant les échanges dispersés (WhatsApp, e-mail, papier) par une plateforme unique, sécurisée et traçable.

### Rôles

- **Administrateur** : Gère les comptes, stages, affectations et statistiques
- **Encadrant** : Suit les stagiaires, communique, valide les livrables PFE
- **Stagiaire** : Suit son stage, communique, dépose documents, gère son PFE

## ✨ Fonctionnalités

### Fonctionnalités principales
- ✅ Authentification sécurisée avec Laravel Sanctum
- ✅ Gestion des utilisateurs (CRUD, activation/désactivation)
- ✅ Gestion des stages avec suivi de progression
- ✅ Affectation stagiaire-encadrant
- ✅ Messagerie individuelle et collective en temps réel
- ✅ Dépôt et gestion de documents
- ✅ Notifications en temps réel
- ✅ Tableau de bord personnalisé par rôle
- ✅ Module PFE complet (étapes, livrables, validation)

### Module PFE
- Fiche projet avec contexte, problématique, objectifs
- 7 étapes de réalisation avec dates limites individuelles
- Gestion des livrables avec versioning
- Révision et validation par l'encadrant
- Suivi de l'avancement automatique

## 🛠 Stack technique

### Backend
- **Framework** : Laravel 11
- **PHP** : 8.2+
- **Base de données** : MySQL 8
- **Authentification** : Laravel Sanctum
- **Temps réel** : Laravel Reverb (WebSocket)
- **Validation** : Form Requests

### Frontend
- **Framework** : React 18
- **Build** : Vite
- **Routing** : React Router 6
- **HTTP Client** : Axios
- **State Management** : React Query (TanStack Query)
- **Styling** : TailwindCSS
- **Icons** : Lucide React

## 📦 Prérequis

- PHP 8.2 ou supérieur
- Composer 2.x
- Node.js 18+ et npm
- MySQL 8
- Git

## 🚀 Installation

### 1. Cloner le projet

```bash
git clone <repository-url>
cd gestion-de-stage-PFE
```

### 2. Installation Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

### 3. Installation Frontend

```bash
cd ../frontend
npm install
```

### 4. Configuration Base de données

Éditez `backend/.env` :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gestion_stages
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe
```

Créez la base de données MySQL :

```sql
CREATE DATABASE gestion_stages CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Exécuter les migrations

```bash
cd backend
php artisan migrate
```

### 6. Configuration CORS

Dans `backend/.env`, configurez les domaines autorisés :

```env
SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost
```

## ⚙️ Configuration

### Backend (.env)

```env
APP_NAME="Gestion Stages"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Base de données
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gestion_stages
DB_USERNAME=root
DB_PASSWORD=

# Laravel Reverb (WebSocket)
REVERB_APP_ID=local
REVERB_APP_KEY=local-key
REVERB_APP_SECRET=local-secret
REVERB_HOST="localhost"
REVERB_PORT=8080
REVERB_SCHEME=http
```

### Frontend (.env)

Créez `frontend/.env` :

```env
VITE_API_URL=http://localhost:8000/api
```

## 🏃 Lancement

### Lancer le backend

```bash
cd backend
php artisan serve
```

Backend disponible sur : http://localhost:8000

### Lancer le serveur WebSocket (Reverb)

```bash
cd backend
php artisan reverb:start
```

WebSocket disponible sur : ws://localhost:8080

### Lancer le frontend

```bash
cd frontend
npm run dev
```

Frontend disponible sur : http://localhost:5173

## 📁 Structure du projet

```
gestion-de-stage-PFE/
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/    # Contrôleurs API
│   │   │   ├── Middleware/          # Middleware personnalisés
│   │   │   └── Requests/           # Form Requests de validation
│   │   ├── Models/                 # Modèles Eloquent
│   │   ├── Policies/               # Policies d'autorisation
│   │   ├── Providers/              # Service Providers
│   │   └── Events/                 # Events pour broadcasting
│   ├── config/                     # Configuration Laravel
│   ├── database/
│   │   └── migrations/             # Migrations de base de données
│   ├── routes/
│   │   ├── api.php                 # Routes API
│   │   └── channels.php            # Channels WebSocket
│   └── public/                     # Point d'entrée public
│
└── frontend/
    ├── src/
    │   ├── components/             # Composants React réutilisables
    │   ├── contexts/               # Contexts (Auth, etc.)
    │   ├── pages/                  # Pages de l'application
    │   ├── services/               # Services API (Axios)
    │   ├── hooks/                  # Hooks personnalisés
    │   ├── utils/                  # Utilitaires
    │   ├── App.jsx                 # Composant principal
    │   └── main.jsx                # Point d'entrée
    ├── public/                     # Fichiers statiques
    └── tailwind.config.js         # Configuration Tailwind
```

## 📚 Documentation API

### Authentification

#### Connexion
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}
```

#### Déconnexion
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

#### Profil utilisateur
```http
GET /api/auth/me
Authorization: Bearer {token}
```

### Utilisateurs (Admin uniquement)

#### Liste des utilisateurs
```http
GET /api/users?role=stagiaire&statut=actif
Authorization: Bearer {token}
```

#### Créer un utilisateur
```http
POST /api/users
Authorization: Bearer {token}
Content-Type: application/json

{
  "nom": "Dupont",
  "prenom": "Jean",
  "email": "jean.dupont@example.com",
  "password": "password123",
  "role": "stagiaire",
  "telephone": "0612345678",
  "etablissement": "Université X",
  "filiere": "Informatique"
}
```

### Stages

#### Liste des stages
```http
GET /api/stages?statut=en_cours
Authorization: Bearer {token}
```

#### Créer un stage
```http
POST /api/stages
Authorization: Bearer {token}
Content-Type: application/json

{
  "intitule": "Stage Développement Web",
  "description": "Développement d'une application web",
  "organisme": "Entreprise XYZ",
  "date_debut": "2024-01-01",
  "date_fin": "2024-06-30",
  "statut": "a_venir",
  "stagiaire_id": 1,
  "encadrant_id": 2
}
```

### Messagerie

#### Liste des conversations
```http
GET /api/conversations
Authorization: Bearer {token}
```

#### Envoyer un message
```http
POST /api/conversations/{id}/messages
Authorization: Bearer {token}
Content-Type: application/json

{
  "contenu": "Bonjour, comment allez-vous ?"
}
```

### Documents

#### Liste des documents
```http
GET /api/documents?type=rapport_final
Authorization: Bearer {token}
```

#### Déposer un document
```http
POST /api/documents
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "titre": "Rapport final",
  "type": "rapport_final",
  "fichier": <fichier>,
  "stage_id": 1
}
```

### PFE

#### Créer un projet PFE
```http
POST /api/pfe-projects
Authorization: Bearer {token}
Content-Type: application/json

{
  "titre": "Application de gestion",
  "contexte": "Contexte du projet",
  "problematique": "Problématique",
  "objectifs": "Objectifs",
  "technologies": "React, Laravel",
  "stagiaire_id": 1
}
```

#### Mettre à jour le statut d'une étape
```http
PATCH /api/pfe-phases/{id}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "statut": "terminee"
}
```

## 🔒 Sécurité

- Authentification par jetons (Laravel Sanctum)
- Policies pour les autorisations
- Validation des données côté backend
- Protection CSRF
- Rate limiting sur la connexion
- Stockage sécurisé des fichiers hors du dossier public
- Hachage des mots de passe (bcrypt)

## 📝 Notes importantes

- PHP doit être installé sur votre système pour exécuter le backend Laravel
- Le frontend React nécessite Node.js
- Les fichiers sont stockés dans `storage/app/private` (non accessible publiquement)
- Le téléchargement des fichiers passe par une route API protégée
- Les messages en temps réel nécessitent le serveur Reverb

## 🤝 Contribution

Ce projet suit les spécifications du cahier des charges fourni. Toute modification doit respecter les exigences fonctionnelles et non fonctionnelles définies.

## 📄 Licence

Ce projet est développé dans le cadre d'un PFE.
