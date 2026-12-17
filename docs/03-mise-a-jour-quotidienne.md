# 03. Mise à jour quotidienne

**Référence unique : `CHECKLIST-QUOTIDIENNE.md`** (racine du dossier maître). Le détail de chaque étape est dans `outils/MISE-A-JOUR.md`. Ne pas recopier la procédure ailleurs : modifier ces deux fichiers.

## La tâche planifiée (Claude Code, environnement cloud)
| Élément | Valeur |
|---|---|
| Nom | Mise à jour quotidienne Affiches en ville |
| Id (au 16/12/2026) | `trig_01YKneENX1spdEkjtbXGxr7x` |
| Horaire | `CRON_TZ=Europe/Paris 41 6 * * *` |
| Mode | nouvelle conversation à chaque lancement, notification push |
| Prompt | texte de `outils/PROMPT-TACHE-QUOTIDIENNE.md` |

Vérification à chaque reprise : lister les tâches ; si elle manque, est désactivée ou appartient à un autre projet, la recréer avec ces paramètres. Le dossier maître doit exister dans le projet où elle tourne.

**Autre agent sans tâches planifiées** : lancer la même procédure à la main (ou par cron) en suivant la check-list.

## Le déroulé en une ligne par étape
Lire → bilan par ville (`suivi_villes.py`) → OpenAgenda par API → affiches manquantes (≥ 30/matin) → signalements → mise à jour courte (annulations, liens, actus, sport) → nouvelles villes → build → publication → copie sur le PC → notes → une idée en attente (sur branche, jamais publiée) → bilan court pour Hugo.

## Écarts connus
Le prompt enregistré dans la tâche est plus ancien que `PROMPT-TACHE-QUOTIDIENNE.md` ; la tâche suit `MISE-A-JOUR.md`, qui fait foi. Liste : check-list, section E.
