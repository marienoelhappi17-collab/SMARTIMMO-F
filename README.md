# SmartImmo : interface de gestion locative

React 19, TypeScript, Vite, React Router, Tailwind CSS 4. Interface mobile-first.
Elle se branche sur l'API du dépôt backend.

## Installation

```bash
npm install
cp .env.example .env      # puis adapter si besoin
npm run dev
```

L'application s'ouvre sur http://localhost:5173. L'API doit tourner sur http://localhost:3005.
Vérifier les types et le build : `npm run build`.

## Variables d'environnement

| Variable | Rôle |
|---|---|
| VITE_API_URL | URL de l'API (http://localhost:3005/api) |

## Comptes de démonstration (mot de passe : `Password123!`)

| E-mail | Rôle |
|---|---|
| bailleur@test.com | Bailleur, avec bâtiments, baux et loyers de démonstration |
| bailleur2@test.com | Second bailleur, sans bien |
| aicha@demo.test | Locataire avec un bail actif |

## Pages

| Route | Accès | Contenu |
|---|---|---|
| /register | Public | Inscription du bailleur, erreurs champ par champ |
| /login | Public | Connexion, renvoi du lien de vérification |
| /verify-email | Public | Confirmation de l'adresse e-mail |
| /forgot-password, /reset-password | Public | Mot de passe oublié |
| /accept-invite | Public | Activation du compte locataire invité |
| /dashboard | Connecté | Tableau de bord selon le rôle |
| /profile | Connecté | Informations et changement de mot de passe |
| /buildings, /buildings/:id | Bailleur | Bâtiments, taux d'occupation, plan des logements |
| /tenants, /tenants/:id | Bailleur | Locataires, invitation, fiche avec arriérés et historique |
| /leases/new | Bailleur | Création d'un bail |
| /loyers | Bailleur | Loyers du mois : générer, encaisser, relancer |
| /espace-locataire | Locataire | Ses loyers et ses paiements, en lecture seule |
| /unauthorized | Public | Page 403 |

## Architecture

- `src/api.ts` : appels HTTP, ajout du jeton, renouvellement automatique sur 401, déconnexion si le renouvellement échoue.
- `src/context/AuthContext.tsx` : utilisateur, `login()`, `logout()`, rechargement de la session via `/auth/me`.
- `src/components/ProtectedRoute.tsx`, `RoleRoute.tsx` : routes réservées aux utilisateurs connectés ou à certains rôles.
- `src/routes/index.tsx` : toutes les routes.
- Les rôles sont toujours vérifiés côté serveur : masquer un lien dans React ne protège rien.

## Captures d'écran

À ajouter dans `docs/` : inscription, connexion, tableau de bord, bâtiments, plan d'un bâtiment, locataires, fiche locataire, nouveau bail, loyers du mois, espace locataire, page 403, y compris en largeur 360 px.
