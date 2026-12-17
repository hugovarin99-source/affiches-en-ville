# 01. Où sont les choses

| Quoi | Où | Remarque |
|---|---|---|
| **Référence** : code source, données, affiches, fiches, dernière APK | Dépôt GitHub **privé** `hugovarin99-source/affiches-en-ville-outils`, branche `main` | Cloner, travailler dans le clone, finir par `sh outils/pousser.sh "message"`. |
| Clone du dépôt outils sur le PC | `C:\aev\outils` | Dossier de travail de la tâche du matin (fiche 03). |
| Copie dans le projet Claude | Dossier partagé `/mnt/project-files/affiches-en-ville/` | **Copie seulement**, mise à jour par `pousser.sh`. Ne jamais pousser vers GitHub depuis là. |
| Copie de travail de Hugo | PC Windows, dossier `Affiches en ville` sur le Bureau | Recopier chaque nouvelle version (règle 10). Scripts PowerShell lancés ici. |
| Site publié (sortie du build web) | Dépôt GitHub **public** `hugovarin99-source/affiches-en-ville` | `main` = GitHub Pages (dépublié). `preparation` = version de travail validée. |
| Mises à jour de l'APK | Dépôt GitHub **privé** `hugovarin99-source/affiches-en-ville-maj` | `manifeste.json` + `o/<empreinte>` ; écrit par `outils/installable/maj/publier_maj.sh`. |
| App de test | Artifact Claude privé, slug `4a9999c9-b6b6-41db-b569-7082ee3b7a25` | Ouvrable seulement depuis le compte de Hugo. |
| Mémoire du projet Claude | `/channel_private/*.md` (outils mémoire) | Notes de session ; ces fiches en reprennent l'essentiel. |
| Documents d'étude (Claude Docs) | Liens dans fiches 06, 08 et 09 | Ouvrables depuis le compte de Hugo. |

## Contenu du dépôt de référence
```
AGENTS.md, docs/              ← ces fiches
CHECKLIST-QUOTIDIENNE.md      ← procédure du matin (référence unique)
PASSATION-CLAUDE.md           ← ancienne fiche unique, historique détaillé
donnees/        TSV source (événements, lieux, restos, ...), parkings/
outils/         scripts Python/PowerShell, app-src/ (code de l'app), procédures .md
  app-src/      index.html, css/, js/*.js (code source de l'app)
  build_app.py  build → app/
  installable/  APK (apk-simple/), Electron (windows/), maj/ (MAJ auto), preparer_web.py (site)
  serveur/      PLAN-SERVEUR.md, supabase/ (schema.sql, avis.sql, signalements.sql, emails/, functions/)
  MISE-A-JOUR.md, PROMPT-TACHE-QUOTIDIENNE.md, FIL-ROUGE-VILLE.md, SPONSORISE.md
app/            sortie du build, non versionnée (ne jamais modifier à la main)
livrables/      dernière APK (sans clé ni jeton à part)
affiches/       affiches <clé>.jpg (clé = sha1(url événement)[:12])
affiches-a-verifier/  images du PC non vérifiées : ne pas utiliser sans contrôle
affiches-films/ vignettes films (JSON base64)
logo/           logo « SORTIR » (logo/final/)
rapports/       bilan quotidien AAAA-MM-JJ.md
```

## Hors du dépôt
- `app/` : se régénère avec le build.
- Clé de signature `cle-debug.keystore` et jeton de lecture : **sauvegardés par Hugo hors GitHub**. Sans la clé, plus aucune mise à jour d'APK possible.
- Anciennes APK et application Windows 1.1.0 (131 Mo, au-dessus de la limite GitHub de 100 Mo par fichier) : sur le Bureau du PC ; l'EXE se reconstruit (`outils/installable/LISEZ-MOI.md`).
