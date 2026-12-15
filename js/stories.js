// Stories : les affiches en plein écran, une par une. Glisser ou toucher à droite/gauche, ♡, Détails, Partager.
const STY={L:[],i:0,t:null,pause:false,dur:6000};
function storyList(){const L=list(false).filter(e=>!e.fl.includes("a"));return L.filter(e=>e.img).concat(L.filter(e=>!e.img))}
function storyOpen(){STY.L=storyList();if(!STY.L.length){window.toast&&toast(lang==="en"?"No event for these filters.":"Aucun événement pour ces filtres.");return}
 STY.i=0;STY.pause=false;let s=document.getElementById("story");
 if(!s){s=document.createElement("div");s.id="story";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");document.body.appendChild(s);storyWire(s)}
 s.setAttribute("aria-label",lang==="en"?"Posters, one by one":"Les affiches, une par une");
 document.body.classList.add("noscroll");s.classList.add("on");storyShow();s.querySelector(".sx").focus()}
function storyClose(){const s=document.getElementById("story");if(!s)return;clearTimeout(STY.t);s.classList.remove("on");document.body.classList.remove("noscroll")}
function storyGo(n){if(n<STY.i)STY.dir=-1;else if(n>STY.i)STY.dir=1;if(n<0)n=0;if(n>=STY.L.length){storyClose();return}STY.i=n;storyShow()}
function storyTimer(){clearTimeout(STY.t);const s=document.getElementById("story");const bar=s&&s.querySelector(".sp i");if(bar){bar.style.transition="none";bar.style.width="0"}
 if(STY.pause||document.getElementById("sheet").classList.contains("on"))return;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(bar){bar.style.transition=`width ${STY.dur}ms linear`;bar.style.width="100%"}}));
 STY.t=setTimeout(()=>storyGo(STY.i+1),STY.dur)}
function storyShow(){const s=document.getElementById("story"),e=STY.L[STY.i];if(!s||!e)return;const f=favs.includes(e.id),src=e.img&&AFF[e.img];
 s.innerHTML=`<div class="sbg"${src?` style="background-image:url('${src}')"`:""}></div>
 <div class="stop"><div class="sp"><i></i></div><span class="sn">${STY.i+1} / ${STY.L.length}</span>
 <button class="spz" aria-label="${STY.pause?(lang==="en"?"Play":"Lecture"):(lang==="en"?"Pause":"Pause")}">${STY.pause?"▶":"❚❚"}</button><button class="sx" aria-label="${lang==="en"?"Close":"Fermer"}">✕</button></div>
 <div class="spost ${STY.dir<0?"down":"up"}">${poster(e,1)}</div>
 <button class="snav sprev" aria-label="${lang==="en"?"Previous poster":"Affiche précédente"}"></button><button class="snav snext" aria-label="${lang==="en"?"Next poster":"Affiche suivante"}"></button>
 <div class="sinfo" aria-live="polite">${STY.i===0?`<p class="shint">${lang==="en"?"Swipe up for the next poster":"Glissez vers le haut pour l'affiche suivante"} ↑</p>`:""}${badges(e)}<h2>${esc(e.title)}</h2><p>${esc(when(e))} · ${esc(e.place)}</p>
 <div class="sbtn"><button class="sfav" aria-pressed="${f}" aria-label="${esc(T(f?"Dans mes favoris":"Ajouter aux favoris"))}">${f?"♥":"♡"}</button><button class="sdet">${lang==="en"?"Details & booking":"Détails et réservation"}</button><button class="sshare" aria-label="${lang==="en"?"Share":"Partager"}">↗</button></div></div>`;
 const nx=STY.L[STY.i+1];if(nx&&nx.img&&!AFF[nx.img])loadPack(nx.city);
 storyTimer()}
window.__storyRefresh=()=>{const s=document.getElementById("story");if(s&&s.classList.contains("on")){const e=STY.L[STY.i];if(e&&e.img&&AFF[e.img]&&!s.querySelector(".spost img"))storyShow()}};
function storyWire(s){let x0=null,y0=null,t0=0;
 s.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;ev.stopPropagation();const e=STY.L[STY.i];
  if(b.classList.contains("sx"))storyClose();
  else if(b.classList.contains("snext"))storyGo(STY.i+1);
  else if(b.classList.contains("sprev"))storyGo(STY.i-1);
  else if(b.classList.contains("spz")){STY.pause=!STY.pause;storyShow()}
  else if(b.classList.contains("sfav")){const k=favs.indexOf(e.id);k<0?favs.push(e.id):favs.splice(k,1);save();storyShow()}
  else if(b.classList.contains("sdet")){clearTimeout(STY.t);openSheet(e.id)}
  else if(b.classList.contains("sshare")){const u=e.url,t=e.title;if(navigator.share)navigator.share({title:t,text:t+" — "+when(e),url:u}).catch(()=>{});else if(navigator.clipboard){navigator.clipboard.writeText(t+" — "+u).then(()=>window.toast&&toast(lang==="en"?"Link copied":"Lien copié"),()=>{})}}});
 let wl=0;s.addEventListener("wheel",ev=>{ev.preventDefault();const t=Date.now();if(t-wl<600||Math.abs(ev.deltaY)<20)return;wl=t;storyGo(STY.i+(ev.deltaY>0?1:-1))},{passive:false});
 s.addEventListener("touchstart",ev=>{const p=ev.touches[0];x0=p.clientX;y0=p.clientY;t0=Date.now();clearTimeout(STY.t)},{passive:true});
 s.addEventListener("touchend",ev=>{if(x0==null)return;const p=ev.changedTouches[0],dx=p.clientX-x0,dy=p.clientY-y0;x0=null;
  if(Math.abs(dy)>50&&Math.abs(dy)>Math.abs(dx)){ev.preventDefault();STY.dir=dy<0?1:-1;storyGo(STY.i+STY.dir)}
  else if(Math.abs(dx)>50){ev.preventDefault();STY.dir=dx<0?1:-1;storyGo(STY.i+STY.dir)}
  else if(Date.now()-t0>450)storyTimer()});
 new MutationObserver(()=>{if(s.classList.contains("on")&&!document.getElementById("sheet").classList.contains("on"))storyTimer()}).observe(document.getElementById("sheet"),{attributes:true,attributeFilter:["class"]})}
window.addEventListener("keydown",ev=>{const s=document.getElementById("story");if(!s||!s.classList.contains("on")||document.getElementById("sheet").classList.contains("on"))return;
 if(ev.key==="ArrowRight"){storyGo(STY.i+1)}else if(ev.key==="ArrowLeft"){storyGo(STY.i-1)}else if(ev.key==="Escape"){storyClose()}else if(ev.key===" "&&ev.target.tagName!=="BUTTON"){ev.preventDefault();STY.pause=!STY.pause;storyShow()}},true);
