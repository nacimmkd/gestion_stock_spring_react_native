# Gestion de stock — API

API REST de gestion de stock : catalogue de produits, mouvements d'entrée et de sortie, alertes de stock faible et tableau de bord. Elle sert de backend à l'application mobile React Native du dossier [`../mobile`](../mobile).

## Stack

| Élément | Version / choix |
|---|---|
| Langage | Java 17 |
| Framework | Spring Boot 4.1.1 (Web MVC, Data JPA, Validation, Actuator) |
| Base de données | PostgreSQL 16 |
| Migrations | Flyway |
| Documentation | springdoc-openapi (Swagger UI) |
| Divers | Lombok, Maven Wrapper, Docker |

## Fonctionnalités

- CRUD des produits, avec référence unique.
- Liste paginée avec recherche (nom du produit ou de la catégorie), filtre par catégorie et filtre par statut de stock.
- Entrées et sorties de stock, avec refus d'une sortie supérieure au stock disponible.
- Statut de stock calculé à partir de la quantité et du seuil d'alerte.
- Tableau de bord : totaux, répartition par statut et par catégorie.
- Liste, création, modification et suppression de catégories par espace.

## Démarrage

### Avec Docker (recommandé)

Depuis le dossier `api` :

```bash
docker compose up --build
```

Aucune configuration n'est nécessaire : `docker-compose.yml` fournit des valeurs par défaut pour la base (voir le tableau des variables). Pour les remplacer, créer un fichier `.env` à côté de `docker-compose.yml` :

```bash
cp .env.example .env      # puis renseigner les variables à changer
```

L'API écoute sur `http://localhost:8080`. Le port 8080 doit être libre sur la machine. Vérifier l'état des conteneurs avec `docker compose ps` : les deux services doivent passer en `healthy`.

Le fichier Compose ne déclare pas de volume nommé pour PostgreSQL. Quand PostgreSQL repart avec une base neuve, Flyway crée les tables au démarrage de l’API.

### En local

Prérequis : JDK 17 et une base PostgreSQL accessible sur `localhost:5432`.

Pour personnaliser les paramètres locaux, renseignez le fichier `.env` dans le dossier `api`.

```bash
createdb gestion_stock
cp .env.example .env      # puis renseigner les trois variables

./mvnw spring-boot:run
```

Flyway applique les migrations au démarrage, puis Hibernate valide le schéma.

Le lancement depuis la racine du dépôt ou depuis le dossier `api` charge automatiquement `api/.env`.

### Variables d'environnement

| Variable | Rôle | Défaut avec Docker Compose | Défaut en local |
|---|---|---|---|
| `POSTGRES_DB` | Nom de la base | `gestion_stock` | `gestion_stock` |
| `POSTGRES_USER` | Utilisateur PostgreSQL | `postgres` | `postgres` |
| `POSTGRES_PASSWORD` | Mot de passe | `123` | `123` |
| `POSTGRES_HOST` | Hôte de la base | `postgres` (fixé par le compose) | `localhost` |

Les valeurs par défaut du compose sont prévues pour le développement en local. Pour tout autre usage, définir au minimum `POSTGRES_PASSWORD` dans `.env`.

### Migrations de la base

La migration `src/main/resources/db/migration/V1__init.sql` crée les quatre tables `tenants`, `users`, `categories` et `products` sur une base vide. Elle ne charge aucune donnée de démonstration. Chaque produit doit appartenir au même espace que sa catégorie.

Cette version remplace l’ancien historique V1 à V5. Pour reprendre une ancienne base, sauvegardez-la puis importez ses données métier dans une base neuve initialisée par Flyway. Conservez l’historique de la nouvelle base.

## Connexion Google

Créez un client OAuth de type **Application Web** dans Google Cloud et enregistrez `http://localhost:8080/login/oauth2/code/google` dans les URI de redirection autorisés. Pour une plateforme publique, choisissez une audience externe. Google dispense les applications qui demandent uniquement `openid`, `email` et `profile` de la liste des utilisateurs de test. [Audience Google OAuth](https://support.google.com/cloud/answer/15549945)

Renseignez `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` dans `api/.env` ou dans l’environnement, puis redémarrez l’API. La connexion est activée automatiquement. Si un identifiant manque, la route de connexion renvoie HTTP 503.

| Variable | Valeur |
|---|---|
| `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` | Identifiants du client OAuth Google |
| `GOOGLE_REDIRECT_URI` | URI exacte enregistrée chez Google, par défaut `http://localhost:8080/login/oauth2/code/google` |
| `GOOGLE_LOGIN_SUCCESS_URL` | Destination après connexion, par défaut la valeur de `AUTH_WEB_ORIGIN` |
| `AUTH_WEB_ORIGIN` | Origine du client web pour CORS, par défaut `http://localhost:4200` |
| `AUTH_COOKIE_SECURE` | Utilisez `true` en production sous HTTPS. |
| `JWT_SECRET` | Clé aléatoire Base64 de 32 octets minimum. Générez-la avec `openssl rand -base64 32` et stockez-la hors du dépôt. |
| `JWT_ACCESS_TOKEN_DURATION` | Durée du jeton d’accès en secondes, par défaut `1800`. |
| `JWT_REFRESH_TOKEN_DURATION` | Durée du jeton de renouvellement en secondes, par défaut `604800`. |

Le client Angular lance une navigation du navigateur vers `/oauth2/authorization/google`. Spring redirige vers Google, qui renvoie le code à Spring sur `/login/oauth2/code/google`. Spring échange le code, vérifie l’identité, émet un JWT signé valable 30 minutes par défaut dans le cookie `STOCK_ACCESS` (HttpOnly, SameSite=Lax) et redirige le navigateur vers Angular sur `http://localhost:4200` par défaut. Les contrôles de santé restent publics et les endpoints de stock exigent un JWT valide associé à un compte actif.

La première connexion avec une adresse vérifiée par Google crée un espace privé vide. Les comptes existants conservent leur espace. Les connexions suivantes retrouvent le compte par le couple fournisseur et identifiant Google (`sub`). Un compte inactif est refusé à la connexion.

En développement, lancez Angular avec `npm start` depuis `web` et ouvrez `http://localhost:4200`. Le proxy défini dans `web/proxy.conf.json` transmet les chemins `/api/`, `/oauth2/` et `/login/oauth2/` à Spring sur le port 8080. En production, configurez le serveur web pour transmettre ces mêmes chemins à l’API sous la même origine.

Au chargement, Angular vérifie la connexion avec `GET /api/v1/auth/me`. Spring Security gère le cookie `XSRF-TOKEN` avec `csrf.spa()`. Angular le lit et ajoute automatiquement l’en-tête `X-XSRF-TOKEN` aux écritures, y compris à la déconnexion. Le cookie JWT `STOCK_ACCESS` reste HttpOnly.

Le champ `sub` du JWT contient l’UUID interne du compte. La connexion Google émet aussi un cookie HttpOnly `STOCK_REFRESH` valable 7 jours par défaut. Le navigateur l’envoie uniquement sur `/api/v1/auth/refresh`. Pour renouveler `STOCK_ACCESS`, envoyez un `POST` sur cette route avec l’en-tête `X-XSRF-TOKEN`. Une réponse `204` renouvelle le cookie d’accès sans prolonger la durée de vie du jeton de renouvellement. Ce dernier ne permet pas de consulter le stock.

`POST /api/v1/auth/logout` efface les deux cookies et incrémente la version des jetons de renouvellement du compte afin d’invalider immédiatement tous ses `STOCK_REFRESH` existants (y compris les copies). Une copie du jeton d’accès reste utilisable jusqu’à son expiration si le compte est toujours actif et ses droits inchangés.

Sans `JWT_SECRET`, une clé temporaire est générée au démarrage et les JWT précédents deviennent invalides. En production, configurez la même clé sur toutes les instances. Le début et le retour d’une connexion Google doivent atteindre la même instance. Spring utilise une session temporaire pour cet échange, puis l’invalide dès le retour de Google, en cas de succès comme d’échec. Si la connexion est abandonnée, elle expire après cinq minutes d’inactivité. Seul le JWT authentifie les requêtes API.

## Endpoints

Tous les endpoints sont sous le préfixe `/api/v1`.

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/products` | Liste paginée, avec recherche et filtres (`search`, `categoryId`, `status`, `page`, `size`, `sort`) |
| `GET` | `/products/{id}` | Détail d'un produit |
| `POST` | `/products` | Création d'un produit |
| `PUT` | `/products/{id}` | Modification de la fiche (hors quantité) |
| `PATCH` | `/products/{id}/stock` | Entrée ou sortie de stock |
| `DELETE` | `/products/{id}` | Suppression d'un produit |
| `GET` | `/categories` | Liste des catégories |
| `POST` | `/categories` | Crée une catégorie avec `{"name":"Informatique"}` et renvoie son identifiant et son nom (201). Le nom est obligatoire, limité à 255 caractères (400) et unique dans cet espace (409). |
| `PUT` | `/categories/{id}` | Renomme la catégorie avec `{"name":"Bureautique"}` et renvoie la catégorie mise à jour (200). Les mêmes règles de validation et d’unicité s’appliquent. |
| `DELETE` | `/categories/{id}` | Supprime une catégorie vide (204). Si des produits y sont associés, la suppression est refusée (409). |
| `GET` | `/dashboard` | Statistiques du stock |

Pour plus de détails (paramètres, corps de requête, réponses) ou pour tester les endpoints, ouvrir ces liens une fois la base et l'API démarrées :

- [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html) pour explorer et tester les endpoints dans le navigateur ;
- [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs) pour le schéma OpenAPI en JSON, utilisé pour générer les types TypeScript du mobile.
