// Infos pratiques : accès des salles, météo, vacances scolaires, marchés, bons plans.
const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
// Lieu (avec coordonnées) d'un événement : salle connue, lieu à voir, sinon coordonnées de l'événement.
function venueOf(e){const p=(e.place||"").toLowerCase();
 const s=(typeof SP==="undefined"?[]:SP).find(l=>l.city===e.city&&l.lat!==""&&l.lat!=null&&(p.includes(l.key)||p.includes(l.key.split(",")[0].trim())));if(s)return{name:s.name,lat:+s.lat,lon:+s.lon};
 const l=PL.find(x=>x.city===e.city&&x.lat!==""&&x.lat!=null&&p.includes(x.name.toLowerCase()));if(l)return{name:l.name,lat:+l.lat,lon:+l.lon};
 if(e.lat)return{name:shortPlace(e),lat:+e.lat,lon:+e.lon};return null}
// Adresse précise d'un lieu (donnees/adresses.tsv + salles, lieux, cinémas) : d'abord le nom exact, puis le nom contenu dans le lieu.
function adrOf(e){const A=typeof ADRS==="undefined"?[]:ADRS,p=(e.place||"").toLowerCase().trim();if(!p||p===e.city.toLowerCase())return null;
 let a=A.find(x=>x[0]===e.city&&x[1].toLowerCase()===p);if(!a)a=A.find(x=>x[0]===e.city&&x[1].length>4&&(p.includes(x[1].toLowerCase())||p.split(",")[0].trim()===x[1].toLowerCase()));
 return a?{a:a[2],src:a[3]}:null}
const accesOf=(c,n)=>ACCES.find(a=>a.ville===c&&a.nom===n);
const walk=k=>{const m=Math.max(1,Math.round(k*1.3/5*60));return k>2.5?(lang==="en"?"≈ "+kmTxt(k)+" away":"à ≈ "+kmTxt(k)):(lang==="en"?"≈ "+m+" min walk":"à ≈ "+m+" min à pied")};
function sky(t){t=t.toLowerCase();return /neige/.test(t)?"🌨️":/orage/.test(t)?"⛈️":/pluie|averse/.test(t)?"🌧️":/soleil|ensoleill|clair/.test(t)?(/nuag/.test(t)?"⛅":"☀️"):/nuag|couvert/.test(t)?"☁️":"🌡️"}
function meteoOf(c,d){const m=METEO.find(x=>x.ville===c&&x.date===iso(d));if(!m)return "";
 return `<p class="wx">${sky(m.ciel)} ${esc(m.ciel)}, ${esc(m.min)}–${esc(m.max)} °C${m.pluie?` · ${lang==="en"?"rain":"pluie"} ${esc(m.pluie)} %`:""} <small>(${lang==="en"?"forecast":"prévision"} ${esc(m.source.replace(/^https?:\/\/(www\.)?/,"").split("/")[0])})</small></p>`}
const vacOf=(c,d)=>VAC.find(v=>v.villes.split("|").includes(c)&&iso(d)>=v.debut&&iso(d)<=v.fin);
function vacBanner(c){const v=VAC.find(v=>v.villes.split("|").includes(c)&&v.fin>=iso(today)&&v.debut<=iso(day(14)));if(!v)return "";
 const f=x=>fmt(pd(x),{day:"numeric",month:"long",year:"numeric"}),on=v.debut<=iso(today);
 return `<button class="vac" data-tog="fam" aria-pressed="${st.fam}">🎒 ${esc(v.nom)} (zone ${esc(v.zone)}) ${on?(lang==="en"?"until ":"jusqu'au ")+f(v.fin):(lang==="en"?"from ":"du ")+f(v.debut)+(lang==="en"?" to ":" au ")+f(v.fin)} · <u>${st.fam?(lang==="en"?"Show everything":"Tout afficher"):(lang==="en"?"Family outings →":"Sorties en famille →")}</u></button>`}
function marches(c){const M=MARCHES.filter(m=>m.ville===c);if(!M.length)return "";const w=today.getDay();
 const J=lang==="en"?DAYS:JOURS,jd=m=>m.jours?m.jours.split(",").map(Number):[],jl=m=>jd(m).length?jd(m).map(i=>J[i]).join(", "):(lang==="en"?"See opening hours":"Voir les horaires");
 const B=EV.filter(e=>e.city===c&&e.cat==="bourse"&&overlap(e,today,day(30))).length;
 return `<h2 class="sec">🧺 ${lang==="en"?"Markets":"Marchés"}</h2><p class="note">${lang==="en"?"Weekly markets as published by the city. Today's markets come first.":"Marchés de la semaine, d'après la Ville. Ceux d'aujourd'hui sont en premier."}</p><div class="lx">${M.map(m=>[m,jd(m).includes(w)]).sort((a,b)=>b[1]-a[1]).map(([m,on])=>`<article class="l${on?" today":""}" style="--c:#2e9b57"><h3>${esc(m.nom)}${on?` <small class="now">${lang==="en"?"today":"aujourd'hui"}</small>`:""}</h3><dl><dt>${lang==="en"?"Days":"Jours"}</dt><dd>${esc(jl(m))}</dd><dt>${T("Horaires")}</dt><dd>${esc(m.horaires)}</dd><dt>${T("Adresse")}</dt><dd>${m.adresse?`<span class="adr">📍 ${esc(m.adresse)}</span><br>`:""}${gps(m.adresse||m.nom.replace(/^.*?\(|\)$/g,"")+", "+c,m.lat,m.lon)}</dd></dl>${m.note?`<p>${esc(m.note)}</p>`:""}<div class="row"><a class="btn alt" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(m.lat&&m.lon?m.lat+","+m.lon:(m.adresse||m.nom+", "+c))}" target="_blank" rel="noopener">${T("Itinéraire")}</a><a class="btn alt" href="${esc(m.source)}" target="_blank" rel="noopener">${T("Source")}</a></div></article>`).join("")}</div>${B?`<div class="row"><button class="btn" data-cat="bourse" data-v="agenda">🌱 ${B} ${lang==="en"?"flea markets & fairs in the next 30 days":"brocantes, bourses et vide-greniers dans les 30 jours"} →</button></div>`:""}`}
function bons(c){const L=BONS.filter(b=>b.ville===c||b.ville==="*");if(!L.length)return "";const G=EV.filter(e=>e.city===c&&e.fl.includes("g")).length;
 return `<h2 class="sec">💡 ${lang==="en"?"Good deals":"Bons plans"}</h2><div class="lx">${L.map(b=>`<article class="l" style="--c:#ffc933"><h3>${esc(b.titre)}</h3><p>${esc(b.detail)}</p><dl><dt>${lang==="en"?"For":"Pour qui"}</dt><dd>${esc(b.pour_qui)}</dd></dl><div class="row"><a class="btn alt" href="${esc(b.source)}" target="_blank" rel="noopener">${T("Source")}</a></div></article>`).join("")}</div>${G?`<div class="row"><button class="btn" data-free="1">🎁 ${G} ${lang==="en"?"free events in the agenda":"événements gratuits dans l'agenda"} →</button></div>`:""}`}
// Heures de début relevées sur la page de la salle (donnees/horaires.tsv) et conseils de timing.
const hrsOn=(e,d)=>(e.hrs||[]).find(h=>h[0]===iso(d));
const hm=s=>{const m=/(\d{1,2})[:h](\d{2})?/.exec(s||"");return m?(+m[1])*60+(+(m[2]||0)):null};
const fmtHM=x=>{x=((x%1440)+1440)%1440;return Math.floor(x/60)+"h"+(x%60?String(x%60).padStart(2,"0"):"")};
const durMin=s=>{if(!s)return null;const h=/(\d+)\s*h\s*(\d{1,2})?/.exec(s),m=/(\d+)\s*min/.exec(s);return h?(+h[1])*60+(+(h[2]||0)):m?+m[1]:null};
function timing(e,d){const h=hrsOn(e,d);if(!h)return null;const t=hm(h[1]);if(t==null)return null;const du=durMin(h[2]);
 return{start:h[1].replace(/:00/g,"h").replace(/:/g,"h"),t,dur:h[2],doors:h[3],end:du!=null?fmtHM(t+du)+(/entracte/.test(h[2])?(lang==="en"?" + interval":" + entracte"):""):null,dine:fmtHM(Math.floor((t-105)/15)*15)}}
function timingTxt(x){if(!x)return "";return [`🕗 ${lang==="en"?"Starts":"Début"} ${esc(x.start)}`,x.doors?`${lang==="en"?"doors":"portes"} ${esc(x.doors)}`:"",x.end?`${lang==="en"?"ends around":"fin vers"} ${esc(x.end)}`:(x.dur?esc(x.dur):"")].filter(Boolean).join(" · ")}
// Ouvert le soir ? Lecture des horaires publiés par les guides (ex. « Mar.–sam. 12h–14h et 19h–23h30 ; fermé dim. »).
const DJ={lun:1,mar:2,mer:3,jeu:4,ven:5,sam:6,dim:0};
function daySet(spec){spec=spec.toLowerCase();if(/tous les jours/.test(spec))return[0,1,2,3,4,5,6];const out=new Set();
 spec.replace(/(lun|mar|mer|jeu|ven|sam|dim)\.?\s*[–-]\s*(lun|mar|mer|jeu|ven|sam|dim)/g,(m,a,b)=>{let i=DJ[a];for(let k=0;k<7;k++){out.add(i);if(i===DJ[b])break;i=(i+1)%7}return ""}).replace(/(lun|mar|mer|jeu|ven|sam|dim)/g,(m,a)=>{out.add(DJ[a]);return ""});return[...out]}
function evening(l,d){const H=l.hours||"";if(!H||/appelez|concordent|confirmer|indiqués par le guide/i.test(H))return{known:false};const w=d.getDay();let open=false,until="",any=false;
 for(const seg of H.split(";")){const s=seg.trim();if(/^fermé/i.test(s))continue;const m=/^(.*?)(\d{1,2}h.*|à partir de.*)$/i.exec(s);if(!m)continue;
  const days=m[1].trim()?daySet(m[1]):[0,1,2,3,4,5,6];if(!days.length)continue;any=true;if(!days.includes(w))continue;const t=m[2];
  const sf=/à partir de (\d{1,2})h/.exec(t);if(sf&&+sf[1]>=17){open=true;continue}
  t.replace(/(\d{1,2})h(\d{2})?\s*[–-]\s*(minuit|\d{1,2}h(\d{2})?)/g,(x,a,b,c)=>{const st=+a,en=c==="minuit"?24:+/(\d{1,2})/.exec(c)[1],enr=en<st?en+24:en;if(st>=17||enr>=21){open=true;until=/arrivée/.test(t)?(lang==="en"?"last arrival ":"dernière arrivée ")+c:c}return ""})}
 return any?{known:true,open,until}:{known:false}}
function eveTxt(o){if(!o||!o.known)return "";if(!o.open)return `<span class="cl">${lang==="en"?"Closed that evening":"Fermé ce soir-là"}</span>`;
 return `<span class="op">🌙 ${lang==="en"?"Open that evening":"Ouvert ce soir-là"}${o.until?(/arriv/.test(o.until)?" · "+esc(o.until):(lang==="en"?" until ":" jusqu'à ")+esc(o.until)):""}</span>`}
function rentrer(c,v){const R=RENTRER.filter(r=>r.ville===c);if(!R.length&&!v)return "";
 return `<div class="lx">${R.map(r=>`<article class="l" style="--c:#ffc933"><h3>🚕 ${esc(r.nom)}</h3><p>${esc(r.detail)}</p>${r.telephone?`<dl><dt>${T("Téléphone")}</dt><dd>${esc(r.telephone)}</dd></dl>`:""}<div class="row">${r.telephone?`<a class="btn" href="tel:${esc(r.telephone.replace(/\s/g,""))}">📞 ${lang==="en"?"Call a taxi":"Appeler un taxi"}</a>`:""}${r.lien?`<a class="btn${r.telephone?" alt":""}" href="${esc(r.lien)}" target="_blank" rel="noopener">${r.telephone?(lang==="en"?"App":"Application"):(lang==="en"?"Book a taxi":"Réserver un taxi")}</a>`:""}</div></article>`).join("")}${v?`<article class="l" style="--c:#1f6fd1"><h3>🚌 ${lang==="en"?"Bus home":"Bus du retour"}</h3><p>${lang==="en"?"Check the last buses from the venue before you go.":"Vérifiez les derniers bus depuis la salle avant de partir."}</p><div class="row"><a class="btn alt" href="https://www.google.com/maps/dir/?api=1&origin=${v.lat},${v.lon}&destination=&travelmode=transit" target="_blank" rel="noopener">${lang==="en"?"Bus route home":"Trajet retour en bus"}</a></div></article>`:""}</div>`}
