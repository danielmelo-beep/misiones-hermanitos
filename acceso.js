/* ============================================================
   ACCESO · v22 — ingreso separado por niño
   Cada celular queda amarrado a un solo niño después de que entra con su PIN de 4 números.
   El PIN se valida en el servidor (función entrar_nino); aquí nunca se guarda ni se lee.
   Mientras Daniel no defina un PIN para un niño, ese niño entra como antes (sin PIN),
   para que nadie se quede por fuera.
   Depende de index.html: state, sb, $, esc, toast, lsGet, lsSet, entrar, renderPick.
   ============================================================ */

const ACC_KEY = 'dispositivo_nino';
const accAmarrado = () => lsGet(ACC_KEY) || '';
// Lista de niños que se muestran en "Elige tu piloto": si el celular ya es de alguien, solo ese.
function accesoVisibles(ninos){
  const id = accAmarrado();
  return id && ninos.some(n => n.id === id) ? ninos.filter(n => n.id === id) : ninos;
}

async function accesoEntrar(id){
  if (accAmarrado() === id) return entrar(id);
  let r = null;
  try { const { data, error } = await sb.rpc('entrar_nino', { p_nino: id, p_pin: '' }); if (!error) r = data; } catch(e){ console.error(e); }
  if (r !== 'pide_pin') return entrar(id);          // sin PIN definido todavía: entra como siempre
  accesoTeclado(id);
}

function accesoTeclado(id){
  const n = state.ninos.find(x => x.id === id); if (!n) return;
  let pin = '', ocupado = false;
  let ov = $('#acc-ov'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'acc-ov';
  ov.innerHTML = `
    <div class="acc-caja" role="dialog" aria-label="PIN de ${esc(n.nombre)}">
      <div style="font-size:54px">${esc(n.avatar)}</div>
      <div class="bungee" style="font-size:20px;color:${esc(n.color)};margin-top:4px">${esc(n.nombre)}</div>
      <p style="font-weight:600;color:var(--muted);margin-top:6px">Escribe tu PIN secreto</p>
      <div class="acc-puntos" id="acc-puntos" aria-live="polite"></div>
      <div id="acc-msg" style="min-height:24px;font-weight:700;color:var(--pink)"></div>
      <div class="acc-teclas">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button class="acc-k" data-k="${k}">${k}</button>`).join('')}
        <button class="acc-k acc-x" data-k="salir" aria-label="Volver">←</button>
        <button class="acc-k" data-k="0">0</button>
        <button class="acc-k acc-x" data-k="borrar" aria-label="Borrar">⌫</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  const pinta = () => { $('#acc-puntos').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join(''); };
  pinta();
  async function probar(){
    ocupado = true; $('#acc-msg').style.color = 'var(--muted)'; $('#acc-msg').textContent = 'Revisando…';
    let r = null;
    try { const { data, error } = await sb.rpc('entrar_nino', { p_nino: id, p_pin: pin }); if (error) throw error; r = data; }
    catch(e){ console.error(e); r = 'error'; }
    ocupado = false;
    if (r === 'ok' || r === 'sin_pin'){
      if (r === 'ok') lsSet(ACC_KEY, id);
      ov.remove(); if (typeof sonido === 'function') sonido('abrir');
      return entrar(id);
    }
    pin = ''; pinta(); $('#acc-msg').style.color = 'var(--pink)';
    $('#acc-msg').textContent = r === 'espera' ? 'Muchos intentos. Espera 10 minutos o dile a Daniel.' : r === 'error' ? 'No pude revisar. Mira tu internet.' : 'Ese no es. Intenta otra vez.';
    if (typeof sonido === 'function') sonido('mal');
  }
  ov.querySelectorAll('.acc-k').forEach(b => b.onclick = () => {
    if (ocupado) return;
    const k = b.dataset.k;
    if (k === 'salir'){ ov.remove(); return; }
    if (k === 'borrar'){ pin = pin.slice(0, -1); pinta(); return; }
    if (pin.length >= 4) return;
    pin += k; pinta(); $('#acc-msg').textContent = '';
    if (typeof sonido === 'function') sonido('tap');
    if (pin.length === 4) probar();
  });
}

/* ---------- estilos ---------- */
(function(){
  const s = document.createElement('style');
  s.textContent = `
  #acc-ov{position:fixed;inset:0;z-index:90;background:rgba(4,7,14,.94);display:grid;place-items:center;padding:16px;overflow:auto}
  .acc-caja{width:100%;max-width:340px;text-align:center}
  .acc-puntos{display:flex;justify-content:center;gap:14px;margin:16px 0 8px}
  .acc-puntos i{width:20px;height:20px;border-radius:50%;border:2px solid var(--line2)}
  .acc-puntos i.on{background:var(--cyan);border-color:var(--cyan)}
  .acc-teclas{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:10px}
  .acc-k{min-height:72px;border-radius:14px;border:2px solid var(--line2);background:var(--panel);color:var(--ink);font-family:var(--f);font-weight:700;font-size:28px;touch-action:manipulation}
  .acc-k:active{background:var(--panel2);border-color:var(--cyan)}
  .acc-k.acc-x{color:var(--muted);font-size:24px}
  `;
  document.head.appendChild(s);
})();

/* ---------- panel de Daniel: definir los PIN y liberar el celular ---------- */
async function renderPanelAcceso(){
  let est = null;
  try { const { data, error } = await sb.rpc('pins_estado', { p_pin: state.pin }); if (!error) est = data; } catch(e){ console.error(e); }
  const amarrado = state.ninos.find(n => n.id === accAmarrado());
  const filas = state.ninos.map(n => {
    const tiene = est ? (est.find(x => x.nino_id === n.id) || {}).tiene : null;
    return `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">
      <b style="color:${esc(n.color)}">${esc(n.avatar)} ${esc(n.nombre)}</b>
      <span style="font-size:13px;color:${tiene ? 'var(--lime)' : 'var(--amber)'};font-weight:600"> · ${tiene === null ? 'no pude consultar' : tiene ? 'con PIN' : 'sin PIN (entra libre)'}</span>
      <div style="display:flex;gap:8px;margin-top:8px">
        <input class="input acc-in" data-n="${esc(n.id)}" type="text" inputmode="numeric" maxlength="4" placeholder="4 números" aria-label="PIN nuevo de ${esc(n.nombre)}" style="flex:1;min-width:0" />
        <button class="btn acc-ok" data-n="${esc(n.id)}">Guardar</button>
        ${tiene ? `<button class="btn ghost acc-no" data-n="${esc(n.id)}">Quitar</button>` : ''}
      </div></div>`;
  }).join('');
  return `<div class="panel-card" style="border-color:#A98BFF88"><div class="section-h" style="--c:var(--violet);margin-top:0">// Ingreso por PIN</div>
    <p style="font-size:14px;font-weight:500;color:var(--muted)">Cada niño entra con su PIN la primera vez y su celular queda amarrado a él. Dile el PIN solo a su dueño.</p>
    ${est ? '' : '<p style="font-size:14px;font-weight:600;color:var(--pink);margin-top:8px">El servidor no aceptó tu PIN de comandante, así que aquí no se pueden cambiar los PIN de los niños.</p>'}
    ${filas}
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line);font-size:14px;font-weight:500">Este celular: <b>${amarrado ? 'amarrado a ' + esc(amarrado.nombre) : 'libre (muestra a los dos)'}</b>
      ${amarrado ? '<button class="btn ghost" id="acc-libre" style="margin-left:8px">Liberar</button>' : ''}</div></div>`;
}
function panelAccesoEventos(){
  const guardar = async (id, nuevo) => {
    try {
      const { error } = await sb.rpc('poner_pin_nino', { p_pin: state.pin, p_nino: id, p_nuevo: nuevo });
      if (error) throw error;
      toast(nuevo ? 'PIN guardado' : 'PIN quitado');
      const c = $('#panel-acceso'); if (c){ c.innerHTML = await renderPanelAcceso(); panelAccesoEventos(); }
    } catch(e){ console.error(e); toast(/PIN incorrecto/.test(e.message || '') ? 'El servidor no aceptó tu PIN de comandante' : 'No pude guardar el PIN', true); }
  };
  document.querySelectorAll('.acc-ok').forEach(b => b.onclick = () => {
    const v = (document.querySelector(`.acc-in[data-n="${b.dataset.n}"]`).value || '').trim();
    if (!/^\d{4}$/.test(v)){ toast('El PIN debe tener 4 números', true); return; }
    guardar(b.dataset.n, v);
  });
  document.querySelectorAll('.acc-no').forEach(b => b.onclick = () => guardar(b.dataset.n, ''));
  const l = $('#acc-libre'); if (l) l.onclick = async () => { try { localStorage.removeItem(ACC_KEY); } catch(e){} toast('Celular liberado'); const c = $('#panel-acceso'); if (c){ c.innerHTML = await renderPanelAcceso(); panelAccesoEventos(); } };
}
