# Frontend - React Application

Application React pour l'interface utilisateur de gestion des stages.

## Installation

```bash
npm install
```

## Lancement

```bash
npm run dev
```

Application disponible sur http://localhost:5173

## Build pour production

```bash
npm run build
```

## Structure

- `src/components/` : Composants réutilisables
  - `Layout.jsx` : Layout principal avec navigation
  - `ProtectedRoute.jsx` : Route protégée
- `src/contexts/` : Contexts React
  - `AuthContext.jsx` : Contexte d'authentification
- `src/pages/` : Pages de l'application
  - `Login.jsx` : Page de connexion
  - `Dashboard.jsx` : Tableau de bord
  - `Users.jsx` : Gestion des utilisateurs
  - `Stages.jsx` : Gestion des stages
  - `Assignments.jsx` : Gestion des affectations
  - `Messages.jsx` : Messagerie
  - `Documents.jsx` : Gestion des documents
  - `PfeProject.jsx` : Projet PFE
  - `Profile.jsx` : Profil utilisateur
- `src/services/` : Services API
  - `api.js` : Configuration Axios et endpoints API
- `src/hooks/` : Hooks personnalisés
- `src/utils/` : Utilitaires

## Configuration

Créer un fichier `.env` à la racine :

```env
VITE_API_URL=http://localhost:8000/api
```

## Composants principaux

### Layout
Composant principal avec navigation latérale adaptée au rôle de l'utilisateur.

### ProtectedRoute
Protège les routes nécessitant une authentification.

### Pages
Chaque page correspond à une fonctionnalité de l'application :
- Dashboard : Vue d'ensemble avec statistiques
- Users : Gestion CRUD des utilisateurs (Admin)
- Stages : Gestion des stages (Admin/Encadrant)
- Messages : Messagerie en temps réel
- Documents : Dépôt et téléchargement de documents
- PfeProject : Suivi du projet PFE avec étapes et livrables

## Services API

Le fichier `api.js` contient tous les endpoints API organisés par module :

- `authAPI` : Authentification
- `userAPI` : Utilisateurs
- `stageAPI` : Stages
- `assignmentAPI` : Affectations
- `conversationAPI` : Messagerie
- `documentAPI` : Documents
- `notificationAPI` : Notifications
- `dashboardAPI` : Dashboard
- `pfeAPI` : Projets PFE
- `profileAPI` : Profil utilisateur

## State Management

L'application utilise React Query (TanStack Query) pour :
- Gestion du cache des données
- Requêtes API optimisées
- Gestion des états de chargement
- Mise en cache automatique

## Authentification

L'authentification est gérée via `AuthContext` :
- Stockage du token dans localStorage
- Vérification automatique de l'authentification
- Gestion de la déconnexion
- Rôles utilisateur (Admin, Encadrant, Stagiaire)

## Styling

L'application utilise TailwindCSS avec une configuration personnalisée :
- Couleurs primaires personnalisées
- Classes utilitaires personnalisées (btn, input, card)
- Design responsive

## Navigation

La navigation est gérée par React Router avec :
- Routes protégées
- Navigation conditionnelle selon le rôle
- Layout partagé pour toutes les pages authentifiées

## WebSocket (Laravel Echo)

Pour activer le temps réel, installer et configurer Laravel Echo :

```bash
npm install laravel-echo pusher-js
```

Configuration dans `src/services/echo.js` (à créer) :

```javascript
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

window.Pusher = Pusher

const echo = new Echo({
  broadcaster: 'reverb',
  key: import.meta.env.VITE_REVERB_APP_KEY,
  wsHost: import.meta.env.VITE_REVERB_HOST,
  wsPort: import.meta.env.VITE_REVERB_PORT,
  wssPort: import.meta.env.VITE_REVERB_PORT,
  forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
  enabledTransports: ['ws', 'wss'],
})
```

## Développement

### Linter

```bash
npm run lint
```

### Preview du build

```bash
npm run preview
```
