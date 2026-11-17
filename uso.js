/* ============================================================
   USO · v22 — cuánto usa la app cada niño
   Cuenta el tiempo que la app está abierta, visible y con actividad (si pasan 2 minutos
   sin tocar la pantalla, deja de contar), separado por sección. Lo manda al servidor
   cada 2 minutos con la función sumar_uso; no cuenta nada en el panel de Daniel.
   Depende de index.html: state, sb, $, esc.
   ============================================================ */

const USO = { acc: new Map(), toque: Date.now(), PASO: 15, QUIETO: 120000 };
const USO_SEC = { 'v-play': 'misiones', 'v-mates': 'mates', 'v-estudio': 'estudio', 'v-academia': 'academia', 'v-lab': 'laboratorio', 'v-ingles': 'ingles',
  'v-arte': 'arte', 'v-reto': 'reto', 'v-noche': 'noche', 'v-gait': 'marcha', 'v-mascota': 'mascota', 'v-juegos': 'arcade', 'v-album': 'album', 'v-tienda': 'tienda' };
const USO_INFO = {
  mates: ['🧮 Mates', 'estudio'], estudio: ['🎓 Ruta del Tercero', 'estudio'], academia: ['🏫 Academia', 'estudio'], laboratorio: ['🧪 Laboratorio', 'estudio'],
  ingles: ['🇬🇧 Inglés', 'estudio'], arte: ['🎨 Arte', 'estudio'], reto: ['🎯 Retos', 'estudio'],
  misiones: ['🏠 Misiones', 'rutina'], noche: ['🌙 Misión nocturna', 'rutina'], marcha: ['🦿 Marcha', 'rutina'],
  arcade: ['🕹️ Arcade', 'juego'], mascota: ['🐾 Compañero', 'juego'], tienda: ['🛍️ Tienda', 'juego'], album: ['📒 Álbum', 'juego'],
};
['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(ev => window.addEventListener(ev, () => { USO.toque = Date.now(); }, { passive: true }));

function usoSeccion(){
  const v = [...document.querySelectorAll('.app > section[id^="v-"]')].find(s => !s.classList.contains('hidden'));
  return v ? USO_SEC[v.id] : null;
}
function usoTic(){
  if (!state.nino || document.visibilityState !== 'visible' || Date.now() - USO.toque > USO.QUIETO) return;
  const sec = usoSeccion(); if (!sec) return;
  const k = state.nino.id + '|' + sec;
  USO.acc.set(k, (USO.acc.get(k) || 0) + USO.PASO);
}
async function usoEnviar(){
  if (!USO.acc.size) return;
  const lote = [...USO.acc.entries()]; USO.acc.clear();
  for (const [k, seg] of lote){
    const [nino, sec] = k.split('|');
    try { const { error } = await sb.rpc('sumar_uso', { p_nino: nino, p_seccion: sec, p_seg: seg }); if (error) throw error; }
    catch(e){ USO.acc.set(k, (USO.acc.get(k) || 0) + seg); }   // si no hay internet, se guarda para el próximo envío
  }
}
setInterval(usoTic, USO.PASO * 1000);
setInterval(usoEnviar, 120000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') usoEnviar(); });

/* ---------- panel de Daniel ---------- */
const usoMin = (seg) => { const m = Math.round(seg / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
async function renderPanelUso(){
  const dias = [...Array(7)].map((_, i) => { const f = new Date(); f.setDate(f.getDate() - (6 - i)); return { k: f.toLocaleDateString('en-CA'), letra: 'DLMMJVS'[f.getDay()], num: f.getDate() }; });
  let filas = [];
  try { const { data } = await sb.from('uso').select('nino_id,fecha,seccion,segundos,primera,ultima').gte('fecha', dias[0].k); filas = data || []; } catch(e){ console.error(e); }
  const hora = (iso) => new Date(iso).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  const bloques = state.ninos.map(n => {
    const mine = filas.filter(f => f.nino_id === n.id);
    const porDia = dias.map(d => mine.filter(f => f.fecha === d.k).reduce((s, f) => s + f.segundos, 0));
    const total = porDia.reduce((a, b) => a + b, 0), max = Math.max(60, ...porDia);
    const deHoy = mine.filter(f => f.fecha === dias[6].k);
    const sec = new Map(); mine.forEach(f => sec.set(f.seccion, (sec.get(f.seccion) || 0) + f.segundos));
    const tipo = { estudio: 0, juego: 0, rutina: 0 };
    sec.forEach((s, k) => { tipo[(USO_INFO[k] || [])[1] || 'rutina'] += s; });
    const lista = [...sec.entries()].sort((a, b) => b[1] - a[1]);
    const colores = { estudio: 'var(--lime)', juego: 'var(--pink)', rutina: 'var(--cyan)' };
    return `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="color:${esc(n.color)}">${esc(n.avatar)} ${esc(n.nombre)}</b>
        <span style="font-size:14px;font-weight:600">Hoy ${usoMin(porDia[6])} · semana ${usoMin(total)}</span></div>
      ${deHoy.length ? `<div style="font-family:var(--m);font-size:12px;color:var(--muted);margin-top:4px">Hoy entró a las ${esc(hora(deHoy.map(f => f.primera).sort()[0]))} · última actividad ${esc(hora(deHoy.map(f => f.ultima).sort().pop()))}</div>` : '<div style="font-family:var(--m);font-size:12px;color:var(--muted);margin-top:4px">Hoy no ha entrado.</div>'}
      <div style="display:flex;align-items:flex-end;gap:6px;height:92px;margin-top:10px">
        ${dias.map((d, i) => `<div style="flex:1;text-align:center"><div style="height:${Math.round(porDia[i] / max * 56)}px;min-height:3px;border-radius:3px 3px 1px 1px;background:${esc(n.color)}"></div>
          <div style="font-family:var(--m);font-size:10px;margin-top:3px">${Math.round(porDia[i] / 60)}m</div><div style="font-family:var(--m);font-size:10px;color:var(--muted)">${d.letra}${d.num}</div></div>`).join('')}
      </div>
      ${total ? `<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;margin-top:10px;gap:2px">${Object.entries(tipo).filter(([, s]) => s).map(([t, s]) => `<i style="width:${s / total * 100}%;background:${colores[t]}"></i>`).join('')}</div>
      <div style="font-size:13px;font-weight:600;margin-top:6px">${Object.entries(tipo).map(([t, s]) => `<span style="color:${colores[t]}">■</span> ${t} ${Math.round(s / total * 100)}%`).join(' &nbsp; ')}</div>
      <table style="width:100%;margin-top:8px"><tbody>${lista.map(([k, s]) => `<tr><td>${esc((USO_INFO[k] || [k])[0])}</td><td style="text-align:right;font-family:var(--m)">${usoMin(s)}</td></tr>`).join('')}</tbody></table>` : '<p style="font-size:14px;color:var(--muted);margin-top:8px">Sin tiempo registrado esta semana.</p>'}
    </div>`;
  }).join('');
  return `<div class="panel-card" style="border-color:#22E4FF88"><div class="section-h" style="--c:var(--cyan);margin-top:0">// Uso de la app · 7 días</div>
    <p style="font-size:13px;color:var(--muted);font-weight:500">Solo cuenta el tiempo con la app abierta y tocando la pantalla. Empieza a medir desde la versión 22.</p>${bloques}</div>`;
}
