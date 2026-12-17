# 10. Pièges déjà rencontrés

- **Pousser vers GitHub depuis le dossier cloud** : interdit (copie possiblement en retard, images réencodées). Toujours depuis un clone, avec `pousser.sh`.
- **Push sur `main`** du dépôt public = site remis en ligne. Toujours `preparation` ou une branche.
- **Republier le site** : garder `CNAME`, `.nojekyll`, `README.md`, `AGENTS.md`, `docs/` du clone, sinon ils disparaissent.
- **`build_app.py` vide `app/affiches`** pendant qu'il tourne ; `paquet_maj.py` refuse moins de 500 affiches. Reconstruire l'APK seule : `SANS_PAQUET=1`.
- **Le dossier partagé `/mnt/project-files` réencode les images** écrites (contenu changé) : garder les vignettes en JSON base64 ; produire les paquets dans `/tmp`.
- **Catégorie inconnue du code publié** → l'app plante : passer par `outils/categories-publiees.txt`.
- **Doublons JDS / agendas** : même spectacle, titre proche, même jour. Ne pas ajouter la ligne JDS ; mettre (clé de l'ancienne ligne, page JDS) dans `outils/pages-affiches.tsv`.
- **Image générique** : même md5 pour des titres différents = logo → l'écarter.
- **WebFetch** renvoie parfois une copie ancienne (météo) : ne pas l'utiliser alors.
- **Clé de signature APK** perdue = plus de mise à jour possible sur les téléphones. Garder `apk-simple/cle-debug.keystore`.
- **versionCode** : toujours supérieur au précédent (dernier : 6).
- **Fichiers > 25 Mo** vers le PC : découper (`split -b 24M`) + `ASSEMBLER.cmd` (`copy /b`).
- **Liste du PC plafonnée à 2 000 entrées** : `affiches/` en a plus ; passer par des zips ou par les noms.
- **Remote Control actif** = outils de dossier refusés ; rapatrier les fichiers avant de l'arrêter.
- **Plusieurs sessions** modifient `app-src` en même temps : remplacements ciblés, relire 10 s après l'écriture.
- **Bordeaux tourisme** : dates sans année, ne pas reprendre. **Coupe de France** : JDS met une date unique pour tout le tour.
