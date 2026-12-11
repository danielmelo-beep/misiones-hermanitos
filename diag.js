/* ============================================================
   DIAGNÓSTICO · v26 — para saber qué falla en los celulares de los niños
   Si algo se rompe (un error de JavaScript, la app se congela o un toque no llega
   a ningún botón), manda un aviso corto a Supabase como una consulta GET con el
   detalle en la URL (?diag=...). Supabase la rechaza (no existe esa columna), pero
   queda en los registros del proyecto y así Daniel/Claude pueden ver qué pasó.
   No manda nombres, fotos ni textos de los niños: solo errores y qué se tocó.
   Se carga antes que los demás módulos; usa SUPABASE_URL y SUPABASE_ANON_KEY de index.html.
   ============================================================ */
const DIAG = { migas: [], enviados: 0, MAX: 25, sesion: Math.random().toString(36).slice(2, 8), v: 'v27', base: new Set(Object.keys(window)) };

function diagMiga(txt){
  DIAG.migas.push(Math.round(performance.now() / 100) / 10 + 's ' + String(txt).slice(0, 80));
  if (DIAG.migas.length > 12) DIAG.migas.shift();
  if (DIAG.w) try { DIAG.w.postMessage({ t: 'migas', m: DIAG.migas.slice(-8) }); } catch(e){}
}
function diagDesc(el){
  if (!el || !el.tagName) return String(el);
  let s = el.tagName.toLowerCase();
  if (el.id) s += '#' + el.id;
  if (typeof el.className === 'string' && el.className.trim()) s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
  for (const k of ['m', 'ir', 'id', 'av', 'k']) if (el.dataset && el.dataset[k]) { s += `[${k}=${String(el.dataset[k]).slice(0, 12)}]`; break; }
  return s;
}
function diagUrl(tipo, datos){
  const nino = (typeof state === 'object' && state.nino) ? state.nino.nombre[0] : '-';
  const vista = [...document.querySelectorAll('.app > section[id^="v-"]')].find(s => !s.classList.contains('hidden'));
  const d = Object.assign({ v: DIAG.v, s: DIAG.sesion, n: nino, vis: vista ? vista.id : '', app: (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ? 1 : 0 }, datos);
  const q = encodeURIComponent(tipo + '|' + JSON.stringify(d)).slice(0, 1800);
  return `${SUPABASE_URL}/rest/v1/ninos?select=id&limit=0&diag=${q}`;
}
function diagEnviar(tipo, datos){
  if (DIAG.enviados >= DIAG.MAX || typeof SUPABASE_URL === 'undefined') return;
  DIAG.enviados++;
  try { fetch(diagUrl(tipo, Object.assign({ migas: DIAG.migas.slice(-8) }, datos)), { headers: { apikey: SUPABASE_ANON_KEY }, keepalive: true, cache: 'no-store' }).catch(() => {}); } catch(e){}
}

window.addEventListener('error', (e) => {
  if (e.target && e.target !== window && e.target.tagName) { diagMiga('no cargó ' + diagDesc(e.target) + ' ' + (e.target.src || e.target.href || '').slice(-40)); return; }
  diagEnviar('error', { msg: String(e.message).slice(0, 200), at: (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno, st: String(e.error && e.error.stack || '').slice(0, 400) });
}, true);
window.addEventListener('unhandledrejection', (e) => {
  const r = e.reason || {};
  diagEnviar('promesa', { msg: String(r.message || r).slice(0, 200), st: String(r.stack || '').slice(0, 400) });
});

/* Cada toque: qué elemento quedó encima del dedo. Si el toque no termina en un "click"
   en 1,5 s, o cae en algo que no es un botón dentro de la app, se reporta. */
let diagToques = 0;
document.addEventListener('pointerdown', (e) => {
  let arriba = e.target;
  try { if (isFinite(e.clientX) && isFinite(e.clientY)) arriba = document.elementFromPoint(e.clientX, e.clientY) || e.target; } catch(err){}
  diagMiga('toque ' + diagDesc(arriba));
  const yo = ++diagToques, t0 = performance.now();
  DIAG.esperaClick = { yo, el: diagDesc(arriba), t0 };
  setTimeout(() => {
    if (DIAG.esperaClick && DIAG.esperaClick.yo === yo && diagToques <= 30)
      diagEnviar('sin-click', { el: DIAG.esperaClick.el, tipo: e.pointerType, x: Math.round(e.clientX), y: Math.round(e.clientY), w: innerWidth, h: innerHeight });
  }, 1500);
}, { capture: true, passive: true });
document.addEventListener('click', (e) => {
  if (DIAG.esperaClick) { diagMiga('click ' + diagDesc(e.target) + ' ' + Math.round(performance.now() - DIAG.esperaClick.t0) + 'ms'); DIAG.esperaClick = null; }
}, true);
document.addEventListener('pointercancel', () => { DIAG.esperaClick = null; }, true);   // fue un scroll, no un toque

/* Vigía: un Worker aparte pregunta cada segundo si la página sigue viva. Si la página
   no contesta en 6 s (se congeló), el propio Worker manda el aviso con las últimas migas. */
(function(){
  try {
    const src = `let ult=Date.now(),migas=[],url='',key='',avisado=0,vis=1,traza=[];
      onmessage=(e)=>{const d=e.data; if(d.t==='pong') ult=Date.now(); if(d.t==='migas') migas=d.m; if(d.t==='cfg'){url=d.url;key=d.key;} if(d.t==='vis'){vis=d.v; ult=Date.now();} if(d.t==='f'){traza.push(d.f); if(traza.length>40) traza.shift();}};
      setInterval(()=>{ postMessage('ping'); const q=Date.now()-ult;
        if(vis && q>6000 && avisado<3 && url){ avisado++; fetch(url+encodeURIComponent('congelada|'+JSON.stringify({seg:Math.round(q/1000),migas,traza:traza.slice(-30)})).slice(0,1800),{headers:{apikey:key},cache:'no-store'}).catch(()=>{}); ult=Date.now(); }
      },1000);`;
    const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    DIAG.w = w;
    w.onmessage = () => w.postMessage({ t: 'pong' });
    const cfg = () => { if (typeof SUPABASE_URL !== 'undefined') w.postMessage({ t: 'cfg', url: `${SUPABASE_URL}/rest/v1/ninos?select=id&limit=0&diag=`, key: SUPABASE_ANON_KEY }); else setTimeout(cfg, 500); };
    cfg();
    document.addEventListener('visibilitychange', () => w.postMessage({ t: 'vis', v: document.visibilityState === 'visible' ? 1 : 0 }));
  } catch(e){}
})();

/* Al arrancar: un resumen del equipo, para comparar celular contra PC */
window.addEventListener('load', () => setTimeout(() => {
  let ls = 0, lsn = 0; try { lsn = localStorage.length; for (let i = 0; i < lsn; i++){ const k = localStorage.key(i); ls += k.length + (localStorage.getItem(k) || '').length; } } catch(e){}
  diagEnviar('inicio', { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, hora: new Date().toString().slice(0, 24), pant: innerWidth + 'x' + innerHeight + '@' + devicePixelRatio, ls: lsn + '/' + Math.round(ls / 1024) + 'KB', sw: navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0, sbjs: (window.supabase && 1) || 0 });
}, 4000));

/* Rastro de funciones: durante 40 s después de cargar, cada vez que se entra a una función
   global de la app (distinta a la anterior) se le avisa al vigía. Si la página se congela,
   el aviso "congelada" trae las últimas funciones que corrieron: ahí está el culpable. */
window.addEventListener('load', () => {
  if (!DIAG.w) return;
  const w = DIAG.w, salta = new Set(['esc', '$', 'hoy', 'lsGet', 'lsSet', 'diagMiga', 'diagDesc', 'diagUrl', 'diagEnviar', 'fechaLocal', 'sonido', 'vibrar']);
  let ult = '', activo = true, n = 0;
  setTimeout(() => { activo = false; }, 40000);
  for (const k of Object.keys(window)){
    if (DIAG.base.has(k) || salta.has(k)) continue;
    const f = window[k];
    if (typeof f !== 'function' || f.prototype && Object.getOwnPropertyNames(f.prototype).length > 1) continue;
    try {
      const envuelta = function(...a){ if (activo && k !== ult){ ult = k; if (++n < 200000) try { w.postMessage({ t: 'f', f: k }); } catch(e){} } return f.apply(this, a); };
      window[k] = envuelta;
    } catch(e){}
  }
});
