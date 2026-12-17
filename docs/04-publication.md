# 04. Publication

Quatre canaux. Rien n'est publié sans l'accord de Hugo, sauf les données de la mise à jour du matin.

| Canal | Comment | État au 17/12/2026 |
|---|---|---|
| Artifact Claude (test) | `publish_files` en mode patch, `base_version` lue par `get_artifact`. Fichiers : `index.html`, `css/*.css`, `js/*.js`, `affiches/*.json`, `seances/`, `evenements.json` modifiés. Jamais les images une par une. | Version 1797505487-2a72 |
| MAJ auto de l'APK | `outils/installable/maj/publier_maj.sh` → dépôt privé `affiches-en-ville-maj` (paquet produit dans `/tmp/aev-maj`) | Version 202612171105 |
| Site affichesenville.fr | Build web (`preparer_web.py`, `AEV_DIST`), copie dans le clone du dépôt public en gardant `CNAME`, `.nojekyll`, `README.md`, `AGENTS.md`, `docs/` ; commit sur `preparation`. Remise en ligne = fusion `preparation` → `main` + Pages « Deploy from branch main » | **Retiré** (décision 16/12) |
| Nouvelle APK | `apk-simple/construire_apk.sh`, versionCode ≥ 7, même clé ; envoi en pièce jointe (Hugo n'a pas de câble USB) | 1.3.1 (versionCode 6) |

## Règles
- Ne jamais publier `js/donnees.js` sans un build complet à jour.
- Code : depuis le 17/12 (« je valide tout »), `outils/app-src` = branche `preparation` validée ; le matin peut publier `app/` tel quel. Tout **nouveau** code reste sur branche + PR vers `preparation` jusqu'à validation.
- `main` du dépôt public : ne pas pousser (remet le site en ligne).
- Après publication : `sh outils/pousser.sh "message"` (GitHub d'abord), puis recopier les fichiers modifiés sur le Bureau du PC (liste dans la check-list, étape 8).
