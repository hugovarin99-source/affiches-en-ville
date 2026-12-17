# 06. Légal

Étude complète : Claude Doc « Affiches en ville : rester dans la légalité » (https://claude.ai/artifact/8KXf1CPp9iFBctadLazBz6, compte de Hugo). Les points ci-dessous sont les contraintes à respecter dans le code et les données.

## Déjà en place (`js/legal.js` et build)
- Pages : Mentions légales, CGU, Confidentialité, « Comment c'est classé » (L111-7 code de la consommation), Sources et licences, Signaler un contenu.
- Fiche d'événement : extrait de description ≤ 200 caractères, source citée, « Relevé le … Vérifiez auprès de l'organisateur ».
- Crédit de chaque visuel venant d'une API (`credits-affiches.tsv`).
- Photo d'un signalement jamais publiée. « Effacer mes données » (RPC `supprimer_mon_compte`). Désabonnement en un clic.
- Aucune requête externe au chargement (polices intégrées).
- Mentions légales : pas d'adresse postale (particulier, LCEN art. 6-III-2).

## Contraintes pour tout nouveau code
- Toute mise en avant payante porte « Sponsorisé par <annonceur> » (LCEN art. 20) ; aucun ciblage par centres d'intérêt ; jamais de sponsorisé dans « Pour vous » ; classement des favoris non manipulé.
- Alertes de favoris sans contenu promotionnel (sinon consentement e-mail).
- Avis des utilisateurs : mention « avis non vérifiés » (L111-7-2) ; badge « Vérifié » seulement après contrôle d'une preuve effacée ensuite.
- Liens d'affiliation : seulement après SIRET, avec mention « lien partenaire » et CGU modifiées.
- Images : affiche officielle ou visuel sous licence avec crédit ; pas de logo de club seul ni de photo de joueurs.

## Avant la remise en ligne du site (liste de Hugo, 16/12)
1. Affiches et droit d'auteur : sources sous licence ou accord des organisateurs.
2. CGU des 101 agendas suivis relues.
3. Registre des traitements RGPD ; DPA Supabase et Brevo.
4. HTTPS forcé sur GitHub Pages.
5. Adresse de contact (contact@ du domaine) à choisir.
6. Déclarer l'activité avant le premier revenu (statut : fiche 09).
