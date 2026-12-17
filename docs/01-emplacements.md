# 01. Où sont les choses

| Quoi | Où | Remarque |
|---|---|---|
| **Dossier maître** (code source, données, outils, procédures) | Dossier partagé du projet Claude : `/mnt/project-files/affiches-en-ville/` | Référence. Le code source et les TSV ne sont **dans aucun dépôt Git** (voir fiche 09). |
| Copie de travail de Hugo | PC Windows, dossier `Affiches en ville` sur le Bureau | Recopier chaque nouvelle version (règle 10). Scripts PowerShell lancés ici. |
| Site publié (sortie du build web) | Dépôt GitHub **public** `hugovarin99-source/affiches-en-ville` | `main` = GitHub Pages (dépublié). `preparation` = version de travail validée. |
| Mises à jour de l'APK | Dépôt GitHub **privé** `hugovarin99-source/affiches-en-ville-maj` | `manifeste.json` + `o/<empreinte>` ; écrit par `outils/installable/maj/publier_maj.sh`. |
| App de test | Artifact Claude privé, slug `4a9999c9-b6b6-41db-b569-7082ee3b7a25` | Ouvrable seulement depuis le compte de Hugo. |
| Mémoire du projet Claude | `/channel_private/*.md` (outils mémoire) | Notes de session ; ces fiches en reprennent l'essentiel. |
| Documents d'étude (Claude Docs) | Liens dans fiches 06, 08 et 09 | Ouvrables depuis le compte de Hugo. |

## Contenu du dossier maître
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
app/            sortie du build (ne jamais modifier à la main)
affiches/       affiches <clé>.jpg (clé = sha1(url événement)[:12])
affiches-a-verifier/  images du PC non vérifiées : ne pas utiliser sans contrôle
affiches-films/ vignettes films (JSON base64)
logo/           logo « SORTIR » (logo/final/)
rapports/       bilan quotidien AAAA-MM-JJ.md
```

## Si le dossier maître manque (nouveau projet, nouveau compte)
Le recréer depuis la copie du Bureau : `outils/`, `donnees/`, `rapports/`, `affiches/` (plus de 2 000 fichiers : passer par des zips), puis vérifier que le build redonne le `js/donnees.js` de l'app en ligne. Procédure complète : `PASSATION-CLAUDE.md` §4 « Refaire le dossier maître ».
