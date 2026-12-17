# 11. Environnement de l'agent

## Claude dans le projet « logiciel affiche en ville sur le bureau »
- Référence : clone de `affiches-en-ville-outils` (dépôt du projet). Copie cloud en `/mnt/project-files/affiches-en-ville/` (lecture, livraison de fichiers) ; mémoire `/channel_private/`.
- PC de Hugo : accès au dossier du Bureau (lister, copier vers le conteneur, écrire) ; Remote Control pour lancer PowerShell ; navigateur intégré de l'app sur le PC (Hugo y est connecté à OVH, Supabase, GitHub).
- Réseau du conteneur limité à une liste d'hôtes. Autorisés en plus des dépôts de paquets : `datacinesindes.fr`, `public.opendatasoft.com`, `img/cdn/api.openagenda.com`, `opendata.paris.fr`, `cdn.paris.fr`, `api.datatourisme.fr`. WebFetch marche pour les autres pages (~100 appels/heure). Géocodeurs, allocine, overpass bloqués : passer par le navigateur du PC.
- `gh api` (REST) seulement ; l'API Pages est refusée (passer par le navigateur).
- Outils Android dans un conteneur neuf : `apt-get install aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 openjdk-17-jdk-headless`.

## Claude Code sur le PC de Hugo (app Claude, onglet Code)
- Clone du dépôt `affiches-en-ville-outils` (référence) : `C:\aev\outils` (chemin court : dans le dossier de session, `git clone` échoue avec « Filename too long »).
- Git sur le PC : accès aux dépôts privés par le gestionnaire d'identifiants de Windows (connexion faite par Hugo). Pas de `gh`.
- Copie du Bureau : `C:\Users\hugov\Desktop\Affiches en ville\` (copie, `app/`) ; fichiers en fin de ligne LF, le clone en CRLF (`core.autocrlf=true`) : seul écart entre les deux.
- La tâche du matin tourne ici (fiche 03).

## Autre agent ou autre compte
- Cloner le dépôt privé `affiches-en-ville-outils` (accès à demander à Hugo) : tout y est, sauf la clé de signature et les secrets.
- Accès GitHub aux deux dépôts à demander à Hugo. Pas d'accès à l'artifact ni aux Claude Docs (compte de Hugo) : la publication passe alors par la MAJ APK et, plus tard, le site.
- Secrets : demander à Hugo de les mettre en variables d'environnement (noms : fiche 07).
- Lire `AGENTS.md`, puis suivre `CHECKLIST-QUOTIDIENNE.md`.
