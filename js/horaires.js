// Lecture des horaires d'ouverture écrits en français sur les sites officiels
// (ex. « Lun., mer.–dim. 10h–12h45 et 14h–18h ; fermé le mardi »).
// hoursOn(texte, date) -> {s:"open"|"openday"|"closed"|"unknown", iv:[[début,fin] en minutes], note}
// open : ouvert ce jour-là avec des heures connues ; openday : ouvert ce jour-là, heures non lues ; closed : fermé ; unknown : on ne sait pas.
// Prudence : quand le texte est ambigu, on répond « unknown » plutôt que de deviner.
const HMOIS={janv:0,janvier:0,fevr:1,fevrier:1,mars:2,avr:3,avril:3,mai:4,juin:5,juil:6,juillet:6,aout:7,sept:8,septembre:8,oct:9,octobre:9,nov:10,novembre:10,dec:11,decembre:11};
const hNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"'").replace(/\u00a0/g," ");
const HMRX="(janv(?:ier)?|fevr(?:ier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|aout|sept(?:embre)?|oct(?:obre)?|nov(?:embre)?|dec(?:embre)?)\\.?";
const HDRX="\\b(lun|mar|mer|jeu|ven|sam|dim)(?:di|credi|dredi|edi|anche)?\\.?(?![a-z])";
const HDJ={lun:1,mar:2,mer:3,jeu:4,ven:5,sam:6,dim:0};
function hEaster(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
function hFerie(d){const y=d.getFullYear(),k=(d.getMonth()+1)+"-"+d.getDate();if(["1-1","5-1","5-8","7-14","8-15","11-1","11-11","12-25"].includes(k))return true;
 const e=hEaster(y),add=n=>{const x=new Date(e);x.setDate(x.getDate()+n);return x},same=x=>x.getMonth()===d.getMonth()&&x.getDate()===d.getDate();return same(add(1))||same(add(39))||same(add(50))}
// Jours de la semaine cités dans un texte (plages « mer.–dim. », « du mardi au dimanche », listes, « tous les jours sauf … »)
function hDays(t){t=hNorm(t).replace(/\blundi de (paques|pentecote)\b/g," ");let base=null;if(/tous les jours|chaque jour|7 ?j ?\/ ?7|toute l'annee/.test(t))base=[0,1,2,3,4,5,6];
 let rest=t,minus=[];const sm=/\bsauf\b(.*)$/.exec(t);if(sm){rest=t.slice(0,sm.index);minus=hDays(sm[1]).days||[]}
 const out=new Set();rest=rest.replace(new RegExp(HDRX+"\\s*(?:[–-]|au|a)\\s*"+HDRX,"g"),(m,a,b)=>{let i=HDJ[a];for(let k=0;k<7;k++){out.add(i);if(i===HDJ[b])break;i=(i+1)%7}return " "});
 rest.replace(new RegExp(HDRX,"g"),(m,a)=>{out.add(HDJ[a]);return ""});
 if(/en semaine/.test(rest))[1,2,3,4,5].forEach(x=>out.add(x));if(/week-?end/.test(rest)){out.add(6);out.add(0)}
 let days=out.size?[...out]:base;if(days&&minus.length)days=days.filter(x=>!minus.includes(x));if(!days&&minus.length)days=[0,1,2,3,4,5,6].filter(x=>!minus.includes(x));return{days}}
// Mois couverts par une saison (« d'octobre à mars », « oct.–mai », « hiver », « (juin–sept.) »)
function hSeason(t){t=hNorm(t);const r=new RegExp(HMRX+"\\s*(?:[–-]|a|au|jusqu'a)\\s*(?:\\d{1,2}(?:er)?\\s+)?"+HMRX),m=r.exec(t);
 if(m){const a=HMOIS[m[1]],b=HMOIS[m[2]],s=new Set();let i=a;for(let k=0;k<12;k++){s.add(i);if(i===b)break;i=(i+1)%12}return s}
 const one=new RegExp("\\bdu \\d{1,2}(?:er)? au \\d{1,2}(?:er)? "+HMRX).exec(t);if(one)return new Set([HMOIS[one[1]]]);
 if(/\bhiver\b|basse saison/.test(t))return new Set([10,11,0,1,2]);if(/\bete\b|haute saison/.test(t))return new Set([6,7]);return null}
function hTimes(t){const iv=[];t=hNorm(t).replace(/(\d{1,2})[:h](\d{2})/g,"$1h$2");
 t.replace(/(\d{1,2})h(\d{2})?\s*(?:[–-]|a)\s*(minuit|\d{1,2}h(?:\d{2})?)/g,(m,a,b,c)=>{let s=+a*60+(+(b||0)),e;if(c==="minuit")e=1440;else{const q=/(\d{1,2})h(\d{2})?/.exec(c);e=+q[1]*60+(+(q[2]||0))}if(e<=s)e+=1440;iv.push([s,e]);return ""});
 t.replace(/(?:a partir de|des) (\d{1,2})h(\d{2})?/g,(m,a,b)=>{const s=+a*60+(+(b||0));iv.push([s,Math.max(1440,s+180),1]);return ""});return iv}
function hoursOn(text,d){const raw=String(text||"").trim(),w=d.getDay(),mo=d.getMonth(),N=hNorm(raw);
 if(!raw)return{s:"unknown",iv:[],note:""};
 // Plusieurs périodes séparées par « | » : « Jusqu'au 31/12/2026 : … | En 2027 : … | À partir du 01/03/2027 : … »
 if(/\s\|\s/.test(raw)){const K=x=>x.getFullYear()*10000+(x.getMonth()+1)*100+x.getDate(),k=K(d);
  for(const p of raw.split(/\s+\|\s+/)){const n=hNorm(p).trim();let a=0,b=99999999,m;
   if((m=/^jusqu'au (\d{1,2})\/(\d{1,2})\/(\d{4})\s*:/.exec(n)))b=+m[3]*10000+ +m[2]*100+ +m[1];
   else if((m=/^en (\d{4})\s*:/.exec(n))){a=+m[1]*10000+101;b=+m[1]*10000+1231}
   else if((m=/^(?:a partir du|des le) (\d{1,2})\/(\d{1,2})\/(\d{4})\s*:/.exec(n)))a=+m[3]*10000+ +m[2]*100+ +m[1];
   else continue;
   if(k>=a&&k<=b)return hoursOn(p.replace(/^[^:]*:\s*/,""),d)}
  return{s:"unknown",iv:[],note:"autre période"}}
 const confirm=/appelez|a confirmer|voir le site|horaires sur|non publies|non indiques|a verifier|concordent|selon la saison|variables|horaires du (bar|cafe)/.test(N);
 // Fin de saison : « jusqu'au 13/12/2026 » ou « au 31 mai 2027 »
 let fin=null;N.replace(/jusqu'au (\d{1,2})\/(\d{1,2})\/(\d{4})/g,(m,j,mm,a)=>{const x=new Date(+a,+mm-1,+j);if(!fin||x>fin)fin=x;return ""});
 const du=new RegExp("\\bdu (\\d{1,2})(?:er)? "+HMRX+"(?: (\\d{4}))? au (\\d{1,2})(?:er)? "+HMRX+"(?: (\\d{4}))?").exec(N);
 if(du&&du[6]){const x=new Date(+du[6],HMOIS[du[5]],+du[4]);if(!fin||x>fin)fin=x}
 if(fin&&d>fin)return{s:"unknown",iv:[],note:"saison finie"};
 const my=new RegExp("^"+HMRX+"\\s*(\\d{4})\\s*:").exec(N);if(my&&(HMOIS[my[1]]!==mo||+my[2]!==d.getFullYear()))return{s:"unknown",iv:[],note:"autre mois"};
 if(du&&du[3]){const x=new Date(+du[3],HMOIS[du[2]],+du[1]);if(d<x)return{s:"unknown",iv:[],note:"avant la saison"}}
 // Fermetures datées : « fermé 25 déc. et 1er janv. », « fermeture annuelle du 04/01 au 26/02/2027 », jours fériés
 const fa=/fermeture annuelle du (\d{1,2})\/(\d{1,2})(?:\/(\d{4}))? au (\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(N);
 if(fa){const y2=+fa[6],y1=fa[3]?+fa[3]:(+fa[2]>+fa[5]?y2-1:y2),a=new Date(y1,+fa[2]-1,+fa[1]),b=new Date(y2,+fa[5]-1,+fa[4]);if(d>=a&&d<=b)return{s:"closed",iv:[],note:"fermeture annuelle"}}
 // Fermeture annuelle sans dates précises (« fermeture annuelle de 4 semaines après les vacances de Noël (janv.–févr.) ») : on ne sait pas
 if(!fa)for(const f of N.split(/;/))if(/fermeture annuelle/.test(f)&&!/\d{1,2}\/\d{1,2}/.test(f)&&!new RegExp("\\d{1,2}(?:er)? "+HMRX).test(f)){const ss=hSeason(f);if(ss&&ss.has(mo))return{s:"unknown",iv:[],note:"fermeture annuelle (dates non précisées)"}}
 const ferm=N.split(/;|\.\s+(?=[a-z])/).filter(x=>/\bferme|fermeture|\bsauf\b/.test(x));
 for(const f of ferm){if(/\bferme|fermeture/.test(f)&&/feries/.test(f)&&!/sauf.*feries|feries compris/.test(f)&&hFerie(d))return{s:"closed",iv:[],note:"jour férié"};
  const re=new RegExp("((?:\\d{1,2}(?:er)?(?:\\s*(?:et|,)\\s*)?)+)\\s*"+HMRX,"g");let m;while((m=re.exec(f))){const mm=HMOIS[m[2]];m[1].replace(/\d{1,2}/g,j=>{if(mm===mo&&+j===d.getDate())fin="x";return ""})}
  f.replace(/(\d{1,2})\/(\d{1,2})(?!\/)/g,(x,j,mm)=>{if(+mm-1===mo&&+j===d.getDate())fin="x";return ""})}
 // Fêtes mobiles : « fermé le lundi de Pâques », « l'Ascension », « le lundi de Pentecôte »
 for(const f of ferm){for(const [k,o] of [["lundi de paques",1],["ascension",39],["lundi de pentecote",50]]){const i=f.indexOf(k);if(i<0)continue;const pre=f.slice(0,i),fi=pre.search(/\bferme|fermeture/),si=pre.lastIndexOf("sauf");
  if((fi>=0&&si<fi)||(fi<0&&si>=0)){const x=hEaster(d.getFullYear());x.setDate(x.getDate()+o);if(x.getMonth()===mo&&x.getDate()===d.getDate())fin="x"}}}
 if(fin==="x")return{s:"closed",iv:[],note:"fermé ce jour-là"};
 // Toujours ouvert
 if(!/\d{1,2}h/.test(N)&&/acces libre|en plein air|acces public|ouverte? tous les jours/.test(N))return{s:/heures|appelez/.test(N)?"openday":"open",iv:/heures|appelez/.test(N)?[]:[[0,1440]],note:""};
 // Partie principale seulement (« Cathédrale : … ; plateforme : … » -> cathédrale)
 let txt=raw.replace(/\bdès (\d{1,2}h\d{0,2})\s*;\s*fermeture (\d{1,2}h\d{0,2})/i,"$1–$2");
 const lab=/^([A-ZÉÈ][\wéèêàâîôûç' -]{2,40}?)\s*:\s*/.exec(txt);let label="";if(lab&&!new RegExp(HMRX,"i").test(hNorm(lab[1]))&&!/^(hiver|ete|été)$/i.test(lab[1].trim())){label=lab[1];txt=txt.slice(lab[0].length)}
 if(label){const nx=/[;.]\s*([A-Za-zÉÈéèêàâîôûç][\wéèêàâîôûç' -]{2,40}?)\s*:/.exec(txt);if(nx&&!/\d/.test(nx[1])&&!new RegExp(HMRX).test(hNorm(nx[1])))txt=txt.slice(0,nx.index)}
 // Morceaux séparés par « ; » puis par « , » (un morceau sans heure se colle au suivant : « Lun., mer.–dim. 10h–18h »)
 let parts=[];txt.split(/\s*;\s*|\.\s+(?=[A-Z])/).forEach(seg=>{let buf="";seg.split(/,\s+/).forEach(p=>{const q=buf?buf+", "+p:p;if(/\d{1,2}h|\bferm/i.test(hNorm(p).replace(/\(.*?\)/g,""))||/\bferm/i.test(p)){parts.push(q);buf=""}else buf=q});if(buf)parts.push(buf)});
 let iv=[],ivx=[],openKnown=false,closedDay=false,pend=null,any=false;const E=[];
 for(let p of parts){const n=hNorm(p);
  if(/^\s*(ferme|fermeture)/.test(n)){if(/fermeture annuelle|plus tot|caisse/.test(n))continue;const dd=hDays(n.replace(/feries?/g,"")).days;if(dd&&dd.length<7&&dd.includes(w))closedDay=true;continue}
  // saison du morceau (entre parenthèses ou en toutes lettres)
  const ss=hSeason(n.replace(/\(([^)]*\d{1,2}h[^)]*)\)/g,""));if(ss&&!ss.has(mo)){E.push({skip:1});continue}
  const body=n.replace(/\([^)]*\)/g," ").replace(new RegExp("^(?:du |de |d')?\\d{0,2}(?:er)?\\s*"+HMRX+"(?:\\s*\\d{4})?\\s*(?:[–-]|au|a)\\s*\\d{0,2}(?:er)?\\s*"+HMRX+"(?:\\s*\\d{4})?\\s*:"),"").replace(new RegExp("^"+HMRX+"\\s*\\d{4}\\s*:"),"");
  const T_=hTimes(body),dpart=body.split(/\d{1,2}h|a partir de/)[0];let dd=hDays(dpart).days;if(/feries/.test(dpart)&&hFerie(d))dd=(dd||[]).concat([w]);
  if(!T_.length){const prev=E[E.length-1];if(dd&&prev&&prev.T&&!prev.dd)prev.dd=dd;else if(dd){pend=dd;if(dd.includes(w)&&/ouvert|visites?|salles|tous les jours/.test(n))openKnown=true}E.push({});continue}
  any=true;E.push({T:T_,dd:dd||null,pend})}
 for(const e of E){if(!e.T)continue;const days=e.dd||e.pend||[0,1,2,3,4,5,6];if(days.includes(w)){if(e.dd)ivx=ivx.concat(e.T);else iv=iv.concat(e.T)}}
 if(closedDay&&!ivx.length)return{s:"closed",iv:[],note:""};iv=iv.concat(ivx);
 if(closedDay&&!iv.length)return{s:"closed",iv:[],note:""};
 if(iv.length){iv.sort((a,b)=>a[0]-b[0]);let m=[];for(const x of iv){const l=m[m.length-1];if(l&&x[0]<=l[1]){if(x[1]>l[1]){l[1]=x[1];l[2]=x[2]}}else m.push(x.slice())}
  // Fermeture plus tôt certains jours : « les 24 et 31 décembre jusqu'à 16h »
  const cp=new RegExp("((?:\\d{1,2}(?:er)?(?:\\s*(?:et|,)\\s*)?)+)\\s*"+HMRX+"[^;]*?jusqu'a (\\d{1,2})h(\\d{2})?","g");let c,early=false;
  while((c=cp.exec(N))){if(HMOIS[c[2]]===mo&&(c[1].match(/\d{1,2}/g)||[]).map(Number).includes(d.getDate())){const e=+c[3]*60+(+(c[4]||0));m=m.filter(x=>x[0]<e).map(x=>[x[0],Math.min(x[1],e)]);early=true}}
  if(!m.length)return{s:"closed",iv:[],note:""};
  return{s:"open",iv:m,note:confirm?"à confirmer":early?"ferme plus tôt ce jour-là":""}}
 if(any)return{s:"closed",iv:[],note:""};
 if(openKnown)return{s:"openday",iv:[],note:"heures à confirmer"};
 if(closedDay)return{s:"closed",iv:[],note:""};
 return{s:"unknown",iv:[],note:""}}
const hFmt=m=>{m=((m%1440)+1440)%1440;return Math.floor(m/60)+"h"+(m%60?String(m%60).padStart(2,"0"):"")};
const hIvTxt=iv=>iv.map(x=>x[2]?"dès "+hFmt(x[0]):hFmt(x[0])+"–"+(x[1]>=1440&&x[1]%1440===0?"minuit":hFmt(x[1]))).join(", ");
// Heure de fermeture lisible (« jusqu'à 18h ») ; vide si on ne la connaît pas
const hEndTxt=x=>x&&!x[2]?(x[1]>=1440&&x[1]%1440===0?"minuit":hFmt(x[1])):"";
