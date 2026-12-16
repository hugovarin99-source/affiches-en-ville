// Menus : sous-menu de chaque onglet, menu ☰, page de recherche, sous-pages de l'Agenda et des Favoris.
// Chaque onglet du bas (5 au maximum) a ses rubriques dans une barre « sous-menu » qui reste en haut de l'écran.
const LL=(fr,en)=>lang==="en"?en:fr;
function subnav(items,key,cur){return `<nav class="subnav" aria-label="${LL("Rubriques","Sections")}"><div>${items.map(i=>`<button type="button" data-${key}="${i[0]}"${i[3]||""} aria-current="${cur===i[0]?"page":"false"}">${i[1]} ${esc(i[2])}</button>`).join("")}</div></nav>`}
// Agenda : À la une · Saison en cours (js/saisons.js) · Tout l'agenda · Par type · Mon week-end
const AP=()=>{const z=typeof szNow==="function"?szNow():null;return [["une","🏠",LL("À la une","Highlights")]].concat(z?[["saison",z.ico,szName(z)]]:[]).concat([["tout","🗓️",LL("Tout","All")],["types","🎟️",LL("Par type","By type")],["weekend","📅",LL("Week-end","Weekend")]])};
function agendaNav(){return subnav(AP(),"ap",st.ap)}
// Liste sans aucun filtre (pour la page « À la une » et « Par type »).
function upcomingAll(){const s={when:st.when,cat:st.cat,free:st.free,fam:st.fam,near:st.near,q:st.q};Object.assign(st,{when:"all",cat:null,free:false,fam:false,near:false,q:""});let L=[];try{L=list(false)}finally{Object.assign(st,s)}return L}
function agendaUne(){const c=st.city,L=upcomingAll().filter(e=>!e.fl.includes("a"));
 const up=L.filter(e=>!e.ongoing).slice(0,12),on=L.filter(e=>e.ongoing).slice(0,6);
 return intro()+safe(()=>vacBanner(c))+`<div class="meta"><h1>${T("Que faire à ")+esc(c)} ?</h1></div>`+safe(intents)+safe(()=>saisonBox(c))+`<button class="scbar" type="button" data-v="proposer">📷 <b>${LL("Vous avez vu une affiche en ville ?","Seen a poster in town?")}</b> <span>${LL("Ajoutez-la →","Add it →")}</span></button>`+safe(()=>favNewsBox(3))+safe(shortcuts)+safe(()=>une(c))+safe(()=>topBox(c))+
 (up.length?`<h2 class="sec">${LL("Les prochains rendez-vous","Coming up next")}</h2><div class="wall">${up.map(card).join("")}</div>`:"")+
 (on.length?`<h2 class="sec">${LL("En ce moment","On now")}</h2><div class="wall">${on.map(card).join("")}</div>`:"")+
 (L.length?`<div class="seeall"><button class="btn" data-ap="tout">${LL("Voir tout l'agenda","See the full agenda")} →</button></div>`:`<div class="empty">${LL("Aucun événement relevé pour le moment.","No event listed yet.")}</div>`)}
function agendaTout(){const L=list(false);
 const months=[...new Set(L.filter(e=>!e.ongoing).map(e=>e.start.getFullYear()*12+e.start.getMonth()))].sort((a,b)=>a-b);
 const jump=!st.near&&months.length>1?`<div class="jump"><span class="fl">${LL("Aller à","Jump to")}</span><div class="chips scroll">${L.some(e=>e.ongoing)?`<button class="chip" data-jump="m-on">${T("En ce moment")}</button>`:""}${months.map(k=>{const d=new Date(Math.floor(k/12),k%12,1);let t=fmt(d,{month:"short"})+" "+d.getFullYear();return `<button class="chip" data-jump="m-${k}">${esc(t)}</button>`}).join("")}</div></div>`:"";
 return `<div class="meta"><h1>${st.q?LL("Recherche : ","Search: ")+"« "+esc(st.q)+" »":LL("Tout l'agenda de ","Full agenda for ")+esc(st.city)}</h1></div>`+(st.near&&!pos?`<div class="empty">${LL("Autorisez la localisation pour voir ce qui est autour de vous.","Allow location access to see what is near you.")}</div>`:"")+chips()+jump+
 (L.length?(st.near?`<div class="wall">${L.map(card).join("")}</div>`:grouped(L)):`<div class="empty">${LL("Aucun événement pour ces filtres. Essayez « Tout » ou un autre type.","No event for these filters.")}</div>`)}
function agendaTypes(){const L=upcomingAll(),c=st.city;
 const tile=(attrs,ico,lab,n,col)=>`<button class="tile" ${attrs} style="--c:${col}"><b aria-hidden="true">${ico}</b><span>${esc(lab)}</span>${n!=null?`<small>${n} ${LL("à venir","upcoming")}</small>`:""}</button>`;
 const T1=CATS.map(k=>[k,L.filter(e=>e.cat===k[0]).length]).filter(x=>x[1]);
 return `<div class="meta"><h1>${LL("Par type","By type")}</h1><span class="note">${LL("Choisissez un type pour voir l'agenda correspondant à ","Pick a type to see the matching events in ")+esc(c)}.</span></div>`+
 `<div class="tiles">${T1.map(x=>tile(`data-tcat="${x[0][0]}"`,ICO[x[0][0]]||"🎟️",T(x[0][1]),x[1],x[0][2])).join("")}</div>`+
 `<h2 class="sec">${LL("Selon vos envies","By mood")}</h2><div class="tiles">`+
 (typeof szNow==="function"?(z=>tile(`data-ap="saison" data-sz="${z.id}"`,z.ico,szName(z),szList(c,z).length||null,z.col))(szNow()):"")+tile('data-sc="tonight"',"🌙",LL("Ce soir","Tonight"),null,"#12392e")+tile('data-sc="we"',"📅",LL("Ce week-end","This weekend"),null,"#12392e")+
 tile('data-sc="free"',"🆓",LL("Gratuit","Free"),L.filter(e=>e.fl.includes("g")).length,"#2e9b57")+tile('data-sc="fam"',"👨‍👩‍👧",LL("Avec les enfants","With kids"),L.filter(e=>e.fl.includes("f")).length,"#e0337a")+
 (hasGeo(c)?tile('data-sc="near"',"📍",LL("Près de moi","Near me"),null,"#1f6fd1"):"")+`</div>`}
// Favoris : Mes affiches · Suivis et alertes · Programmes enregistrés
function favorisPage(){const FP=[["affiches","♥",LL("Affiches","Posters")],["suivis","🔔",LL("Suivis","Following")],["plans","📝",LL("Programmes","Plans")],["classement","🏆",LL("Classement","Ranking")]];
 if(!FP.some(p=>p[0]===st.fp))st.fp="affiches";let h=subnav(FP,"fp",st.fp);
 if(st.fp==="affiches"){const L=list(true);h+=`<div class="meta"><h1>${T("Mes favoris")}</h1></div>`+safe(compteBox)+safe(()=>favNewsBox(0))+safe(recoBar)+(L.length?`<div class="wall">${L.map(card).join("")}</div>`:`<div class="empty">${LL("Touchez le cœur d'une affiche pour la retrouver ici.","Tap the heart on a poster to keep it here.")}</div>`)}
 else if(st.fp==="suivis")h+=`<div class="meta"><h1>${LL("Suivis et alertes","Following & alerts")}</h1></div>`+followBox()+alertBox();
 else if(st.fp==="classement")h+=safe(classementPage);
 else h+=`<div class="meta"><h1>${LL("Mes programmes","My plans")}</h1></div>`+(safe(plansBox)||`<div class="empty">${LL("Aucun programme enregistré. Préparez-en un dans 🗺️ Itinéraire.","No saved plan yet. Make one in 🗺️ Route.")}</div>`);
 return h}
// Page de recherche : tout ce qui correspond, rubrique par rubrique, dans la ville choisie.
function searchPage(){const q=st.q.trim(),ql=q.toLowerCase(),c=st.city,has=s=>s.toLowerCase().includes(ql);
 const s0={when:st.when,cat:st.cat,free:st.free,fam:st.fam,near:st.near};Object.assign(st,{when:"all",cat:null,free:false,fam:false,near:false});let E=[];try{E=list(false)}finally{Object.assign(st,s0)}
 const P=PL.filter(l=>l.city===c&&has(l.name+" "+l.desc+" "+l.addr)),R=RS.filter(l=>l.city===c&&has(l.name+" "+l.desc+" "+l.cuisine)),S=SP.filter(l=>l.city===c&&has(l.name+" "+l.desc+" "+l.type));
 const other=EV.filter(e=>e.city!==c&&has(e.title+" "+e.place)).length;
 const row=(name,sub,attrs)=>`<li><button ${attrs}><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:""}</button></li>`;
 let h=`<div class="meta"><h1>${LL("Résultats pour ","Results for ")}« ${esc(q)} »</h1><span class="note">${esc(c)}</span></div>`;
 if(!E.length&&!P.length&&!R.length&&!S.length)h+=`<div class="empty">${LL("Rien ne correspond à cette recherche à ","Nothing matches this search in ")+esc(c)}.</div>`;
 if(E.length)h+=`<h2 class="sec">🗓️ ${LL("Événements","Events")} <small class="n">${E.length}</small></h2><div class="wall">${E.slice(0,12).map(card).join("")}</div>`+(E.length>12?`<div class="seeall"><button class="btn alt" data-ap="tout" data-keepq="1">${LL("Voir les "+E.length+" événements","See all "+E.length+" events")} →</button></div>`:"");
 if(P.length)h+=`<h2 class="sec">🏛️ ${T("À voir")} <small class="n">${P.length}</small></h2><ul class="hits">${P.map(l=>row(l.name,l.addr,'data-dp="avoir" data-dpv="1" data-keepq="1"')).join("")}</ul>`;
 if(S.length)h+=`<h2 class="sec">🎭 ${LL("Salles","Venues")} <small class="n">${S.length}</small></h2><ul class="hits">${S.map(l=>row(l.name,l.type,'data-dp="sorties" data-dpv="1" data-keepq="1"')).join("")}</ul>`;
 if(R.length)h+=`<h2 class="sec">🍽️ ${T("Restos & bars")} <small class="n">${R.length}</small></h2><ul class="hits">${R.map(l=>row(l.name,l.cuisine,'data-v="restos" data-keepq="1"')).join("")}</ul>`;
 if(other)h+=`<p class="note">${LL(other+" événement(s) correspondent dans d'autres villes : changez de ville en haut.",other+" matching event(s) in other cities: change city at the top.")}</p>`;
 return h}
// Menu ☰ : ce qui n'est pas un onglet.
function openMenu(){const s=document.getElementById("sheet");s.dataset.id="";const n=EV.filter(e=>e.city===st.city).length;
 const it=(attrs,ico,lab,sub)=>`<button type="button" class="mi" ${attrs}><b aria-hidden="true">${ico}</b><span>${esc(lab)}${sub?`<small>${esc(sub)}</small>`:""}</span></button>`;
 s.innerHTML=`<div class="menu" role="document"><div class="mh"><h2>Menu</h2><button class="x" data-close="1" aria-label="${LL("Fermer","Close")}">✕</button></div>
 <label class="mcity">${LL("Ville","City")}<select class="f" id="m-city">${CITIES.map(c=>`<option${c[0]===st.city?" selected":""}>${esc(c[0])}</option>`).join("")}</select></label>
 ${it('data-msearch="1"',"🔍",LL("Rechercher","Search"),LL("Événements, lieux, restos","Events, places, restaurants"))}
 ${it('data-v="compte"',"👤",(typeof SB!=="undefined"&&SB.s)?LL("Mon compte","My account"):LL("Se connecter","Sign in"),(typeof SB!=="undefined"&&SB.s&&SB.s.email)||LL("Favoris sur tous vos appareils, alertes","Favourites on all your devices, alerts"))}
 ${it('data-v="favoris"',"♥",LL("Mes favoris","My favourites"))}
 ${it('data-v="weekend"',"📅",LL("Mon week-end","My weekend"),LL("Le programme jour par jour","Day by day"))}
 ${it('data-v="voyage"',"🧳",LL("Mon voyage","My trip"),LL("Vacances ou voyage dans plusieurs villes","Holiday or trip across several cities"))}
 ${it('data-v="proposer"',"📷",LL("Signaler une affiche","Report a poster"),LL("Vue en ville : Claude vérifie et l'ajoute","Seen in town: Claude checks and adds it"))}
 ${it('data-v="sources"',"📚",LL("Sources","Sources"),LL("D'où viennent les informations","Where the information comes from"))}
 ${it('data-legal="mentions"',"⚖️",LL("Informations légales","Legal information"),LL("Mentions, conditions, confidentialité, classement","Notice, terms, privacy, ranking"))}
 ${it('data-legal="signaler"',"🚩",LL("Signaler un contenu","Report content"),LL("Erreur, contenu illicite, demande de retrait","Error, illegal content, removal request"))}
 ${it('data-lang="1"',"🌐",lang==="en"?"Français":"English")}
 ${it('data-reintro="1"',"👋",LL("Revoir le guide de bienvenue","Show the welcome guide again"))}
 <div class="mi off" aria-disabled="true"><b aria-hidden="true">🗺️</b><span>${LL("Carte","Map")}<small>${LL("Arrive avec la mise en ligne du site","Coming when the site goes live")}</small></span></div>
 <p class="note">${LL(`${n} événements relevés pour ${st.city} · mis à jour chaque matin (dernière : ${MAJ})`,`${n} events listed for ${st.city} · updated every morning (last: ${MAJ})`)}</p></div>`;
 s.classList.add("on");const mc=document.getElementById("m-city");mc.addEventListener("change",()=>{st.city=mc.value;document.getElementById("city").value=mc.value;save();if(st.v==="favoris")st.v="agenda";s.classList.remove("on");render()})}
function openSearch(){const top=document.querySelector(".top");top.classList.add("s-on");const q=document.getElementById("q");q.focus()}
function progNav(){return subnav([["journee","☀️",LL("Ma journée","My day")],["soiree","🌙",LL("Ma soirée","My evening")],["voyage","🧳",LL("Mon voyage","My trip")]],"v",st.v)}
// Cinéma : les films à l'affiche (tous cinémas confondus) ou cinéma par cinéma.
function cinemaPage(){const c=st.city,C=CINES.filter(x=>x[0]===c);loadFilms();if(!["seances","films","salles"].includes(st.cp))st.cp="seances";
 let h=subnav([["seances","🕐",LL("Séances","Showtimes")],["films","🎞️",LL("Films à l'affiche","Now showing")],["salles","🎬",LL("Cinémas","Cinemas")]],"cp",st.cp);
 if(st.cp==="seances")return h+(safe(seancesPage)||`<div class="empty">${LL("Cette partie rencontre un souci pour le moment.","This section has a problem right now.")}</div>`);
 if(!C.length)return h+`<div class="meta"><h1>${LL("Cinéma à ","Cinema in ")+esc(c)}</h1></div><div class="empty">${LL("Les cinémas de "+esc(c)+" ne sont pas encore relevés.","Cinemas for "+esc(c)+" are not listed yet.")}</div>`;
 const vd=s=>{const p=(s||"").split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:""};
 if(st.cp==="salles")return h+`<div class="meta"><h1>${LL("Les cinémas de ","Cinemas in ")+esc(c)}</h1></div>`+cine(c).replace(/^<h2 class="sec">[^<]*<\/h2>/,"");
 const q=st.q.toLowerCase(),F={};C.forEach(x=>(x[3]||[]).forEach(f=>{const k=f.replace(/\s*\((VO|VF|VOST|VOSTFR)\)\s*$/i,"").trim();(F[k]=F[k]||[]).push(x)}));
 const K=Object.keys(F).filter(k=>!q||k.toLowerCase().includes(q)).sort((a,b)=>F[b].length-F[a].length||a.localeCompare(b,"fr"));
 return h+`<div class="meta"><h1>${LL("Au cinéma à ","At the cinema in ")+esc(c)}</h1><span class="note">${LL("Films à l'affiche relevés le ","Films showing, listed on ")+esc(vd(C[0][4]))}. ${LL("Les horaires précis sont dans 🕐 Séances, ou sur le site de chaque cinéma.","Exact times are in 🕐 Showtimes, or on each cinema's site.")}</span></div>`+
 `<ul class="films2">${K.map(k=>{const fk2="film:"+filmKey(k);return `<li class="fp">${AFF[fk2]?`<img class="fth" data-aff="${esc(fk2)}" alt="${esc(LL("Affiche : ","Poster: ")+k)}" decoding="async">`:`<span class="fth" aria-hidden="true"></span>`}<div><b>${esc(k)}</b><span>${F[k].map(x=>`<a href="${esc(x[5])}" target="_blank" rel="noopener">${esc(x[1])}</a>`).join("")}</span></div></li>`}).join("")}</ul>`}
// Vignettes des affiches de films : un seul fichier (affiches/films.json), chargé à la première ouverture de l'onglet Cinéma.
function filmKey(s){return s.replace(/\s*\((VO|VF|VOST|VOSTFR|VF et VO)\)\s*$/i,"").trim().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"")}
function loadFilms(){if(window.__filmsPK||typeof FILMPACK==="undefined"||!FILMPACK)return;window.__filmsPK=1;fetch(FILMPACK).then(r=>r.json()).then(j=>{Object.assign(AFF,j);if(st.v==="cinema")render()}).catch(()=>{window.__filmsPK=2})}
// Trois entrées directes en haut d'« À la une » : planifier une soirée, un voyage, ou lire l'actu.
function intents(){const c=st.city,I=[["v","soiree","🌙",LL("Organiser ma soirée","Plan my evening"),LL("sortie, resto, retour","show, dinner, ride home")],["v","voyage","🧳",LL("Préparer un voyage","Plan a trip"),LL("planning jour par jour","day-by-day plan")],["dp","actus","📰",LL("Les dernières actus","Latest news"),LL("à ","in ")+c]];
 return `<div class="intents">${I.map(x=>`<button data-${x[0]}="${x[1]}"${x[0]==="dp"?' data-dpv="1"':""}><span aria-hidden="true">${x[2]}</span><b>${esc(x[3])}</b><small>${esc(x[4])}</small></button>`).join("")}</div>`}
