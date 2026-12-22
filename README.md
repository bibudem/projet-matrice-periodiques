# Matrice des périodiques

Application web de gestion et de suivi des périodiques de la Direction des bibliothèques de l'Université de Montréal.

## Fonctionnalités

- Gestion des périodiques : fiches, archives, prix, historique, notes et plateformes
- Collecte des statistiques d'utilisation par le protocole SUSHI (COUNTER)
- Importation de données InCites
- Importations et mises à jour en lot à partir de fichiers Excel (prix, archives, statistiques)
- Rapports, tableaux de bord et export Excel
- Journal des modifications par périodique et par plateforme
- Authentification Microsoft Entra ID (comptes UdeM) avec deux niveaux d'accès

## Niveaux d'accès

| Rôle | Groupe Entra ID | Droits |
|---|---|---|
| Gestionnaire | `bib-aut-matrice-dev-gestionnaires` | Consultation et modification |
| Bibliothécaire | `bib-aut-matrice-dev-lecteurs` | Consultation seulement |

Les utilisateurs authentifiés qui n'appartiennent à aucun de ces groupes sont refusés.

## Technologies

- Frontend : Angular 12, Angular Material, Bootstrap, ApexCharts
- Backend : Node.js, Express, Passport (OAuth2 Azure)
- Base de données : MySQL

## Prérequis

- Node.js 18 ou plus récent
- Yarn 1.x
- Accès à un serveur MySQL contenant la base de l'application
- Accès au réseau de l'UdeM pour les services externes (SUSHI, Entra ID)

## Installation

```bash
# Frontend (racine du projet)
yarn install

# Backend
cd backend
npm install --ignore-scripts
```

L'option `--ignore-scripts` évite la compilation de `sqlite3`, une dépendance indirecte inutilisée qui échoue sur les versions récentes de Node.js.

## Configuration

Les fichiers de configuration contiennent des informations sensibles. Ils sont exclus du dépôt et doivent être créés manuellement dans `backend/`.

### `backend/config/config.json`

```json
{
  "serverPort": 9110,
  "host": "",
  "user": "",
  "password": "",
  "database": "",
  "clientID": "",
  "clientSecret": "",
  "redirectURI": "",
  "proxy": {},
  "mail": { "host": "", "port": 25, "secure": false, "from": "" }
}
```

| Clé | Description |
|---|---|
| `host`, `user`, `password`, `database` | Connexion MySQL (port 3306) |
| `clientID`, `clientSecret` | Application inscrite dans Entra ID |
| `redirectURI` | Adresse de retour OAuth, par exemple `https://<domaine>/api/auth/callback.js` |
| `proxy` | Proxy sortant, si le réseau l'exige |
| `mail` | Serveur SMTP pour les avis de fin d'importation |

### `backend/config/mail.js`

Module d'envoi des courriels exposant `mailEnvoyer(destinataire, sujet, html)`.

### `backend/.env`

```env
PORT=9110
NODE_ENV=development
SESSION_SECRET=
```

`SESSION_SECRET` doit être une longue chaîne aléatoire, différente pour chaque environnement.

## Démarrage en développement

```bash
# Backend (port 9110)
cd backend
npm start

# Frontend (http://localhost:4200)
npm run start:local
```

Le script `start:local` redirige les appels `/api` vers le backend (`proxy.local.conf.json`) et active l'option OpenSSL requise par Angular 12 sur les versions récentes de Node.js.

### Authentification simulée

En local, l'authentification Entra ID peut être remplacée par une connexion simulée permettant de choisir le profil Gestionnaire, Bibliothécaire ou sans accès. Pour l'activer, ajouter dans `backend/.env` :

```env
AUTH_SIMULEE=true
```

Ce mode est désactivé lorsque `NODE_ENV=production` et n'accepte que les requêtes provenant de la machine locale. Il ne doit jamais être activé sur un serveur.

## Production

```bash
# Frontend : génère dist/
yarn build

# Backend
cd backend
npm run start:prod
```

En production, le serveur web doit transmettre les requêtes `/api/*` au backend en retirant le préfixe `/api`, et `NODE_ENV` doit valoir `production`.

## Structure

```
backend/
  auth/          Authentification et contrôle des rôles
  controllers/   Logique des routes
  models/        Accès aux données
  routes/        Définition des routes Express
  util/          Connexion MySQL et utilitaires
  server.js      Point d'entrée
src/app/
  components/    Écrans de l'application
  services/      Appels à l'API et authentification
```

## Auteurs et responsabilité

- Développement : Natalia Jabinschi
- Responsable : DRIN, Direction des bibliothèques, Université de Montréal

## Licence

Distribué sous licence MIT. Voir le fichier [LICENSE](LICENSE).
