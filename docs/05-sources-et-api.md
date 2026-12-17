# 05. Sources et API

## API (prioritaires, légales)
| Source | Script | Licence / condition | Note |
|---|---|---|---|
| OpenAgenda (miroir `public.opendatasoft.com`, sans clé) | `outils/openagenda.py` → `openagenda-candidats.tsv`, `openagenda-affiches.tsv` | Licence Ouverte ; créditer l'image (`imagecredits`) | Source n° 1. Peu de données pour Mulhouse, Nîmes, Reims, Le Havre, Amiens, Saint-Étienne, Aix. |
| DATAtourisme (`api.datatourisme.fr`) | `outils/datatourisme.py` → `datatourisme-candidats.tsv` | Licence Ouverte 2.0 ; citer le producteur et la date de mise à jour | Clé `DATATOURISME_KEY` (créée par Hugo). Photo seulement si crédit fourni. ~38 % sans page d'événement. |
| Paris open data | `outils/paris_opendata.py` → `paris-candidats.tsv` | ODbL | Doublons probables avec OpenAgenda. |
| SCARE (cinémas indépendants, `datacinesindes.fr`) | `outils/seances_scare.py` | Licence Ouverte | Séances ; pas de données pour toutes les villes. |
| OSM / GéoDataMine (parkings) | `outils/parkings-osm.ps1` (PC) puis `parkings_osm.py` | ODbL | Calcul vélo : `routing.openstreetmap.de` (1 req/s, attribution). |

Écartées : Ticketmaster (usage commercial interdit), TMDB (affiches réservées ; licence commerciale payante), recopie d'AlloCiné (vignettes retirées le 15/12).

## Pages web (WebFetch)
- Agendas des offices de tourisme et des villes : `outils/agendas.tsv` (101 sources).
- JDS (jds.fr) : agenda par ville, pages de salle `…_L` (`outils/jds-salles.tsv`), fiches `…_A` avec affiche ; appariement `outils/jds_match.py`. Sport : `/<ville>/agenda/matchs-sportifs-466_B`.
- Restos : guide Michelin, Gault&Millau. Actus : pages d'actualité des mairies, lagazettefrance.fr (titre exact + lien, jamais sans date) — `outils/sources-actus.tsv`.

## Inutilisables
actu.fr, 20minutes.fr, France 3 Régions, agendaculturel.fr et spectable.com (403 anti-robot : ne pas contourner), Facebook, Instagram. paris.fr sans dates ; Bordeaux tourisme : dates sans année.

## Signalements de la communauté
Photo d'affiche → vérification qu'une page officielle existe → ajout. Artifact : collection `signalements` ; hors Claude : table Supabase `public.signalements` (insertion seule). Statuts `verifie / a_verifier / retire / integre / expire` ; ne jamais supprimer. Procédure : `outils/MISE-A-JOUR.md`, section 📷.
