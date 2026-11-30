# Bibliothèque Libre — Catalogue public

Ce dépôt PUBLIC contient uniquement des notices bibliographiques (séries, titres, numéros de tomes, ISBN, dates et éditeurs). Il est distinct du dépôt Android privé `115-maker/bibliotheque-libre-s25`.

**Aucune bibliothèque personnelle, sauvegarde chiffrée, donnée d'appareil ni clé de signature ne doit être publiée ici.**

## Actualisation
Le fichier `catalogue.json` est une ressource statique, renouvelée par un workflow GitHub Actions quotidien. L'application Android peut le lire en HTTPS sans compte ni publication de la liste d'albums de son utilisateur.

Adresse du catalogue : https://raw.githubusercontent.com/115-maker/bibliotheque-libre-catalogue/main/catalogue.json

Les données issues de calendriers tiers peuvent être incomplètes ou contenir des erreurs. Le champ « possédé » reste géré exclusivement sur le téléphone. Les correspondances de séries ambiguës ne doivent pas être appliquées automatiquement.

## Sécurité
- Aucune requête ou donnée personnelle de l'utilisateur n'est transmise à ce dépôt.
- Seuls des faits bibliographiques sont stockés ; aucune image ou donnée de collection.
- Les mises à jour refusent les données dépassant les limites, les dates invalides et le HTML exécutable.
- Le stockage de l'application est séparé et local ; ce dépôt ne contient aucun APK ni fichier Keystore.
- GitHub Actions utilise uniquement `GITHUB_TOKEN` et les permissions minimales de publication du JSON, sans jeton personnel.

## Limites
L'actualisation dépend de la disponibilité et des conditions d'utilisation des calendriers publics. Le fichier préexistant est conservé si la collecte échoue. Certaines éditions restent à vérifier auprès des éditeurs.
