# 07. Serveur, comptes et secrets

Plan détaillé : `outils/serveur/PLAN-SERVEUR.md` (services gratuits + domaine, choix de Hugo du 15/12/2026).

| Service | Rôle | État |
|---|---|---|
| OVH | Domaine affichesenville.fr, DNS, boîte Zimbra | Actif. DNS : A vers GitHub Pages, www CNAME, enregistrements Brevo (DKIM, DMARC p=none). |
| GitHub Pages | Hébergement du site (dépôt public, `main`, racine, `CNAME`) | Dépublié le 16/12. « Enforce HTTPS » à cocher à la remise en ligne. |
| Supabase (région Paris, offre gratuite) | Comptes e-mail + mot de passe, favoris, préférences, avis, signalements | `schema.sql`, colonnes prefs, `avis.sql`, `signalements.sql` exécutés ; SMTP Brevo et 6 modèles d'e-mails FR enregistrés. Fonction `alertes` pas encore déployée. |
| Brevo | Envoi d'e-mails (expéditeur alertes@ du domaine, vérifié) | Domaine authentifié. |
| GitHub (dépôt privé `affiches-en-ville-maj`) | MAJ auto de l'APK | En service ; jeton de lecture dans `apk-simple/jeton-lecture.txt` (ne pas le publier). |

## Secrets (noms seulement ; valeurs créées et collées par Hugo)
- Fonction Supabase `alertes` : `BREVO_API_KEY`, `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUJET`, `DESABO_CLE`, `MAIL_FROM`, `SITE_URL`.
- Environnement cloud de Claude Code : `OPENAGENDA_KEY`, `DATATOURISME_KEY`.
- L'agent ne crée ni ne colle aucune clé, et n'en écrit aucune dans un fichier, un message ou un dépôt.

## Comptes
Tous les comptes appartiennent à Hugo. L'agent ne crée pas de compte et ne se connecte pas à sa place : Hugo se connecte lui-même, l'agent prépare le code et les formulaires.

## Reste (fait par Hugo)
Secrets de la fonction `alertes`, déploiement (`--no-verify-jwt`) et `pg_cron`. Puis `AVIS_ON=true` à la remise en ligne.
