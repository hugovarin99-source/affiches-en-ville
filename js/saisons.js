// Activités de saison : les événements éphémères de Noël, de l'hiver, du printemps, de l'été et de l'automne.
// Un événement est « de saison » si son titre (ou, pour quelques mots très sûrs, sa description) contient un mot de la saison,
// s'il dure au plus 100 jours (pas les expositions permanentes) et s'il a lieu pendant la période de la saison.
// La saison en cours est mise en avant dans « À la une » et a sa propre rubrique dans le sous-menu Événements.
const SZ=[
 {id:"noel",ico:"🎄",fr:"Noël et fêtes",en:"Christmas",col:"#b3261e",d:"11-15",f:"01-06",
  t:"no[eë]l|christmas|saint[- ]?nicolas|avent|cr[eè]ches?|santons?|r[ée]veillon|nouvel[- ]an|saint[- ]sylvestre|illuminations?|patinoire|f[ée]eries?|village d'hiver|march[ée]s? d'hiver|fontaines dansantes d'hiver|p[eè]re[- ]no[eë]l|galette des rois|[ée]piphanie|casse[- ]noisette",
  x:"march[ée] de no[eë]l|f[êe]tes de fin d'ann[ée]e|p[eè]re[- ]no[eë]l|esprit de no[eë]l|magie de no[eë]l|vacances de no[eë]l|saint[- ]nicolas",
  fr2:"Marchés de Noël, illuminations, patinoires, spectacles et concerts des fêtes.",en2:"Christmas markets, lights, ice rinks, holiday shows and concerts."},
 {id:"hiver",ico:"❄️",fr:"Hiver",en:"Winter",col:"#1f6fd1",d:"01-07",f:"03-19",
  t:"carnaval|chandeleur|saint[- ]valentin|mardi[- ]gras|nouvel an chinois|f[êe]te des lanternes|patinoire|f[êe]te de l'hiver|neige",
  x:"carnaval|saint[- ]valentin",
  fr2:"Carnavals, Saint-Valentin, Nouvel An chinois, patinoires.",en2:"Carnivals, Valentine's Day, Chinese New Year, ice rinks."},
 {id:"printemps",ico:"🌷",fr:"Printemps",en:"Spring",col:"#2e9b57",d:"03-20",f:"06-20",
  t:"p[aâ]ques|chasse aux (?:œ|oe)ufs|printemps|f[êe]te des plantes|floralies|rendez-vous aux jardins|f[êe]te des jardins|f[êe]te des m[eè]res|nuit des mus[ée]es|f[êe]te du muguet|f[êe]te de la nature",
  x:"chasse aux (?:œ|oe)ufs|week-end de p[aâ]ques|lundi de p[aâ]ques|rendez-vous aux jardins|nuit des mus[ée]es",
  fr2:"Pâques, fêtes des plantes, jardins, Nuit des musées.",en2:"Easter, plant fairs, gardens, Museum Night."},
 {id:"ete",ico:"☀️",fr:"Été",en:"Summer",col:"#e08a00",d:"06-21",f:"09-22",
  t:"f[êe]te de la musique|14[- ]juillet|f[êe]te nationale|feux? d'artifice|guinguettes?|plages?|cin[ée]ma (?:en |de )?plein air|cin[ée] plein air|[ée]t[ée]|estivales?|summer|bal populaire|open air",
  x:"f[êe]te de la musique|tout l'[ée]t[ée]|cet [ée]t[ée]|cin[ée]ma en plein air",
  fr2:"Fête de la musique, 14 Juillet, festivals, cinéma en plein air, guinguettes.",en2:"Music Day, Bastille Day, festivals, open-air cinema."},
 {id:"automne",ico:"🍂",fr:"Automne",en:"Autumn",col:"#a0522d",d:"09-23",f:"11-14",
  t:"halloween|vendanges?|ch[aâ]taignes?|marrons?|citrouilles?|journ[ée]es (?:europ[ée]ennes )?du patrimoine|nuit blanche|beaujolais|automne|f[êe]te de la science|f[êe]te des champignons|toussaint|octobre rose|f[êe]te de la gastronomie",
  x:"halloween|journ[ée]es (?:europ[ée]ennes )?du patrimoine|f[êe]te de la science",
  fr2:"Halloween, Journées du patrimoine, vendanges, Fête de la science.",en2:"Halloween, Heritage Days, grape harvest, Science Festival."}];
// Mot entier seulement (« été » ne doit pas trouver « Éternelle » ni « a été »… dans le titre, les mots sont courts et sûrs).
const szRe=s=>{try{return new RegExp("(?:^|[^\\p{L}])(?:"+s+")(?![\\p{L}])","iu")}catch(e){return new RegExp("(?:"+s+")","i")}};
SZ.forEach(s=>{s.rt=szRe(s.t);s.rx=szRe(s.x)});
const szOf=id=>SZ.find(s=>s.id===id)||SZ[0];
// Périodes [début, fin] d'une saison autour d'une année (Noël chevauche deux années).
function szWins(s,y){const [dm,dd]=s.d.split("-").map(Number),[fm,fd]=s.f.split("-").map(Number),R=[];
 for(const k of [y-1,y,y+1]){const a=new Date(k,dm-1,dd),b=new Date(fm<dm?k+1:k,fm-1,fd,23,59);R.push([a,b])}return R}
// Saison du jour : celle dont la période contient la date.
function szNow(d){d=d||today;return SZ.find(s=>szWins(s,d.getFullYear()).some(w=>d>=w[0]&&d<=w[1]))||SZ[0]}
function szMatch(e,s){const b=e.end||e.start;if((b-e.start)/864e5>100)return false;
 if(!(s.rt.test(e.title)||s.rx.test(e.desc||"")))return false;
 return szWins(s,e.start.getFullYear()).some(w=>e.start<=w[1]&&b>=w[0])}
function szList(c,s){return upcomingAll().filter(e=>e.city===c&&szMatch(e,s)).sort((a,b)=>a.date-b.date||a.start-b.start)}
const szName=s=>LL(s.fr,s.en);
// Encadré « À la une » : la saison en cours, 8 affiches au plus, puis « Tout voir ».
function saisonBox(c){const s=szNow(),L=szList(c,s);if(!L.length)return "";
 return `<section class="szbox" style="--sz:${s.col}"><div class="szh"><span class="szi" aria-hidden="true">${s.ico}</span><div><h2>${esc(szName(s))} ${LL("à ","in ")+esc(c)}</h2><small>${L.length} ${LL(L.length>1?"activités éphémères à ne pas manquer":"activité éphémère à ne pas manquer",L.length>1?"seasonal things to do":"seasonal thing to do")}</small></div></div>`+
 `<div class="szrow">${L.slice(0,8).map(card).join("")}</div>`+
 `<button class="btn szall" type="button" data-ap="saison" data-sz="${s.id}">${LL("Tout voir","See all")} (${L.length}) →</button></section>`}
// Rubrique « Saison » du sous-menu Événements : choix de la saison, puis les affiches, les plus proches d'abord.
function saisonPage(){const c=st.city,cur=szNow();if(!st.sz)st.sz=cur.id;const s=szOf(st.sz),L=szList(c,s);
 const chips=SZ.map(x=>{const n=szList(c,x).length;return `<button class="chip" type="button" data-sz="${x.id}" aria-pressed="${x.id===s.id}">${x.ico} ${esc(szName(x))}${n?` <small>${n}</small>`:""}</button>`}).join("");
 const we=L.filter(e=>{const r=weRange();return r&&e.start<=r[1]&&(e.end||e.start)>=r[0]}),rest=L.filter(e=>!we.includes(e));
 return `<div class="meta szhead" style="--sz:${s.col}"><h1>${s.ico} ${esc(szName(s))} ${LL("à ","in ")+esc(c)}</h1><span class="note">${esc(LL(s.fr2,s.en2))}${s.id===cur.id?" "+LL("C'est la saison en ce moment.","In season now."):""}</span></div>`+
 `<div class="chips scroll szchips">${chips}</div>`+
 (L.length?(we.length?`<h2 class="sec">${LL("Ce week-end","This weekend")}</h2><div class="wall">${we.map(card).join("")}</div>`:"")+(rest.length?`<h2 class="sec">${we.length?LL("Ensuite","Later"):LL("À venir et en ce moment","Coming up and on now")}</h2><div class="wall">${rest.map(card).join("")}</div>`:"")
 :`<div class="empty">${s.id===cur.id?LL("Aucune activité de saison relevée pour l'instant à ","No seasonal activity listed yet in ")+esc(c)+".":LL("Les activités de cette saison s'afficheront ici dès qu'elles seront annoncées par les agendas officiels.","This season's activities will show here as soon as official agendas announce them.")}</div>`)}
// Samedi et dimanche qui viennent (ou en cours).
function weRange(){const d=new Date(today),w=d.getDay(),a=new Date(d);a.setDate(d.getDate()+(w===0?-1:6-w));a.setHours(0,0,0,0);const b=new Date(a);b.setDate(a.getDate()+1);b.setHours(23,59);return [a,b]}
