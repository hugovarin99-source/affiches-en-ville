# 03. Mise à jour quotidienne

**Référence unique : `CHECKLIST-QUOTIDIENNE.md`** (racine du dossier maître). Le détail de chaque étape est dans `outils/MISE-A-JOUR.md`. Ne pas recopier la procédure ailleurs : modifier ces deux fichiers.

## La tâche planifiée (depuis le 17/12/2026 : tâche locale sur le PC de Hugo)
| Élément | Valeur |
|---|---|
| Nom | Mise à jour quotidienne Affiches en ville |
| Id | `maj-quotidienne-affiches-en-ville` (app Claude, onglet Code, section « Scheduled ») |
| Fichier | `C:\Users\hugov\.claude\scheduled-tasks\maj-quotidienne-affiches-en-ville\SKILL.md` |
| Horaire | tous les jours à 6 h 41, heure du PC (l'app ajoute un décalage de quelques minutes : départ vers 6 h 54) |
| Mode | Auto ; nouvelle conversation à chaque lancement |
| Dossier de travail | clone `C:\aev\outils` ; images et `app/` sur le Bureau |
| Prompt | texte de `outils/PROMPT-TACHE-QUOTIDIENNE.md` |

Condition : le PC est allumé et l'app Claude ouverte. Si l'heure est passée, la tâche part au prochain lancement de l'app (retard de plus de 7 jours : sautée).

Fin de travail : `sh outils/pousser.sh "message"` dans le clone (GitHub = référence).

Vérification à chaque reprise : lister les tâches (outil `list_scheduled_tasks`) ; si elle manque ou est désactivée, la recréer avec ces paramètres.

Ancienne tâche cloud `trig_01YKneENX1spdEkjtbXGxr7x` : déclarée introuvable depuis le PC le 17/12/2026, mais **visible et activée** depuis le projet Claude à 12 h 55 (prochain lancement 18/12 6 h 41) : risque de double lancement, à trancher par Hugo (la désactiver sur claude.ai si la tâche locale suffit). Recréation en tâche cloud refusée (`repo_access_denied`, l'application GitHub de Claude n'a pas accès aux dépôts privés depuis le compte Claude) : voir fiche 09.

**Autre agent sans tâches planifiées** : lancer la même procédure à la main (ou par cron) en suivant la check-list.

## Le déroulé en une ligne par étape
`git pull` du clone → lire → bilan par ville (`suivi_villes.py`) → OpenAgenda par API → affiches manquantes (≥ 30/matin) → signalements → mise à jour courte (annulations, liens, actus, sport) → nouvelles villes → build → publication → `pousser.sh` → copie sur le Bureau → notes → une idée en attente (sur branche, jamais publiée) → bilan court pour Hugo.

## Écarts connus
Le prompt enregistré dans la tâche est plus ancien que `PROMPT-TACHE-QUOTIDIENNE.md` ; la tâche suit `MISE-A-JOUR.md`, qui fait foi. Liste : check-list, section E.
