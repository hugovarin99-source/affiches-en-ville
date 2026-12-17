# 09. À faire (au 17/12/2026)

## Par Hugo (l'agent prépare, ne fait pas à sa place)
- Choisir entre la tâche locale du PC et la tâche cloud `trig_01YKneENX1spdEkjtbXGxr7x` (encore activée) pour éviter deux mises à jour le même matin ; désactiver l'autre sur claude.ai.
- Si une tâche cloud est voulue plus tard : vérifier que l'application GitHub « Claude » du compte `hugovarin99-source` donne accès à `affiches-en-ville-outils` et `affiches-en-ville-maj` (refus `repo_access_denied` le 17/12 malgré la vérification).
- Garder le PC allumé et l'app Claude ouverte le matin (tâche locale).
- Secrets et déploiement de la fonction Supabase `alertes` (fiche 07).
- Liste légale avant remise en ligne (fiche 06).
- Décider : statut juridique, modèles de revenus, fusion de la PR 2 (logo) et de la PR 10 (crédits) dans `preparation` ; sort de la PR 9 (vers `main`).
- Clé DATATOURISME_KEY dans l'environnement cloud si pas encore faite.
- Lancer sur le PC `outils/affiches-depuis-pages.ps1` après chaque copie (nouvelles pages JDS).
- Sans réponse : tâche planifiée Windows à 7 h 30 pour les affiches ; téléchargement de la Base Adresse Nationale et d'acceslibre (~600 Mo) — **ne rien télécharger sans son accord**.

## Par l'agent
- Mise à jour du matin (fiche 03).
- Affiches manquantes : au moins 30 par matin (`outils/affiches_manquantes.py`).
- Villes en retard sur Metz : `outils/villes-a-faire.tsv` et `outils/FIL-ROUGE-VILLE.md` (2e salle, accès et parking, bars et taxis, marchés d'Angers, Orléans, Amiens, Perpignan, heures de début).
- Balades : Nice, Montpellier, Reims, Nîmes, Amiens, Perpignan. 2e lieu à voir pour Brest et Clermont-Ferrand.
- Une idée de la liste « idées pas encore réalisées » par jour, sur branche, jamais publiée sans accord.
- Prochaine APK : versionCode ≥ 7.

- **Sauvegarder hors GitHub, en lieu sûr, `outils/installable/apk-simple/cle-debug.keystore`** (et le jeton de lecture) : ils ne sont dans aucun dépôt.

## Fait le 17/12/2026
- Tâche du matin recréée en tâche locale sur le PC (`maj-quotidienne-affiches-en-ville`, 6 h 41) ; fiche 03 et `outils/PROMPT-TACHE-QUOTIDIENNE.md` à jour.
- Dépôt privé `affiches-en-ville-outils` = référence (code, données, affiches, fiches, APK 1.3.1).
