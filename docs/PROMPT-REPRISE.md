# Prompt de reprise

À coller au début d'une nouvelle session, quel que soit l'agent ou le compte. Remplacer la ligne « Tâche ».

```
Tu reprends le projet « Affiches en ville » (agenda de sorties de 35 villes françaises : app web + APK Android).

1. Clone le dépôt privé hugovarin99-source/affiches-en-ville-outils et lis d'abord AGENTS.md en entier, puis seulement les fiches de docs/ utiles à la tâche.
2. Respecte les règles d'AGENTS.md : légalité d'abord, aucun secret dans les fichiers ni dans le chat (seulement les noms de variables), jamais de push sur main du dépôt affiches-en-ville (il publie le site), travail sur une branche issue de preparation, rien de publié sans mon accord.
3. Tâche : [décris ici ce que tu veux].
4. À chaque modification, mets la documentation à jour dans le même commit (règle d'AGENTS.md) :
   - la fiche docs/ concernée ;
   - docs/08-etat-et-decisions.md (date, ce qui a changé, ce qui reste) ;
   - docs/09-a-faire.md (retire ce qui est fait, ajoute ce qui reste) ;
   - CHECKLIST-QUOTIDIENNE.md si la procédure du matin change ;
   - AGENTS.md si un fichier ou une règle est ajouté.
5. Travaille dans le clone. Avant de finir, lance sh outils/pousser.sh "message" depuis le clone (contrôle des clés, push sur GitHub, copie cloud si elle existe).
6. Termine par un résumé court : ce qui a changé, ce qui attend ma validation, quelles docs ont été mises à jour.
Réponds en français, de façon courte.
```
