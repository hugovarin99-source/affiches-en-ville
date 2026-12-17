// Informations légales (15/12/2026) : mentions légales, CGU, confidentialité, classement, sources et licences, signaler un contenu.
// Textes : voir le Claude Doc « Affiches en ville : rester dans la légalité ». Les champs vides d'EDITEUR sont à remplir par Hugo
// avant la mise en ligne publique (rien n'est inventé : un champ vide s'affiche « à compléter »).
const EDITEUR={
 nom:"Hugo Varin",            // nom et prénom, ou dénomination de l'entreprise
 statut:"Particulier (éditeur non professionnel)",         // ex. « particulier », « micro-entreprise, SIRET … »
 adresse:"Coordonnées personnelles communiquées à l'hébergeur (art. 6-III-2 de la loi n° 2004-575 du 21 juin 2004, LCEN)",        // adresse postale (un particulier peut la confier seulement à l'hébergeur et publier sous pseudonyme)
 email:"hugovarin99@gmail.com",          // ex. contact@affichesenville.fr (adresse de la boîte Zimbra OVH)
 directeur:"Hugo Varin",      // directeur de la publication (en général l'éditeur)
 hebergeur:"GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis",      // ex. « GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis » une fois le site sur GitHub Pages
 hebergeurTel:""
};
const LEGAL_MAJ="16/12/2026";
const lgV=v=>v?esc(v):`<i class="lg-todo">${LL("à compléter","to be completed")}</i>`;
const lgMail=()=>EDITEUR.email?`<a href="mailto:${esc(EDITEUR.email)}">${esc(EDITEUR.email)}</a>`:lgV("");
const LG_PAGES=[["mentions","⚖️",()=>LL("Mentions légales","Legal notice")],["cgu","📜",()=>LL("Conditions d'utilisation","Terms of use")],["vie","🔒",()=>LL("Confidentialité","Privacy")],["classement","📊",()=>LL("Comment c'est classé","How ranking works")],["licences","📚",()=>LL("Sources et licences","Sources & licences")],["signaler","🚩",()=>LL("Signaler un contenu","Report content")]];
function legalPage(){if(!LG_PAGES.some(p=>p[0]===st.lp))st.lp="mentions";
 const nav=subnav(LG_PAGES.map(p=>[p[0],p[1],p[2]()]),"legal",st.lp);
 const en=lang==="en"?`<p class="note">These legal texts are in French, the language of the service.</p>`:"";
 return nav+`<div class="legal">`+en+({mentions:lgMentions,cgu:lgCgu,vie:lgVie,classement:lgClassement,licences:lgLicences,signaler:lgSignaler}[st.lp])()+`<p class="note">Mis à jour le ${LEGAL_MAJ}.</p></div>`}
function lgMentions(){return `<h1>Mentions légales</h1>
<h2>Éditeur</h2><p>${lgV(EDITEUR.nom)}<br>${lgV(EDITEUR.statut)}<br>${lgV(EDITEUR.adresse)}<br>Contact : ${lgMail()}</p>
<h2>Directeur de la publication</h2><p>${lgV(EDITEUR.directeur||EDITEUR.nom)}</p>
<h2>Hébergeur</h2><p>${lgV(EDITEUR.hebergeur)}${EDITEUR.hebergeurTel?"<br>"+esc(EDITEUR.hebergeurTel):""}</p>
<h2>Contenus</h2><p>Les événements sont relevés sur des sources publiques (offices de tourisme, villes, salles, billetteries, données ouvertes). Chaque fiche indique sa source et renvoie vers la page d'origine. Les affiches et visuels appartiennent à leurs auteurs et aux organisateurs. Pour demander le retrait ou la correction d'un contenu : rubrique « Signaler un contenu ».</p>`}
function lgCgu(){return `<h1>Conditions d'utilisation</h1>
<h2>1. Le service</h2><p>Affiches en ville présente gratuitement les événements, séances de cinéma, lieux et restaurants de plusieurs villes de France, relevés sur des sources publiques. L'utilisation de l'app vaut acceptation de ces conditions.</p>
<h2>2. Exactitude des informations</h2><p>Les informations viennent des sources citées sur chaque fiche et sont mises à jour chaque matin. Elles peuvent changer sans préavis (annulation, report, prix, horaires). Vérifiez auprès de l'organisateur ou de la billetterie avant de vous déplacer ou d'acheter. L'éditeur corrige ou retire une information inexacte dès qu'il en a connaissance ; il n'est pas responsable d'une erreur figurant dans la source d'origine.</p>
<h2>3. Compte</h2><p>Le compte est facultatif. Il sert à retrouver ses favoris sur plusieurs appareils et à recevoir des alertes. Il est créé avec une adresse e-mail et un mot de passe (au moins 8 caractères), ou avec un lien de connexion envoyé par e-mail. « Rester connecté » garde la session sur l'appareil ; sans cette option, elle s'efface à la fermeture du navigateur ou de l'app. Vous pouvez le supprimer à tout moment : ♥ Favoris → Mon compte → « Effacer mes données ».</p>
<h2>4. Signalements d'affiches</h2><p>Vous pouvez signaler une affiche vue en ville. En envoyant une photo, vous confirmez l'avoir prise vous-même et autorisez son usage pour vérifier l'événement. La photo n'est pas publiée dans l'app. Seules les informations factuelles (titre, date, lieu, prix, lien) sont publiées, et seulement si une source en ligne confirme l'événement.</p>
<h2>5. Règles de modération</h2><p>Sont refusés : les événements qu'aucune source vérifiable ne confirme, les événements passés, les contenus illicites, injurieux, discriminatoires ou publicitaires déguisés, les informations personnelles sur des tiers. Les pages Facebook, Instagram, TikTok et X ne servent pas de preuve. La vérification est faite par un outil automatisé (Claude, IA d'Anthropic) puis, en cas de doute, par l'éditeur. Un signalement refusé ou retiré reçoit un motif ; vous pouvez le contester par e-mail (${lgMail()}).</p>
<h2>6. Signaler un contenu illicite</h2><p>Toute personne peut signaler un contenu qu'elle estime illicite ou inexact : rubrique « Signaler un contenu ». Point de contact unique pour les utilisateurs et les autorités : ${lgMail()}.</p>
<h2>7. Propriété intellectuelle</h2><p>Les affiches, visuels et marques cités appartiennent à leurs titulaires ; ils sont reproduits pour informer sur l'événement et retirés sur simple demande de l'ayant droit. Les données ouvertes sont utilisées selon leur licence (rubrique « Sources et licences »).</p>
<h2>8. Liens et publicité</h2><p>Les liens vers les billetteries et sites d'organisateurs ne sont pas rémunérés à ce jour. Toute mise en avant payante porte la mention « Sponsorisé » et le nom de l'annonceur, et tout lien rémunéré la mention « Lien partenaire ». Les règles de ces mises en avant sont détaillées dans « Comment c'est classé ».</p>
<h2>9. Droit applicable</h2><p>Droit français. En cas de litige, contactez d'abord l'éditeur ; à défaut d'accord, les tribunaux français sont compétents.</p>`}
function lgVie(){return `<h1>Politique de confidentialité</h1>
<h2>Responsable du traitement</h2><p>${lgV(EDITEUR.nom)}, contact : ${lgMail()}.</p>
<h2>Sans compte</h2><p>Vos favoris, votre ville et vos réglages restent dans votre appareil (stockage local nécessaire au fonctionnement, sans consentement requis). Votre position, si vous l'autorisez pour « autour de moi » ou « Ma journée », sert au calcul sur votre appareil ; elle n'est pas envoyée à l'éditeur. Elle n'est transmise à Google Maps que si vous ouvrez vous-même un itinéraire. Aucun traceur publicitaire, aucune mesure d'audience tierce.</p>
<h2>Avec un compte</h2><ul>
<li><b>Données :</b> adresse e-mail, mot de passe chiffré par Supabase (bcrypt, illisible par l'éditeur), réglages d'affichage, centres d'intérêt si vous en choisissez, favoris (avec la date, le titre et le lieu au moment de l'ajout), choix d'alertes, abonnement aux notifications, journal des alertes envoyées.</li>
<li><b>Finalités :</b> synchroniser vos favoris, vous prévenir quand un favori change (annulation, nouvelle date, nouveau lieu, complet) ou approche, calculer le classement anonyme « Les plus aimés » (un nombre par événement, sans identité).</li>
<li><b>Base légale :</b> exécution du service que vous demandez en créant le compte ; pour les centres d'intérêt, votre consentement (case à cocher), retirable à tout moment dans Mon compte (« Effacer mes centres d'intérêt »).</li>
<li><b>Durée :</b> jusqu'à la suppression du compte ; compte inactif supprimé après 3 ans.</li>
<li><b>Destinataires (sous-traitants) :</b> Supabase (base de données et connexion, région Union européenne), Brevo (envoi des e-mails), le service de notifications de votre navigateur. Aucune vente ni location de données.</li></ul>
<h2>Signalements d'affiches</h2><p>La photo et les informations envoyées servent à vérifier l'événement. La lecture de la photo et la recherche de sources sont faites par Claude (Anthropic). La photo n'est pas publiée ; seul l'éditeur y a accès.</p>
<h2>E-mails</h2><p>Les alertes ne contiennent aucune publicité. Chaque e-mail contient un lien de désabonnement en un clic.</p>
<h2>Vos droits</h2><p>Accès, rectification, effacement, portabilité, limitation, opposition : écrivez à ${lgMail()} ou utilisez « Effacer mes données » (♥ Favoris → Mon compte), qui supprime le compte et toutes ses données. Vous pouvez adresser une réclamation à la CNIL (cnil.fr).</p>`}
function lgClassement(){return `<h1>Comment les contenus sont classés</h1>
<p>Information prévue par l'article L111-7 du Code de la consommation.</p>
<ul><li><b>Événements :</b> par date, du plus proche au plus lointain ; les événements en cours (expositions, festivals) sont regroupés à part. Vos favoris peuvent apparaître en premier dans vos propres listes.</li>
<li><b>« Les plus aimés » :</b> nombre de personnes qui ont mis l'événement en favori ; à égalité, par date. Ce nombre ne peut pas être acheté.</li>
<li><b>À la une (actus) :</b> les articles locaux les plus récents.</li>
<li><b>« Pour vous » :</b> visible seulement si vous avez choisi des centres d'intérêt et donné votre accord. Elle montre, par date, les prochains événements de votre ville dont le type (concert, expo…) ou la mention « gratuit » / « en famille » correspond à vos choix. Elle ne modifie pas l'ordre des autres listes et ne contient aucun contenu payé.</li>
<li><b>Films à l'affiche :</b> par nombre de cinémas qui les projettent, puis par ordre alphabétique.</li>
<li><b>Recherche :</b> correspondance avec les mots tapés, puis par date.</li></ul>
${typeof spEnCours==="function"&&spEnCours()?`<h2>Mises en avant payantes</h2><p>Des organisateurs, salles ou restaurants peuvent payer pour apparaître dans un encart « ⭐ Mis en avant », séparé des listes. Chaque mise en avant porte la mention « Sponsorisé » et le nom de l'annonceur. Elle ne concerne que des événements et des adresses déjà présents dans l'application, vérifiés comme les autres. Elle ne change ni l'ordre de l'agenda, ni la recherche, ni le classement « Les plus aimés », et n'apparaît jamais dans vos favoris ni dans les alertes e-mail. Elle dépend seulement de la ville et des dates, jamais de votre profil ou de vos centres d'intérêt. Deux mises en avant au plus par encart, qui tournent d'un jour à l'autre.</p>`:`<p><b>Aucun référencement payant</b> à ce jour : aucun organisateur, salle ou restaurant ne paie pour apparaître ou être mieux placé. Si cela change, ce sera indiqué ici et chaque mise en avant payante portera la mention « Sponsorisé » et le nom de l'annonceur.</p>`}<p>L'éditeur n'a aucun lien capitalistique avec les organisateurs présentés.</p>`}
function lgLicences(){return `<h1>Sources et licences</h1>
<p>Chaque événement indique sa source et renvoie vers la page d'origine. Les textes repris sont limités à de courts extraits factuels.</p>
<ul><li><b>Séances de cinéma :</b> jeu de données « Programmation des cinémas » (SCARE, datacinesindes.fr, publié sur data.gouv.fr), Licence Ouverte 2.0.</li>
<li><b>Adresses et coordonnées :</b> Base Adresse Nationale (adresse.data.gouv.fr), Licence Ouverte 2.0 ; acceslibre (acceslibre.beta.gouv.fr), Licence Ouverte 2.0 ; sites officiels des lieux.</li>
<li><b>Événements :</b> offices de tourisme, villes, salles, billetteries et agendas cités sur chaque fiche.</li>
<li><b>Événements OpenAgenda :</b> jeu de données « Événements publics OpenAgenda » (OpenAgenda, publié sur public.opendatasoft.com), Licence Ouverte ; agenda d'origine et crédit du visuel indiqués sur chaque fiche.</li>
<li><b>Événements à Paris :</b> « Que faire à Paris ? » (Ville de Paris, opendata.paris.fr), licence ODbL ; les données dérivées de cette base restent sous ODbL.</li>
<li><b>Affiches :</b> visuels publiés par les organisateurs sur leurs pages officielles ou fournis avec l'événement dans les jeux de données ci-dessus ; propriété de leurs auteurs, crédit indiqué sur la fiche quand il est fourni.</li>
<li><b>Polices :</b> Anton et Archivo, SIL Open Font License 1.1, intégrées à l'app.</li></ul>
<p>Licence Ouverte 2.0 : réutilisation libre avec mention de la source et de la date de mise à jour. Données mises à jour le ${esc(MAJ)}.</p>
<p>Ayant droit d'un contenu ? Demandez son retrait ou sa correction : rubrique « Signaler un contenu ».</p>`}
function lgSignaler(){const sub=encodeURIComponent("Signalement de contenu - Affiches en ville"),body=encodeURIComponent("Page ou événement concerné (titre, ville, date) :\n\nPourquoi ce contenu est illicite ou inexact :\n\nVotre nom et e-mail :\n\nJe déclare de bonne foi que ces informations sont exactes.\n");
 return `<h1>Signaler un contenu</h1>
<p>Un événement inexact ou annulé, une affiche dont vous êtes l'auteur, un contenu illicite : écrivez à l'éditeur en indiquant le contenu concerné et la raison. Chaque signalement reçoit une réponse ; un contenu retiré l'est avec un motif.</p>
${EDITEUR.email?`<p><a class="btn" href="mailto:${esc(EDITEUR.email)}?subject=${sub}&body=${body}">✉️ Écrire un signalement</a></p>`:`<p class="note">Adresse de contact ${lgV("")}.</p>`}
<p class="note">Point de contact unique pour les utilisateurs et les autorités (règlement européen sur les services numériques, art. 11 et 12). Langues acceptées : français, anglais.</p>`}
function legalLinks(){return `<p class="note lg-links">${LG_PAGES.map(p=>`<button type="button" class="lk" data-legal="${p[0]}">${esc(p[2]())}</button>`).join(" · ")}</p>`}
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-legal]");if(!b)return;st.v="legal";st.lp=b.dataset.legal;const sh=document.getElementById("sheet");if(sh)sh.classList.remove("on");save();render();window.scrollTo(0,0)});
