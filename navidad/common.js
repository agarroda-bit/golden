/* ===== GOLDEN OCLOCK · Navidad 2026 · común a las propuestas ===== */
const CFG={
  wa:'34632504906',
  catalogo:'https://wa.me/34632504906?text='+encodeURIComponent('Hola GOLDEN OCLOCK, vengo de la carta de Navidad 🎄 ¿Me enseñáis los relojes de esta Navidad?'),
  fechas:[
    {d:'2026-12-19',t:'Para Nochebuena',s:'Pide antes y lo tienes en casa antes del 24.'},
    {d:'2026-12-30',t:'Para Reyes',s:'Último día para que llegue antes del 6 de enero.'},
    {d:'2027-01-06',t:'Fin de tu regalo',s:'Hasta este día valen tus 20 € y los de tu amigo.'}
  ],
  data:new URL('d3/',document.currentScript.src).href,   /* datos cifrados, junto a common.js */
  demo:false,
  track:'https://script.google.com/macros/s/AKfycby0JEiemm1023h6gvZmUHsHSefvBtVuCymO7hiNZ6m4leAczzOg2nqAmtuidyF6vnV2/exec'
};
const Q=new URLSearchParams(location.search);
let CODE=Q.get('c')||Q.get('a')||'',MODE=Q.get('a')?'amigo':'cliente';
if(CFG.demo&&!CODE)CODE='tsvc4x';
const BASE='https://agarroda-bit.github.io/golden/navidad/';
const $=id=>document.getElementById(id);
function track(ev){if(!CFG.track)return;try{navigator.sendBeacon(CFG.track,JSON.stringify({c:CODE,ev,m:MODE,t:Date.now()}))}catch(e){}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-ev]');if(a)track(a.dataset.ev)});

async function loadUser(){
  if(CFG.demo)return DEMO_U;
  if(!/^[a-z0-9]{6}$/.test(CODE))return null;
  try{
    const e=new TextEncoder();
    const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',e.encode('gn|'+CODE)))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,20);
    const r=await fetch(CFG.data+h+'.json');if(!r.ok)return null;const j=await r.json();
    const km=await crypto.subtle.importKey('raw',e.encode(CODE),'PBKDF2',false,['deriveKey']);
    const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:e.encode('golden-navidad-2026'),iterations:100000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
    const b=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b(j.i)},k,b(j.d))));
  }catch(err){return null}
}
function daysSince(d){return d?Math.max(0,Math.floor((Date.now()-new Date(d))/864e5)):0}
const fmt=n=>String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');

const IC={
 wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2l-.4-.2z"/></svg>',
 gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M3 12h18M12 8v13M12 8S10.5 3 8 3.6 7.5 8 12 8zm0 0s1.5-5 4-4.4S16.5 8 12 8z"/></svg>',
 watch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="6"/><path d="M12 9v3l2 1.5M9 2h6l1 4M9 22h6l1-4M8 6 9 2M8 18l1 4"/></svg>'
};
function ctaHTML(u){
  const n=u&&u.n||'';
  if(MODE==='cliente'){
    const share=`${BASE}?a=${CODE}`;
    const txt=`Te regalo 20 € para un reloj en GOLDEN OCLOCK 🎁 Ábrelo aquí: ${share}`;
    return `<a class="bt p" data-ev="compartir" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${IC.gift}Regalar 20 € a un amigo</a>
      <a class="bt w" data-ev="whatsapp" href="https://wa.me/${CFG.wa}?text=${encodeURIComponent('Hola GOLDEN OCLOCK, vengo de mi felicitación de Navidad 🎄 Quiero usar mi regalo de 20 €')}" target="_blank" rel="noopener">${IC.wa}Usar mis 20 € por WhatsApp</a>
      <a class="bt o" data-ev="catalogo" href="${CFG.catalogo}" target="_blank" rel="noopener">${IC.watch}Ver los relojes de esta Navidad</a>`;
  }
  const msg=`Hola GOLDEN OCLOCK, vengo de parte de ${u&&u.full||n} 🎁 Quiero mi regalo de 20 €`;
  return `<a class="bt p" data-ev="whatsapp_amigo" href="https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${IC.gift}Quiero mi regalo de 20 €</a>
    <a class="bt o" data-ev="catalogo_amigo" href="${CFG.catalogo}" target="_blank" rel="noopener">${IC.watch}Ver los relojes de esta Navidad</a>`;
}
function valeHTML(u){
  const n=u&&u.n||'';const am=MODE==='amigo';
  const L=am?['Para ti','en tu primer reloj','de parte de '+(n||'tu amigo')]:['Para ti','en tu próximo reloj',u&&u.full||n];
  const R=am?['Para '+(n||'tu amigo'),'por recomendarte','cuando estrenes el tuyo']:['Para regalar','en su primer reloj','de parte de '+(n||'ti')];
  const side=(c,a)=>`<div class="${c}"><i class="frame"></i><i class="bt2"></i><div class="k">${a[0]}</div><div class="amt">20<sup>€</sup></div><div class="d">${a[1]}</div><div class="who">${a[2]}</div></div>`;
  return `<div class="vale">${side('l',L)}${side('r',R)}</div><div class="vale-ft"><span>Vale nº <b>${CODE.toUpperCase()||'—'}</b></span><span>Válido hasta el <b>6 de enero</b></span></div>`;
}
function fechasHTML(){
  const now=new Date();let nx=false;
  return CFG.fechas.map(f=>{const d=new Date(f.d+'T23:59:59+01:00');const past=d<now;let cls=past?'past':'',left='';
    if(!past&&!nx){nx=true;cls='next';const k=Math.ceil((d-now)/864e5);left=`<span class="left">${k<=1?'hoy':'quedan '+k+' días'}</span>`}
    const lab=d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Madrid'});
    return`<div class="ev ${cls}"><div class="dt">${lab}</div><b>${f.t}${left}</b><span>${f.s}</span></div>`}).join('');
}
const COMMON_CSS=`
.gold{background:linear-gradient(100deg,#a87b1c 0%,#f7dd9a 30%,#c9962e 50%,#fff1c4 65%,#b8860b 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sh 6s linear infinite}
@keyframes sh{to{background-position:-200% 0}}
.caps{font-family:Cin,serif;letter-spacing:.28em;font-size:12px;text-transform:uppercase;color:#d4a53a}
.vale{position:relative;margin:28px auto 8px;max-width:420px;display:grid;grid-template-columns:1fr 1fr;color:#2a2000;text-align:left;filter:drop-shadow(0 18px 40px rgba(0,0,0,.55))}
.vale>div{position:relative;padding:20px 16px 18px;background:#f3ead3;background-image:radial-gradient(rgba(120,90,20,.06) 1px,transparent 1px),linear-gradient(160deg,#f8f1de,#eadcb8);background-size:4px 4px,100% 100%}
.vale .l{border-radius:10px 0 0 10px}.vale .r{border-radius:0 10px 10px 0;border-left:2px dashed rgba(138,101,8,.45)}
.vale .l:after,.vale .r:before,.vale .bt2{content:"";position:absolute;width:18px;height:18px;border-radius:50%;background:var(--bk,#0a0907)}
.vale .l:after{top:-9px;right:-10px}.vale .r:before{top:-9px;left:-10px}.vale .l .bt2{bottom:-9px;right:-10px}.vale .r .bt2{bottom:-9px;left:-10px}
.vale .frame{position:absolute;inset:6px;border:1px solid rgba(138,101,8,.35);border-radius:6px;pointer-events:none}
.vale .k{font:600 10px system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#8a6508}
.vale .amt{font-family:Lora,Georgia,serif;font-size:56px;line-height:1;margin:6px 0 2px}.vale .amt sup{font-size:24px;vertical-align:22px;margin-left:2px}
.vale .d{font-size:14px;line-height:1.3;color:#4a3d1e;font-family:Lora,Georgia,serif}.vale .who{margin-top:10px;font:italic 14px Lora,Georgia,serif;color:#6b5a32;min-height:18px}
.vale-ft{max-width:420px;margin:0 auto;display:flex;justify-content:space-between;font:12px system-ui,sans-serif;color:#a99a7a;letter-spacing:.06em;padding:8px 4px 0}.vale-ft b{color:#f7dd9a;font-weight:600}
.cta{display:grid;gap:12px;margin-top:26px}
.bt{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;border-radius:14px;font:600 17px system-ui,-apple-system,sans-serif;text-decoration:none;padding:0 18px;transition:transform .15s}
.bt:active{transform:scale(.97)}.bt.p{background:linear-gradient(145deg,#f3d27c,#c9962e 60%,#a87b1c);color:#1a1205;box-shadow:0 10px 30px rgba(212,165,58,.28)}
.bt.w{background:#1f7a4d;color:#fff}.bt.o{border:1px solid #5a4a26;color:#f7dd9a;background:#100e0a}.bt svg{width:22px;height:22px;flex:none}
.tl{margin-top:24px;text-align:left;position:relative;padding-left:26px}
.tl:before{content:"";position:absolute;left:8px;top:10px;bottom:10px;width:1px;background:linear-gradient(#d4a53a,#3a3220)}
.ev{position:relative;padding:10px 0 16px}.ev:before{content:"";position:absolute;left:-23px;top:15px;width:11px;height:11px;border-radius:50%;background:#0a0907;border:2px solid #d4a53a}
.ev.past{opacity:.45}.ev.past:before{background:#3a3220;border-color:#3a3220}.ev.next:before{background:#f7dd9a;box-shadow:0 0 0 5px rgba(212,165,58,.2)}
.ev .dt{font:600 12px system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#d4a53a}
.ev b{display:block;font-family:Lora,Georgia,serif;font-size:20px;font-weight:500;margin-top:3px}.ev span{display:block;font-size:14px;color:#b9ab8c;margin-top:2px}
.ev .left{display:inline-block;margin-left:8px;font:600 11px system-ui,sans-serif;letter-spacing:.08em;color:#1a1205;background:#f7dd9a;border-radius:20px;padding:2px 8px;vertical-align:2px}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+COMMON_CSS+'</style>');

/* ===== partículas que forman el escudo ===== */
function particleLogo(canvas,src,opt={}){
  const cx=canvas.getContext('2d');let P=[],W,H,r=Math.min(devicePixelRatio||1,2),t0=null,phase='form',burstT=0,run=true;
  const img=new Image();img.src=src;
  function fit(){W=canvas.width=canvas.clientWidth*r;H=canvas.height=canvas.clientHeight*r}
  function build(){fit();const o=document.createElement('canvas');const lw=opt.w||190,lh=lw*img.height/img.width;o.width=lw;o.height=lh;const c=o.getContext('2d');c.drawImage(img,0,0,lw,lh);
    const d=c.getImageData(0,0,lw,lh).data;const s=(opt.size||Math.min(W*.5,H*.36))/lw;const ox=W/2-lw*s/2,oy=H*(opt.y||.36)-lh*s/2;P=[];
    const step=opt.step||2;
    for(let y=0;y<lh;y+=step)for(let x=0;x<lw;x+=step){if(d[(y*lw+x)*4+3]>140){const a=Math.random()*Math.PI*2,R=Math.max(W,H)*(.5+Math.random()*.6);
      P.push({tx:ox+x*s,ty:oy+y*s,x:W/2+Math.cos(a)*R,y:H/2+Math.sin(a)*R,d:Math.random()*.6,sz:(.9+Math.random()*1.2)*r,tw:Math.random()*6.28,vx:0,vy:0})}}
  }
  img.onload=()=>{build();requestAnimationFrame(frame)};
  addEventListener('resize',()=>{if(img.complete)build()});
  function frame(ts){if(!run)return;if(t0===null)t0=ts;const t=(ts-t0)/1000;cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';
    for(const p of P){let x,y,al;
      if(phase==='form'){const k=Math.min(1,Math.max(0,(t-p.d)/1.9));const e=1-Math.pow(1-k,4);x=p.x+(p.tx-p.x)*e;y=p.y+(p.ty-p.y)*e;al=.25+.75*k;
        if(k>=1){x+=Math.sin(t*1.3+p.tw)*.6*r;y+=Math.cos(t*1.1+p.tw)*.6*r;al=.65+.35*Math.sin(t*2.2+p.tw)}}
      else{const bt=(ts-burstT)/1000;p.vy+=.06*r;p.x2+=p.vx;p.y2+=p.vy;x=p.x2;y=p.y2;al=Math.max(0,1-bt/1.3)}
      p.cx=x;p.cy=y;
      cx.fillStyle=`rgba(${240+Math.sin(p.tw)*15|0},${200+Math.sin(p.tw*2)*30|0},${110+Math.cos(p.tw)*30|0},${al})`;cx.fillRect(x,y,p.sz,p.sz)}
    cx.globalCompositeOperation='source-over';
    if(phase==='burst'&&(ts-burstT)>1400){run=false;return}
    requestAnimationFrame(frame)}
  return{burst(){phase='burst';burstT=performance.now();for(const p of P){p.x2=p.cx;p.y2=p.cy;const a=Math.atan2(p.cy-H*.4,p.cx-W/2)+(Math.random()-.5);const v=(3+Math.random()*9)*r;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-3*r}}};
}

/* ===== mapa del viaje (SVG) ===== */
function mapSVG(u){
  const [x0,y0,w,h]=MAP.vb;const O=MAP.o;
  const cr=MAP.can;
  const dests=MAP.dest.map(d=>`<circle cx="${d[0]}" cy="${d[1]}" r="${3+Math.sqrt(d[2])}" class="dd"/>`).join('');
  return `<svg class="map" viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="xMidYMid meet">
   <defs><radialGradient id="pg"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".4" stop-color="#d4a53a" stop-opacity=".6"/><stop offset="1" stop-color="#d4a53a" stop-opacity="0"/></radialGradient>
   <linearGradient id="ag" x1="0" x2="1"><stop offset="0" stop-color="#f7dd9a"/><stop offset="1" stop-color="#d4a53a"/></linearGradient>
   <filter id="gl"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
   <path d="${MAP.d}" class="land"/>
   <g class="dests">${dests}</g>
   <g class="arcs"></g>
   <path class="arc" id="arc" d=""/>
   <circle class="halo" id="haloO" cx="${O[0]}" cy="${O[1]}" r="40" fill="url(#pg)"/>
   <circle class="pin" cx="${O[0]}" cy="${O[1]}" r="8"/>
   <g id="dst" class="dst"><circle class="ring" r="10"/><circle class="halo" r="46" fill="url(#pg)"/><circle class="pin" r="9"/></g>
   <g id="pkg" class="pkg" filter="url(#gl)"><rect x="-14" y="-12" width="28" height="24" rx="3"/><path d="M-14 -3h28M0 -12v24" /></g>
   <text id="lblO" class="lbl" text-anchor="end" x="${O[0]+10}" y="${O[1]-26}">Barcelona</text>
   <text id="lblD" class="lbl big" x="0" y="0"></text>
  </svg>`;
}
const MAP_CSS=`
.map{width:100%;height:auto;display:block;overflow:visible}
.map .land{fill:rgba(212,165,58,.05);stroke:rgba(212,165,58,.42);stroke-width:1.2;stroke-linejoin:round}
.map .inset{fill:none;stroke:rgba(212,165,58,.18);stroke-dasharray:4 6}
.map .dd{fill:rgba(247,221,154,.16)}
.map .arc{fill:none;stroke:url(#ag);stroke-width:4;stroke-linecap:round;filter:url(#gl)}
.map .arcs path{fill:none;stroke:rgba(247,221,154,.35);stroke-width:1.6}
.map .pin{fill:#f7dd9a}.map .ring{fill:none;stroke:#f7dd9a;stroke-width:2;transform-box:fill-box;transform-origin:center;animation:rg 1.8s ease-out infinite}
@keyframes rg{from{transform:scale(1);opacity:1}to{transform:scale(4.5);opacity:0}}
.map .pkg rect{fill:#f3d27c;stroke:#8a6508;stroke-width:2}.map .pkg path{stroke:#8a6508;stroke-width:2;fill:none}
.map .lbl{fill:#cdbf9f;font:500 34px system-ui,sans-serif;letter-spacing:2px}.map .lbl.big{fill:#f7dd9a;font:600 50px Lora,Georgia,serif}
.map .dst,.map .pkg{opacity:0;transition:opacity .5s}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+MAP_CSS+'</style>');
/* anima el viaje; devuelve promesa al llegar */
function playRoute(svg,u,dur=2600,onStep){
  const O=MAP.o;const arc=svg.querySelector('#arc'),pkg=svg.querySelector('#pkg'),dst=svg.querySelector('#dst'),lbl=svg.querySelector('#lblD');
  if(!u||!u.xy){ /* modo amigo: muchos destinos */
    const g=svg.querySelector('.arcs');g.innerHTML='';
    MAP.dest.forEach((d,i)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');const mx=(O[0]+d[0])/2,my=(O[1]+d[1])/2-Math.hypot(d[0]-O[0],d[1]-O[1])*.35;
      p.setAttribute('d',`M${O[0]},${O[1]} Q${mx},${my} ${d[0]},${d[1]}`);g.appendChild(p);const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;
      p.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:1400,delay:i*60,fill:'forwards',easing:'cubic-bezier(.3,.7,.2,1)'})});
    return new Promise(r=>setTimeout(r,1400+MAP.dest.length*60));
  }
  const D=u.xy;const dist=Math.hypot(D[0]-O[0],D[1]-O[1]);const mx=(O[0]+D[0])/2,my=(O[1]+D[1])/2-Math.max(60,dist*.38);
  arc.setAttribute('d',`M${O[0]},${O[1]} Q${mx},${my} ${D[0]},${D[1]}`);
  const L=arc.getTotalLength();arc.style.strokeDasharray=L;arc.style.strokeDashoffset=L;
  dst.setAttribute('transform',`translate(${D[0]},${D[1]})`);
  const right=D[0]<700;lbl.textContent=u.ciu||'';lbl.setAttribute('x',D[0]+(right?22:-22));lbl.setAttribute('y',D[1]+(D[1]>700?-24:56));lbl.setAttribute('text-anchor',right?'start':'end');lbl.style.opacity=0;
  pkg.style.opacity=1;
  return new Promise(res=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/dur);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    arc.style.strokeDashoffset=L*(1-e);const p=arc.getPointAtLength(L*e);const p2=arc.getPointAtLength(Math.min(L,L*e+2));const ang=Math.atan2(p2.y-p.y,p2.x-p.x)*57.3;
    pkg.setAttribute('transform',`translate(${p.x},${p.y}) rotate(${ang*.15}) scale(${1+Math.sin(k*Math.PI)*.35})`);onStep&&onStep(e);
    if(k<1)requestAnimationFrame(f);else{pkg.style.opacity=0;dst.style.opacity=1;lbl.style.transition='opacity .6s';lbl.style.opacity=1;res()}})(t0)});
}
