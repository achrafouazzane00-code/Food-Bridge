FOOD BRIDGE - PIGCA
Plateforme Intelligente de Gestion des Dons Alimentaires
========================================================

1. PRESENTATION
---------------

Food Bridge (PIGCA) est une application web qui organise le cycle complet
d'un don alimentaire, depuis sa declaration par un donateur jusqu'a sa
distribution a un beneficiaire.

La plateforme met en relation six profils :
- Visiteur
- Donateur
- Association
- Livreur
- Beneficiaire
- Administrateur


2. FONCTIONNALITES PRINCIPALES
------------------------------

- Inscription, connexion et authentification JWT.
- Espaces et tableaux de bord adaptes a chaque role.
- Creation et suivi des dons alimentaires.
- Validation ou refus des dons par l'administrateur.
- Adoption des dons valides par les associations.
- Creation et planification des collectes.
- Proposition d'offres de livraison payantes ou humanitaires.
- Acceptation d'une offre et refus automatique des autres offres.
- Lancement et finalisation des livraisons.
- Notifications sur la plateforme et notifications par e-mail.
- Entree des dons livres dans le stock alimentaire.
- Creation d'aides alimentaires a partir des produits en stock.
- Decrementation automatique du stock.
- Livraison des aides alimentaires selon le meme principe que les collectes.
- Confirmation de reception de l'aide par le beneficiaire.
- Consultation des associations actives par les beneficiaires.
- Cartographie interactive des collectes et aides disponibles.
- Statistiques, filtres, recherche et suivi de l'impact.


3. TECHNOLOGIES
---------------

Backend :
- Java 21
- Spring Boot 4
- Spring Web MVC
- Spring Data JPA / Hibernate
- Spring Security
- JWT avec JJWT
- Spring Mail
- MySQL
- Maven

Frontend :
- React 19
- Vite 8
- React Router
- Axios
- Recharts
- Lucide React / React Icons
- CSS et styles React


4. ARCHITECTURE
---------------

Backend :
src/main/java/ma/emsi/PIGCA/
  administrateur/
  aide_alimentaire/
  association/
  beneficiaire/
  collecte/
  common/
  config/
  don/
  donateur/
  ligne_aide/
  livreur/
  offreLivraison/
  produit/
  security/
  stockAlimentaire/
  utilisateur/

Frontend :
picga-frontend/src/
  api/
  assets/
  components/
  pages/


5. PREREQUIS
------------

- Java JDK 21
- Node.js et npm
- MySQL
- Git


6. CONFIGURATION DE LA BASE DE DONNEES
--------------------------------------

Creer une base MySQL :

CREATE DATABASE pigca_db;

La configuration par defaut utilise :
- URL : jdbc:mysql://localhost:3306/pigca_db
- Utilisateur : root
- Mot de passe : vide

Ces valeurs peuvent etre remplacees avec les variables d'environnement
DB_URL, DB_USERNAME et DB_PASSWORD.


7. VARIABLES D'ENVIRONNEMENT
----------------------------

Les secrets ne doivent jamais etre ajoutes dans GitHub.

Variables disponibles :
- SERVER_PORT : port backend, 8085 par defaut
- DB_URL : URL JDBC MySQL
- DB_USERNAME : utilisateur MySQL
- DB_PASSWORD : mot de passe MySQL
- MAIL_USERNAME : adresse Gmail utilisee par Spring Mail
- MAIL_PASSWORD : mot de passe d'application Gmail
- GEMINI_API_KEY : cle API du service d'intelligence artificielle
- JWT_SECRET : secret JWT encode en Base64, obligatoire en production

Exemple PowerShell avant le lancement :

$env:DB_USERNAME="root"
$env:DB_PASSWORD=""
$env:MAIL_USERNAME="votre-adresse@gmail.com"
$env:MAIL_PASSWORD="votre-mot-de-passe-application"
$env:GEMINI_API_KEY="votre-cle-api"
$env:JWT_SECRET="une-cle-base64-securisee-d-au-moins-256-bits"

En developpement local, une cle JWT de secours permet de demarrer sans
configurer JWT_SECRET. Cette cle publique ne doit jamais etre utilisee pour
un environnement accessible sur Internet.

Attention : les anciennes cles exposees dans le projet doivent etre
revoquees et remplacees avant toute mise en production.


8. LANCEMENT DU BACKEND
-----------------------

Depuis la racine du projet :

.\mvnw.cmd spring-boot:run

API disponible sur :
http://localhost:8085


9. LANCEMENT DU FRONTEND
------------------------

Dans un deuxieme terminal :

cd picga-frontend
npm install
npm run dev

Application disponible sur :
http://localhost:5173


10. VERIFICATION
----------------

Backend :
.\mvnw.cmd test

Frontend :
cd picga-frontend
npm run lint
npm run build


11. WORKFLOW METIER
-------------------

1. Le donateur declare un don.
2. L'administrateur valide ou refuse le don.
3. Une association adopte un don valide.
4. Une collecte recherchant un livreur est creee.
5. Les livreurs proposent chacun une offre.
6. L'association accepte une offre.
7. Les autres offres deviennent refusees.
8. Le livreur lance puis finalise la livraison.
9. L'association integre les produits au stock.
10. L'association prepare une aide alimentaire.
11. Les quantites utilisees sont retirees du stock.
12. Un livreur prend en charge la livraison de l'aide.
13. Le beneficiaire confirme la reception.


12. SECURITE ET PUBLICATION
---------------------------

- Ne jamais publier de mot de passe, de cle API ou de secret JWT.
- Ne pas versionner target/, dist/, node_modules/, uploads/ ou les fichiers .env.
- Utiliser des variables d'environnement en production.
- Changer immediatement toute cle qui a deja ete exposee.
- Configurer CORS avec les domaines reels lors du deploiement.
- Utiliser HTTPS pour les environnements publics.


13. DEPOT GITHUB
----------------

Depot configure :
https://github.com/achrafouazzane00-code/Food-Bridge

Commandes habituelles :

git add .
git commit -m "Initialisation de la plateforme Food Bridge"
git push -u origin main


14. AUTEUR ET CONTEXTE
----------------------

Projet de fin d'annees : PIGCA
Nom public de la plateforme : Food Bridge
Objectif : reduire le gaspillage alimentaire et faciliter la distribution
solidaire grace a une gestion numerique, logistique et intelligente.
