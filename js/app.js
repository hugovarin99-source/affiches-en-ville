// Navigation, affichage des vues (chaque vue est isolée : une erreur n'arrête pas le reste), clics.
const safe=f=>{try{return f()}catch(err){console.error(err);return ""}};
function render(){document.querySelectorAll("[data-v]").forEach(b=>{b.setAttribute("aria-selected",b.dataset.v===st.v||(b.dataset.v==="agenda"&&st.v==="weekend")||(b.dataset.v==="decouvrir"&&["avoir","sorties"].includes(st.v))||(b.dataset.v==="programme"&&["journee","soiree","voyage","carte"].includes(st.v)));{const fn=document.getElementById("favn");if(fn){const k=newOnes().length;fn.hidden=!k;fn.textContent=k}}if(!b.dataset.l)return;const ic=b.querySelector("b");b.textContent=T(b.dataset.l);if(ic)b.prepend(ic)});
 document.documentElement.lang=lang;document.getElementById("lg").textContent=lang==="en"?"FR":"EN";document.getElementById("q").placeholder=T("Rechercher un événement, un musée, un lieu…");
 const m=document.getElementById("main"),nw=newOnes();{const n=EV.filter(e=>e.city===st.city).length;document.getElementById("foot-n").textContent=(lang==="en"?`${n} events listed for ${st.city} · updated every morning (last: ${MAJ})`:`${n} événements relevés pour ${st.city} · mis à jour chaque matin (dernière : ${MAJ})`)}
 const banner=nw.length&&!(st.v==="favoris"&&st.fp==="suivis")?`<button class="alertbar" data-fp="suivis">🔔 ${nw.length} ${lang==="en"?"new event(s) match your alerts":"nouveauté(s) pour vos alertes"} →</button>`:"";
 try{
 if(st.v==="weekend"){st.v="agenda";st.ap="weekend"}
 if(st.v==="recherche"&&!st.q.trim())st.v=st.back||"agenda";
 if(st.v==="recherche"){m.innerHTML=searchPage()}
 else if(st.v==="agenda"){if(!AP().some(p=>p[0]===st.ap))st.ap="une";
  if(st.ap==="weekend"){m.innerHTML=agendaNav()+banner+weekend();["wk-a","wk-b"].forEach((id,i)=>document.getElementById(id).addEventListener("change",ev=>{const d=pd(ev.target.value);if(!d)return;wk[i]=d;if(wk[1]<wk[0])wk[1-i]=new Date(d);render()}))}
  else m.innerHTML=agendaNav()+banner+({une:agendaUne,saison:saisonPage,tout:agendaTout,types:agendaTypes}[st.ap])()}
 else if(st.v==="favoris"){m.innerHTML=favorisPage();const f=document.getElementById("al");if(f)f.addEventListener("submit",ev=>{ev.preventDefault();alerts.push({city:document.getElementById("al-c").value,cat:document.getElementById("al-t").value,q:document.getElementById("al-q").value.trim()});save();markSeen();render()});if(st.fp==="suivis")markSeen()}
 else if(st.v==="avoir"){m.innerHTML=banner+avoir()}
 else if(st.v==="sorties"){m.innerHTML=banner+sorties()}
 else if(st.v==="cinema"){m.innerHTML=cinemaPage()}
 else if(st.v==="carte"){st.pg="carte";m.innerHTML=safe(cartePage)||`<div class="empty">${lang==="en"?"This section has a problem right now.":"Cette partie rencontre un souci pour le moment."}</div>`;safe(carteInit)}
 else if(st.v==="reco"){m.innerHTML=recoPage()}
 else if(st.v==="restos"){m.innerHTML=subnav([["","🍴",LL("Tout","All")],["restaurant","🍽️",LL("Restaurants","Restaurants")],["bar","🍸",LL("Bars","Bars")]],"rk",rk)+banner+restos().replace(/<div class="chips">.*?<\/div>/s,"")}
 else if(st.v==="journee"){st.pg="journee";m.innerHTML=progNav()+banner+(safe(()=>journee(st.city))||`<div class="empty">${lang==="en"?"This section has a problem right now.":"Cette partie rencontre un souci pour le moment."}</div>`);safe(pcWire)}
 else if(st.v==="voyage"){st.pg="voyage";m.innerHTML=progNav()+banner+(safe(voyage)||`<div class="empty">${lang==="en"?"This section has a problem right now.":"Cette partie rencontre un souci pour le moment."}</div>`)}
 else if(st.v==="soir"||st.v==="soiree"){st.v="soiree";st.pg="soiree";m.innerHTML=progNav()+banner+soiree().replace('<div class="meta">','<div class="meta sub">');const di=document.getElementById("so-date");if(di)di.addEventListener("change",ev=>{const d=pd(ev.target.value);if(d&&d>=today){so={d,ev:null,r:null,b:null,mood:so.mood};render()}})}
 else if(st.v==="decouvrir"){const P=[["actus","📰",lang==="en"?"Local news":"Actus"],["avoir","🏛️",lang==="en"?"Must-see":"À voir"],["sorties","🎭",lang==="en"?"Venues":"Salles"],["marches","🧺",lang==="en"?"Markets":"Marchés"],["bons","💡",lang==="en"?"Good deals":"Bons plans"]];if(!P.some(p=>p[0]===st.dp))st.dp=ACTUS.some(a=>a.ville===st.city)?"actus":"avoir";
  const body={actus:()=>actus(st.city),avoir:()=>avoir().replace('<div class="meta">','<div class="meta sub">'),sorties:()=>sorties().replace('<div class="meta">','<div class="meta sub">'),marches:()=>marches(st.city),bons:()=>bons(st.city)}[st.dp];
  m.innerHTML=subnav(P,"dp",st.dp)+banner+(safe(body)||`<div class="empty">${lang==="en"?"Nothing here yet for "+esc(st.city)+".":"Rien pour l'instant à "+esc(st.city)+"."}</div>`)}
 else if(st.v==="sources"){const c=CITIES.find(x=>x[0]===st.city);
  m.innerHTML=`<div class="meta"><h1>Sources : ${esc(c[0])}</h1></div><div class="src">${[["Office de tourisme",c[1],"Fêtes, visites, salons"],["Agenda de la ville",c[2],"Événements municipaux"],[c[3],c[4],"Presse régionale, rubrique sorties"]].map(s=>`<div class="s"><h3>${esc(s[0])}</h3><p>${esc(s[2])}</p><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[1].replace("https://",""))}</a></div>`).join("")}</div><h2 class="sec">Plateformes nationales</h2><div class="src">${NAT.map(s=>`<div class="s"><h3>${esc(s[0])}</h3><p>${esc(s[2])}</p><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[1].replace("https://",""))}</a></div>`).join("")}</div><h2 class="sec">Où réserver</h2><div class="src">${RES.map(s=>`<div class="s"><h3>${esc(s[0])}</h3><p>${esc(s[2])}</p><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[1].replace("https://",""))}</a></div>`).join("")}</div>`}
 else if(st.v==="interets"){m.innerHTML=safe(interetsPage)||""}
 else if(st.v==="compte"){m.innerHTML=safe(comptePage)||`<div class="empty">${lang==="en"?"This section has a problem right now.":"Cette partie rencontre un souci pour le moment."}</div>`}
 else if(st.v==="legal"){m.innerHTML=safe(legalPage)||`<div class="empty">${lang==="en"?"This section has a problem right now.":"Cette partie rencontre un souci pour le moment."}</div>`}
 else{st.v="proposer";m.innerHTML=safe(scanPage)||`<div class="empty">${lang==="en"?"This section has a problem right now.":"Cette partie rencontre un souci pour le moment."}</div>`}
 }catch(err){console.error(err);m.innerHTML=`<div class="empty">${lang==="en"?"This section has a problem right now. The rest of the app still works: try another tab.":"Cette partie rencontre un souci pour le moment. Le reste de l'app fonctionne : essayez un autre onglet."}</div>`}}
const sel=document.getElementById("city");sel.innerHTML=CITIES.map(c=>`<option>${esc(c[0])}</option>`).join("");sel.value=st.city;
sel.addEventListener("change",()=>{st.city=sel.value;save();if(st.v==="favoris")st.v="agenda";render()});
document.getElementById("q").addEventListener("input",e=>{st.q=e.target.value;if(st.q.trim()){if(st.v!=="recherche"){st.back=st.v;st.v="recherche"}}else if(st.v==="recherche")st.v=st.back||"agenda";render()});
document.getElementById("q").addEventListener("keydown",e=>{if(e.key==="Enter")e.target.blur()});
document.getElementById("lg").addEventListener("click",()=>{lang=lang==="en"?"fr":"en";save();render()});
function locate(){if(!navigator.geolocation){st.near=false;render();return}navigator.geolocation.getCurrentPosition(p=>{pos=[p.coords.latitude,p.coords.longitude];render()},()=>{pos=null;render()},{timeout:10000,maximumAge:300000})}
document.addEventListener("click",ev=>{const t=ev.target.closest("button");const sh=document.getElementById("sheet");
 if(ev.target===sh||(t&&t.hasAttribute("data-close"))){sh.classList.remove("on");return}
 if(!t||t.id==="lg")return;const d=t.dataset;
 if(t.closest(".menu"))sh.classList.remove("on");
 const clearQ=()=>{if(d.keepq)return;if(st.q){st.q="";document.getElementById("q").value=""}document.querySelector(".top").classList.remove("s-on")};
 if(d.menu){openMenu();return}
 if(d.msearch){openSearch();return}
 if(d.lang){lang=lang==="en"?"fr":"en";save();render();return}
 if(d.reintro){try{localStorage.removeItem("aev-intro")}catch(e){}clearQ();st.v="agenda";st.ap="une";render();window.scrollTo(0,0);return}
 if(d.ap){clearQ();st.v="agenda";st.ap=d.ap;if(d.sz)st.sz=d.sz;render();window.scrollTo(0,0);return}
 if(d.sz){st.sz=d.sz;render();return}
 if(d.cp){clearQ();st.v="cinema";st.cp=d.cp;render();window.scrollTo(0,0);return}
 if(d.fp){clearQ();st.v="favoris";st.fp=d.fp;render();window.scrollTo(0,0);return}
 if(d.tcat){st.v="agenda";st.ap="tout";st.when="all";st.free=false;st.fam=false;st.near=false;st.cat=d.tcat;render();window.scrollTo(0,0);return}
 if(d.jump){const el=document.getElementById(d.jump);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});return}
 let mp_=0;try{mp_=typeof mapClick==="function"&&mapClick(d)}catch(err){console.error(err)}if(mp_)return;
 let so_=0;try{so_=typeof soClick==="function"&&soClick(d,t)}catch(err){console.error(err)}if(so_){render();return}
 let vy_=0;try{vy_=typeof vyClick==="function"&&vyClick(d)}catch(err){console.error(err)}if(vy_){render();return}
 let pc_=0;try{pc_=typeof pcClick==="function"&&pcClick(d)}catch(err){console.error(err)}if(pc_){render();return}
 if(d.dp){if(d.dpv){clearQ();st.v="decouvrir"}st.dp=d.dp;save();render();window.scrollTo(0,0)}
 else if(d.free){st.free=true;st.when="all";st.cat=null;st.v="agenda";render();window.scrollTo(0,0)}
 else if(d.v){clearQ();st.v=d.v==="programme"?(st.pg||"journee"):d.v;if(d.cat!=null){st.cat=d.cat||null;st.when="all";if(st.v==="agenda")st.ap="tout"}render();window.scrollTo(0,0)}
 else if(d.rk!=null){rk=d.rk;render()}
 else if(d.clear){st.when="all";st.cat=null;st.free=false;st.fam=false;st.near=false;st.q="";document.getElementById("q").value="";render()}
 else if(d.follow){const i=isFollow(d.fc,d.follow);if(i>=0){alerts.splice(i,1);toast(T("Vous ne suivez plus")+" "+(d.fn||d.follow))}else{alerts.push({city:d.fc,cat:"",q:d.follow,label:d.fn||d.follow,follow:true});toast(T("Vous suivez")+" "+(d.fn||d.follow)+". "+T("Retrouvez vos suivis dans Mes favoris."))}save();markSeen();
  const sh=document.getElementById("sheet");if(sh.classList.contains("on")&&d.eid)openSheet(d.eid);else if(sh.classList.contains("on")){const cur=sh.querySelector("[data-fav]");if(cur)openSheet(cur.dataset.fav)}render()}
 else if(d.intro){try{localStorage.setItem("aev-intro","1")}catch(e){}render()}
 else if(d.venue){if(d.vc){st.city=d.vc;document.getElementById("city").value=d.vc}st.v="agenda";st.ap="tout";st.when="all";st.cat=null;st.q=d.venue;document.getElementById("q").value=d.venue;render();window.scrollTo(0,0)}
 else if(d.story){storyOpen()}
 else if(d.sc){st.when="all";st.cat=null;st.free=false;st.fam=false;st.near=false;if(d.sc==="tonight")st.when="today";else if(d.sc==="we")st.when="we";else{st[d.sc]=true;if(d.sc==="near"&&!pos)locate()}st.v="agenda";st.ap="tout";render();window.scrollTo(0,0)}
 else if(d.when){st.when=d.when;render()}
 else if(d.tog){st[d.tog]=!st[d.tog];if(d.tog==="near"&&st.near&&!pos)locate();render()}
 else if(d.cat!==undefined){st.cat=d.cat||null;render()}
 else if(d.fav){const i=favs.indexOf(d.fav);i<0?favs.push(d.fav):favs.splice(i,1);save();render();if(sh.classList.contains("on"))openSheet(d.fav)}
 else if(d.delal!==undefined){alerts.splice(+d.delal,1);save();render()}
 else if(d.open)openSheet(d.open);
 else if(d.share){const e=EV.find(x=>x.id===d.share);const k=appLink("ev="+e.id),txt=`${e.title} – ${when(e,1)}, ${e.place?e.place+", ":""}${e.city}`+(k?"\n"+RL("Dans Affiches en ville : ","In Affiches en ville: ")+k:"");
  if(navigator.share){navigator.share({title:e.title,text:txt,url:e.url}).catch(()=>{})}
  else{try{navigator.clipboard.writeText(txt+" – "+e.url).then(()=>{t.textContent=T("Lien copié")},()=>{})}catch(x){}}}});
document.addEventListener("change",ev=>{const v=ev.target.dataset&&ev.target.dataset.vu;if(!v)return;const i=vus.indexOf(v);i<0?vus.push(v):vus.splice(i,1);save();render()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.getElementById("sheet").classList.remove("on")});
render();
