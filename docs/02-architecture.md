# 02. Architecture technique

## Données (`donnees/*.tsv`, UTF-8, tabulations)
- `evenements.tsv` : ville, titre, debut, fin, lieu, categorie, prix, url (+ colonnes ajoutées). Dates `AAAA-MM-JJ`.
- Autres : descriptions, actus, lieux (à voir), salles, restos, cinemas, marches, bonsplans, rentrer, horaires, acces, meteo, vacances, coordonnees, adresses, adresses-evenements, balades, inscriptions (épreuves sportives), films-affiches, sponsorises (vide tant qu'aucun contrat réel).
- `outils/credits-affiches.tsv` : crédit de chaque visuel venant d'une API (affiché sur la fiche).
- `outils/images-generiques.txt` : images interdites (le build les ignore).
- `outils/categories-publiees.txt` : catégories connues du code publié ; le build range les autres en « spectacle » pour ne pas casser l'app.

## Code (`outils/app-src/`)
- `index.html`, `css/app.css`, `css/polices.css` (polices intégrées, aucun appel externe).
- `js/` : base, agenda, fiche, decouvrir, restos, soiree, horaires, parcours, favoris, pratique, stories, menus (onglets et sous-menus), app, retour (geste retour), voyage, partage, seances, scan (signaler une affiche), compte, perso (chargé avant compte), avis (désactivé : `AVIS_ON=false`), legal, carte + leaflet, velo, sponso, saisons, donnees.template.
- Un onglet en panne affiche un message, le reste continue de marcher.
- Menus : 5 onglets en bas sur téléphone (Événements, Cinéma, Itinéraire, Découvrir, Restos) ; Favoris, recherche et menu ☰ en haut. La valeur interne de l'onglet Événements reste `agenda`.

## Build
```
cd /home/user/aev && python3 -I outils/build_app.py                          # dans le clone → app/
python3 -I outils/seances_scare.py                                           # séances → app/seances/
AEV_DIST=/tmp/aev-web python3 -I outils/installable/preparer_web.py          # version site
```
- Affiches regroupées par ville dans `app/affiches/<ville>.json` (data-URL 480 px, chargées à la demande) : l'artifact est limité à 512 fichiers. Cache de recompression : `outils/cache-affiches/`.
- Variables d'environnement utilisées par les scripts (noms seulement) : `AEV_DIST`, `MAJ_SOURCE`, `APK_CODE`, `APK_NOM`, `APK_URL`, `APK_NOTES`, `APK_QUALITE`, `APK_ECHELLE`, `AFFICHES_PEU`, `SANS_PAQUET`, `DATATOURISME_KEY`, `OPENAGENDA_KEY` (non branchée).

## Tests
- Playwright sur un serveur local : `python3 -m http.server 8765` dans une copie de `app/`.
- Horaires : `node outils/test-horaires.js --tous` avant/après toute modification de `horaires.js` (comparer les sorties).

## Applications installables (`outils/installable/LISEZ-MOI.md`)
- Android : APK construite sans Gradle par `apk-simple/construire_apk.sh` (aapt, dalvik-exchange, apksigner). Clé de signature `apk-simple/cle-debug.keystore` à **garder** (sinon Android refuse la mise à jour). Dernière APK : 1.3.1 = versionCode 6 ; prochaine : versionCode ≥ 7.
- Windows : .exe portable Electron (`windows/`).
- Mise à jour sans nouvelle APK : `outils/installable/maj/LISEZ-MOI.md` (manifeste d'empreintes, l'app télécharge ce qui manque et vérifie).
