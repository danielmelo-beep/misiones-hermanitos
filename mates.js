/* ============================================================
   MISIÓN MATES · v22
   Plan intensivo de matemáticas de tercero: diagnóstico corto + entrenamiento diario
   (calentamiento, tema del día con truco explicado y jefe final).
   Pensado para ir despacio y sin presión: todo se responde tocando botones grandes,
   no hay reloj, no hay que escribir ni arrastrar, y cada pregunta se puede escuchar.
   Depende de index.html (state, sb, $, esc, hoy, show, renderPlay, toast, lanzarConfetti, lsGet, lsSet),
   de mundo.js (sonido, mundoLs) y de profe.js (profeHablar, profeContexto).
   Guarda el avance en localStorage `mates_<nino>` (se copia a la nube con mundo.js)
   y cada sesión en progreso_estudio con lección `mate:<habilidad>`.
   ============================================================ */

const MT = {};
const mtKey = (id) => `mates_${id || state.nino.id}`;
function mtGet(){
  let d = null;
  try { d = JSON.parse(lsGet(mtKey()) || 'null'); } catch(e){}
  d = d || {}; d.hab = d.hab || {}; d.dias = d.dias || {};
  return d;
}
function mtSet(d){ lsSet(mtKey(), JSON.stringify(d)); }
const mtR = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const mtDe = (arr) => arr[mtR(0, arr.length - 1)];
const mtMez = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--){ const j = mtR(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mtMil = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const mtPlata = (n) => '$' + mtMil(n);
const mtSon = (t) => { if (typeof sonido === 'function') sonido(t); };
const mtEsVale = () => state.nino && state.nino.nombre === 'Valentina';
const mtCosas = () => mtEsVale() ? ['stickers', 'colores', 'flores', 'pulseras', 'moñas'] : ['monedas', 'gemas', 'cartas', 'estrellas', 'fichas'];
const mtEmoji = () => mtEsVale() ? mtDe(['🌸', '💎', '🎀', '⭐']) : mtDe(['🪙', '💎', '⭐', '🎮']);

/* Arma una pregunta con 4 opciones distintas. La correcta se mezcla entre las demás. */
function mtQ(p, c, dist, extra){
  const cs = String(c), set = [];
  (dist || []).map(String).forEach(x => { if (x !== cs && !set.includes(x) && !x.startsWith('-')) set.push(x); });
  if (typeof c === 'number'){
    for (let k = 1; set.length < 3 && k < 60; k++){
      for (const v of [c + k, c - k]){ const s = String(v); if (v >= 0 && s !== cs && !set.includes(s) && set.length < 3) set.push(s); }
    }
  }
  return Object.assign({ p, c: cs, ops: mtMez([cs, ...set.slice(0, 3)]) }, extra || {});
}
const mtVert = (a, b, signo) => `<div class="mt-vert"><div>${a}</div><div>${signo} ${b}</div><div class="mt-raya"></div><div>?</div></div>`;
const mtPizza = (num, den) => `<div class="mt-pizza" style="background:repeating-conic-gradient(#0D1322 0 3deg,transparent 3deg ${360 / den}deg),conic-gradient(var(--pink) 0 ${num / den * 360}deg,#2A3550 0)"></div>`;

/* ---------- generadores de preguntas (una función por habilidad) ---------- */
function mtgSumar(){
  const u1 = mtR(1, 8), u2 = mtR(0, 9 - u1), t1 = mtR(1, 7), t2 = mtR(1, 9 - t1);
  const a = t1 * 10 + u1, b = t2 * 10 + u2, c = a + b;
  return mtQ(`¿Cuánto es ${a} + ${b}?`, c, [c + 10, c - 10, c + 1], { vis: mtVert(a, b, '+'),
    exp: `Primero las unidades: ${u1} + ${u2} = ${u1 + u2}. Luego las decenas: ${t1} + ${t2} = ${t1 + t2}. Resultado: ${c}.` });
}
function mtgLlevar(){
  const u1 = mtR(2, 9), u2 = mtR(10 - u1, 9), t1 = mtR(1, 7), t2 = mtR(1, 8 - t1);
  const a = t1 * 10 + u1, b = t2 * 10 + u2, c = a + b, s = u1 + u2;
  return mtQ(`¿Cuánto es ${a} + ${b}?`, c, [c - 10, c + 10, c - 1], { vis: mtVert(a, b, '+'),
    exp: `Unidades: ${u1} + ${u2} = ${s}. Escribes ${s - 10} y llevas 1. Decenas: ${t1} + ${t2} + 1 que llevabas = ${t1 + t2 + 1}. Resultado: ${c}.` });
}
function mtgRestar(){
  const t1 = mtR(2, 9), t2 = mtR(1, t1 - 1), u1 = mtR(1, 9), u2 = mtR(0, u1);
  const a = t1 * 10 + u1, b = t2 * 10 + u2, c = a - b;
  return mtQ(`¿Cuánto es ${a} − ${b}?`, c, [c + 10, c - 10, c + 1], { vis: mtVert(a, b, '−'),
    exp: `Unidades: ${u1} − ${u2} = ${u1 - u2}. Decenas: ${t1} − ${t2} = ${t1 - t2}. Resultado: ${c}.` });
}
function mtgPrestar(){
  const u1 = mtR(0, 8), u2 = mtR(u1 + 1, 9), t1 = mtR(2, 9), t2 = mtR(1, t1 - 1);
  const a = t1 * 10 + u1, b = t2 * 10 + u2, c = a - b;
  return mtQ(`¿Cuánto es ${a} − ${b}?`, c, [(t1 - t2) * 10 + (u2 - u1), c + 10, c - 1], { vis: mtVert(a, b, '−'),
    exp: `A ${u1} no le puedes quitar ${u2}, así que pides prestada 1 decena: ${10 + u1} − ${u2} = ${10 + u1 - u2}. En las decenas quedaron ${t1 - 1}: ${t1 - 1} − ${t2} = ${t1 - 1 - t2}. Resultado: ${c}.` });
}
function mtgValor(){
  const ds = mtMez([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), i = mtR(0, 3);
  const n = Number(ds.join('')), d = ds[i], lugares = ['unidades de mil', 'centenas', 'decenas', 'unidades'];
  const vals = [d * 1000, d * 100, d * 10, d], c = vals[i];
  const col = ['#FF3D8B', '#22E4FF', '#FFB020', '#B8FF3D'];
  return mtQ(`En el número ${mtMil(n)}, ¿cuánto vale el ${d}?`, mtMil(c), vals.filter(v => v !== c).map(mtMil), {
    vis: `<div class="mt-num">${ds.map((x, k) => `<span style="color:${col[k]}">${x}</span>`).join('')}</div><small class="mt-nota">miles · centenas · decenas · unidades</small>`,
    exp: `El ${d} está en el lugar de las ${lugares[i]}. Por eso vale ${mtMil(c)}.` });
}
function mtgComparar(){
  const tipo = mtR(0, 2);
  if (tipo === 0){
    const base = mtR(2, 8) * 100, ns = new Set();
    while (ns.size < 4) ns.add(base + mtR(0, 99));
    const arr = [...ns], c = Math.max(...arr);
    return mtQ('¿Cuál de estos números es el MAYOR?', c, arr.filter(x => x !== c), { exp: `Todos empiezan por ${base / 100} centenas, así que miras las decenas y luego las unidades. El mayor es ${c}.` });
  }
  if (tipo === 1){
    const base = mtR(1, 8) * 1000, ns = new Set();
    while (ns.size < 4) ns.add(base + mtR(0, 9) * 100 + mtR(0, 99));
    const arr = [...ns], c = Math.min(...arr);
    return mtQ('¿Cuál de estos números es el MENOR?', mtMil(c), arr.filter(x => x !== c).map(mtMil), { exp: `Compara de izquierda a derecha: primero los miles, luego las centenas. El menor es ${mtMil(c)}.` });
  }
  const n = mtDe([mtR(1, 8) * 100 + 99, mtR(1, 8) * 10 + 9, mtR(1, 8) * 1000 + 999, mtR(120, 880)]), c = n + 1;
  return mtQ(`¿Qué número sigue después de ${mtMil(n)}?`, mtMil(c), [mtMil(n + 10), mtMil(n - 1), mtMil(n + 2)], { exp: `Después de ${mtMil(n)} sumas 1 y queda ${mtMil(c)}.` });
}
function mtgTablas(tablas){
  return function(){
    const a = mtDe(tablas), b = mtR(2, 9), c = a * b, tipo = mtR(0, 2);
    const suma = b <= 6 ? `${Array(b).fill(a).join(' + ')} = ${c}` : `${a} × ${b - 1} = ${a * (b - 1)}, y le sumas otro ${a}: ${c}`;
    const exp = `${a} × ${b} es sumar ${a} un total de ${b} veces: ${suma}.`;
    if (tipo === 1) return mtQ(`${a} × ❓ = ${c}. ¿Qué número falta?`, b, [b + 1, b - 1, b + 2], { exp: `Busca en la tabla del ${a}: ${a} × ${b} = ${c}. Falta el ${b}.` });
    if (tipo === 2){
      const cosa = mtDe(mtCosas()), em = mtEmoji();
      return mtQ(`Hay ${b} bolsas y cada una tiene ${a} ${cosa}. ¿Cuántas ${cosa} hay en total?`, c, [a + b, a * (b + 1), a * (b - 1)], {
        vis: c <= 36 ? `<div class="mt-grupos">${Array.from({ length: b }, () => `<span>${em.repeat(a)}</span>`).join('')}</div>` : '', exp: `Grupos iguales se multiplican. ${exp}` });
    }
    return mtQ(`¿Cuánto es ${a} × ${b}?`, c, [a * (b + 1), a * (b - 1), a + b], { exp });
  };
}
function mtgMulti(){
  const t = mtR(1, 4), u = mtR(2, 9), b = mtR(2, 5), a = t * 10 + u, c = a * b;
  return mtQ(`¿Cuánto es ${a} × ${b}?`, c, [t * b * 10 + (u * b) % 10, c + b, c - 10], {
    exp: `Parte el ${a} en ${t * 10} y ${u}. Primero ${t * 10} × ${b} = ${t * 10 * b}. Luego ${u} × ${b} = ${u * b}. Los juntas: ${t * 10 * b} + ${u * b} = ${c}.` });
}
function mtgRepartir(){
  const d = mtR(2, 9), k = mtR(2, 9), t = d * k, cosa = mtDe(mtCosas());
  const exp = `Busca en la tabla del ${d}: ${d} × ${k} = ${t}. Entonces ${t} ÷ ${d} = ${k}.`;
  if (mtR(0, 1)) return mtQ(`¿Cuánto es ${t} ÷ ${d}?`, k, [k + 1, k - 1, k + 2], { exp });
  return mtQ(`Repartes ${t} ${cosa} entre ${d} amigos, a todos lo mismo. ¿Cuántas le tocan a cada uno?`, k, [k + 1, k - 1, t - d], { exp: `Repartir por igual es dividir. ${exp}` });
}
function mtgFracc(){
  const tipo = mtR(0, 2);
  if (tipo === 0){
    const den = mtDe([2, 3, 4, 6, 8]), num = mtR(1, den - 1);
    return mtQ('¿Qué fracción de la pizza está pintada de rosado?', `${num}/${den}`, [`${den}/${num}`, `${num}/${den + 1}`, `${num + 1}/${den}`], {
      vis: mtPizza(num, den), exp: `La pizza está partida en ${den} pedazos iguales: ese es el número de abajo. Hay ${num} pintados: ese va arriba. Es ${num}/${den}.` });
  }
  if (tipo === 1){
    const dens = mtMez([2, 3, 4, 5, 6, 8, 10]).slice(0, 4), m = Math.min(...dens);
    return mtQ('Todas son pizzas del mismo tamaño. ¿Cuál pedazo es el MÁS GRANDE?', `1/${m}`, dens.filter(x => x !== m).map(x => `1/${x}`), {
      exp: `Entre más pedazos partes la pizza, más pequeño queda cada uno. El más grande es 1/${m}, porque solo se partió en ${m}.` });
  }
  const mitad = mtR(3, 24), n = mitad * 2;
  return mtQ(`¿Cuánto es la mitad de ${n}?`, mitad, [n, mitad + 2, mitad - 1], { exp: `La mitad es partir en 2 partes iguales: ${mitad} + ${mitad} = ${n}. La mitad de ${n} es ${mitad}.` });
}
function mtgPlata(){
  const cosas = [['un pan', 500], ['un bombón', 300], ['un jugo', 1500], ['una empanada', 1800], ['un borrador', 700], ['un lápiz', 1200], ['una chocolatina', 900]];
  const tipo = mtR(0, 2);
  if (tipo === 0){
    const [n, p] = mtDe(cosas), c = 2000 - p;
    return mtQ(`Compras ${n} que vale ${mtPlata(p)} y pagas con un billete de ${mtPlata(2000)}. ¿Cuánto te devuelven?`, mtPlata(c), [mtPlata(c + 100), mtPlata(p), mtPlata(c + 500), mtPlata(c + 1000)], {
      exp: `Las vueltas son lo que pagaste menos lo que valía: ${mtMil(2000)} − ${mtMil(p)} = ${mtMil(c)}. Te devuelven ${mtPlata(c)}.` });
  }
  if (tipo === 1){
    const [x, y] = mtMez(cosas).slice(0, 2), c = x[1] + y[1];
    return mtQ(`${x[0][0].toUpperCase() + x[0].slice(1)} vale ${mtPlata(x[1])} y ${y[0]} vale ${mtPlata(y[1])}. ¿Cuánto pagas por los dos?`, mtPlata(c), [mtPlata(c + 100), mtPlata(c - 100), mtPlata(c + 1000)], {
      exp: `Juntar precios es sumar: ${mtMil(x[1])} + ${mtMil(y[1])} = ${mtMil(c)}. Pagas ${mtPlata(c)}.` });
  }
  const m = mtDe([100, 200, 500]), k = mtR(2, 6), c = m * k;
  return mtQ(`Tienes ${k} monedas de ${mtPlata(m)}. ¿Cuánta plata tienes?`, mtPlata(c), [mtPlata(c + m), mtPlata(c - m), mtPlata(m + k)], {
    vis: `<div class="mt-grupos">${Array.from({ length: k }, () => `<span class="mt-moneda">${m}</span>`).join('')}</div>`,
    exp: `Son ${k} monedas iguales: ${k} × ${m} = ${mtMil(c)}. Tienes ${mtPlata(c)}.` });
}
function mtgProblemas(){
  const cosa = mtDe(mtCosas()), tipo = mtR(0, 3);
  if (tipo === 0){ const a = mtR(12, 45), b = mtR(6, 29), c = a + b;
    return mtQ(`Tenías ${a} ${cosa} y hoy ganaste ${b} más. ¿Cuántas tienes ahora?`, c, [a - b, c + 10, c - 1], { exp: `"Ganaste más" es juntar, y juntar es sumar: ${a} + ${b} = ${c}.` }); }
  if (tipo === 1){ const a = mtR(25, 60), b = mtR(6, 19), c = a - b;
    return mtQ(`Tenías ${a} ${cosa} y regalaste ${b}. ¿Cuántas te quedan?`, c, [a + b, c + 10, c + 1], { exp: `"Regalaste" es quitar, y quitar es restar: ${a} − ${b} = ${c}.` }); }
  if (tipo === 2){ const a = mtR(3, 9), b = mtR(2, 6), c = a * b;
    return mtQ(`Cada día guardas ${a} ${cosa}. ¿Cuántas guardas en ${b} días?`, c, [a + b, c + a, c - a], { exp: `Lo mismo cada día, varias veces, es multiplicar: ${a} × ${b} = ${c}.` }); }
  const d = mtR(2, 6), k = mtR(3, 9), t = d * k;
  return mtQ(`Tienes ${t} ${cosa} y las guardas en ${d} cajas, igual en cada una. ¿Cuántas van en cada caja?`, k, [t - d, k + 1, k - 1], { exp: `Repartir por igual es dividir: ${t} ÷ ${d} = ${k}, porque ${d} × ${k} = ${t}.` });
}

/* ---------- las habilidades, en el orden en que se aprenden ---------- */
const MATES = [
  { id: 'sumar', e: '➕', t: 'Sumas fáciles', gen: mtgSumar,
    truco: ['Suma siempre de derecha a izquierda.', 'Primero las unidades (los números de la derecha).', 'Después las decenas (los de la izquierda).'], ej: '23 + 14 → unidades 3 + 4 = 7, decenas 2 + 1 = 3 → 37' },
  { id: 'llevar', e: '🎒', t: 'Sumas llevando', gen: mtgLlevar,
    truco: ['Si las unidades suman 10 o más, no caben en un solo lugar.', 'Escribes solo el último número y el 1 se va de viaje a las decenas.', 'No olvides sumar ese 1 que llevas.'], ej: '47 + 25 → 7 + 5 = 12, escribo 2 y llevo 1 → 4 + 2 + 1 = 7 → 72' },
  { id: 'restar', e: '➖', t: 'Restas fáciles', gen: mtgRestar,
    truco: ['Restar es quitar.', 'También vas de derecha a izquierda: primero unidades, luego decenas.', 'Al número de arriba le quitas el de abajo.'], ej: '58 − 23 → 8 − 3 = 5, 5 − 2 = 3 → 35' },
  { id: 'prestar', e: '🤝', t: 'Restas prestando', gen: mtgPrestar,
    truco: ['Si arriba hay menos que abajo, no alcanza.', 'La decena vecina te presta 10. Ella queda con 1 menos.', 'Ahora sí puedes restar las unidades.'], ej: '52 − 17 → al 2 no le quito 7, pido prestado: 12 − 7 = 5. Decenas: 4 − 1 = 3 → 35' },
  { id: 'valor', e: '🏠', t: 'El valor de cada número', gen: mtgValor,
    truco: ['Cada número vale distinto según la casa donde vive.', 'De derecha a izquierda: unidades, decenas, centenas, miles.', 'El 4 en las centenas vale 400.'], ej: '3.482 → 3.000 + 400 + 80 + 2' },
  { id: 'comparar', e: '⚖️', t: 'Mayor, menor y el que sigue', gen: mtgComparar,
    truco: ['Para comparar, mira primero el número de más a la izquierda.', 'Si son iguales, mira el siguiente.', 'El que sigue es sumar 1.'], ej: '472 y 468 → el 4 es igual, 7 es más que 6 → 472 es mayor' },
  { id: 'tablas1', e: '✌️', t: 'Tablas del 2, 5 y 10', gen: mtgTablas([2, 5, 10]),
    truco: ['Multiplicar es sumar el mismo número varias veces.', 'La del 2 es el doble. La del 10 es ponerle un cero.', 'La del 5 siempre termina en 0 o en 5.'], ej: '5 × 4 = 5 + 5 + 5 + 5 = 20' },
  { id: 'tablas2', e: '🍀', t: 'Tablas del 3 y 4', gen: mtgTablas([3, 4]),
    truco: ['La del 4 es el doble del doble.', 'Si no te acuerdas, cuenta de 3 en 3: 3, 6, 9, 12...', 'Usa una que sí sepas y súmale una vez más.'], ej: '4 × 6 → el doble de 6 es 12, y el doble de 12 es 24' },
  { id: 'tablas3', e: '🔥', t: 'Tablas del 6, 7, 8 y 9', gen: mtgTablas([6, 7, 8, 9]),
    truco: ['Son las difíciles, pero ya conoces la mitad: 7 × 3 es lo mismo que 3 × 7.', 'Para la del 9: multiplica por 10 y quita una vez el número.', 'Apóyate en la que sí sabes y suma una vez más.'], ej: '9 × 6 → 10 × 6 = 60, le quito 6 → 54' },
  { id: 'multi', e: '🚀', t: 'Multiplicar números grandes', gen: mtgMulti,
    truco: ['Parte el número grande en decenas y unidades.', 'Multiplica cada pedazo por separado.', 'Al final junta los dos resultados.'], ej: '23 × 3 → 20 × 3 = 60 y 3 × 3 = 9 → 60 + 9 = 69' },
  { id: 'repartir', e: '🍪', t: 'Repartir (dividir)', gen: mtgRepartir,
    truco: ['Dividir es repartir en partes iguales.', 'Es lo contrario de multiplicar.', 'Pregúntate: ¿qué número por este me da el total?'], ej: '12 ÷ 3 → ¿3 por cuánto da 12? 3 × 4 = 12 → la respuesta es 4' },
  { id: 'fracc', e: '🍕', t: 'Fracciones', gen: mtgFracc,
    truco: ['Una fracción es un pedazo de algo partido en partes iguales.', 'El número de abajo dice en cuántos pedazos se partió.', 'El de arriba dice cuántos pedazos coges.'], ej: 'Pizza en 4 pedazos, me como 1 → 1/4' },
  { id: 'plata', e: '💵', t: 'Cuentas con plata', gen: mtgPlata,
    truco: ['Para saber cuánto pagas por varias cosas, sumas.', 'Las vueltas son lo que pagaste menos lo que valía.', 'Con monedas iguales puedes multiplicar.'], ej: 'Pagas con $2.000 algo de $800 → 2.000 − 800 = $1.200 de vueltas' },
  { id: 'problemas', e: '🧩', t: 'Problemas: ¿qué operación uso?', gen: mtgProblemas,
    truco: ['Lee despacio y busca la palabra clave.', 'Juntar o ganar → sumar. Quitar, regalar o gastar → restar.', 'Lo mismo varias veces → multiplicar. Repartir por igual → dividir.'], ej: '"Tenías 20 y regalaste 5" → regalar es quitar → 20 − 5 = 15' },
];
const mtHab = (id) => MATES.find(h => h.id === id);
const mtNivel = (d, id) => (d.hab[id] && d.hab[id].n) || 0;
const mtEstrellas = (n) => '⭐'.repeat(n) + '☆'.repeat(3 - n);
function mtTemaHoy(d){ return MATES.find(h => mtNivel(d, h.id) < 3) || mtDe(MATES); }
function mtRacha(d){
  let r = 0; const f = new Date();
  if (!d.dias[hoy()]) f.setDate(f.getDate() - 1);
  for (;;){ const k = f.toLocaleDateString('en-CA'); if (!d.dias[k]) break; r++; f.setDate(f.getDate() - 1); }
  return r;
}
const mtJefe = () => mtEsVale() ? { e: '🐉', n: 'el Dragón Gruñón', h: 'se robó los colores del reino' } : { e: '👾', n: 'Bug-zilla', h: 'quiere dañar tu videojuego' };

/* ---------- estilos ---------- */
(function(){
  const s = document.createElement('style');
  s.textContent = `
  .mt-card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:18px;margin-top:14px}
  .mt-p{font-weight:700;font-size:23px;line-height:1.3;text-align:center;margin:14px 0}
  .mt-ops{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}
  .mt-opt{min-height:78px;padding:10px;border-radius:12px;border:2px solid var(--line2);background:var(--panel2);color:var(--ink);font-family:var(--f);font-weight:700;font-size:26px;touch-action:manipulation}
  .mt-opt.ok{border-color:var(--lime);background:#0E1D14}
  .mt-opt.bad{border-color:var(--pink);background:#2A0F20;opacity:.7}
  .mt-opt:disabled{cursor:default}
  .mt-big{width:100%;min-height:64px;font-size:17px;margin-top:14px;border-radius:12px}
  .mt-voz{display:block;margin:0 auto;min-height:48px;padding:0 18px;border-radius:99px;border:1px solid var(--line2);background:none;color:var(--muted);font-family:var(--f);font-weight:600;font-size:15px}
  .mt-nose{width:100%;min-height:56px;margin-top:12px;border-radius:12px;border:1px dashed var(--line2);background:none;color:var(--muted);font-family:var(--f);font-weight:600;font-size:16px}
  .mt-exp{margin-top:14px;padding:14px;border-radius:10px;background:#22E4FF14;border:1px solid #22E4FF55;font-weight:600;font-size:17px;line-height:1.5}
  .mt-exp b{color:var(--lime)}
  .mt-barra{height:10px;border-radius:5px;background:var(--line2);overflow:hidden}
  .mt-barra i{display:block;height:100%;background:var(--lime);transition:width .3s}
  .mt-cab{display:flex;justify-content:space-between;align-items:center;font-family:var(--m);font-size:12px;letter-spacing:.12em;color:var(--muted);margin-bottom:8px}
  .mt-vert{display:inline-block;text-align:right;font-family:var(--m);font-size:34px;font-weight:700;line-height:1.25;letter-spacing:4px}
  .mt-raya{height:3px;background:var(--ink);margin:4px 0}
  .mt-vis{text-align:center;margin:4px 0 12px}
  .mt-num{font-size:46px;font-weight:800;letter-spacing:8px}
  .mt-nota{color:var(--muted);font-size:13px}
  .mt-pizza{width:120px;height:120px;border-radius:50%;margin:0 auto;border:3px solid var(--ink)}
  .mt-grupos{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  .mt-grupos span{padding:6px 8px;border:1px dashed var(--line2);border-radius:8px;font-size:18px;line-height:1.2;word-break:break-all;max-width:140px}
  .mt-grupos .mt-moneda{border:2px solid var(--amber);border-radius:50%;width:56px;height:56px;display:grid;place-items:center;font-weight:800;font-size:15px;color:var(--amber);padding:0}
  .mt-hab{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;width:100%;min-height:64px;padding:10px 12px;margin-top:8px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);font-family:var(--f);text-align:left;font-size:16px;font-weight:600}
  .mt-hab.hoy{border-color:var(--lime)}
  .mt-hab:disabled{opacity:.45}
  .mt-hab .e{font-size:28px;text-align:center}
  .mt-truco li{margin:10px 0 0 22px;font-weight:600;font-size:18px;line-height:1.45}
  .mt-ej{margin-top:14px;padding:12px;border-radius:10px;background:var(--panel2);border:1px dashed var(--line2);font-family:var(--m);font-size:15px;line-height:1.5}
  .mt-jefe{font-size:84px;text-align:center;line-height:1}
  .mt-jefe.golpe{animation:mt-golpe .45s}
  @keyframes mt-golpe{0%{transform:scale(1)}40%{transform:scale(.8) rotate(-8deg);filter:brightness(2)}100%{transform:scale(1)}}
  @media (prefers-reduced-motion:reduce){.mt-jefe.golpe{animation:none}.mt-barra i{transition:none}}
  `;
  document.head.appendChild(s);
})();

/* ---------- entrada desde la pantalla de misiones ---------- */
function renderMatesEntry(){
  const box = $('#mates-entry'); if (!box || !state.nino) return;
  const d = mtGet(), r = mtRacha(d), listo = !!d.dias[hoy()];
  const sub = !d.diag ? 'Empieza aquí: unas preguntas para saber tu nivel. Sin afán y sin nota.'
    : listo ? `Entrenamiento de hoy listo. ¡Racha de ${r} ${r === 1 ? 'día' : 'días'}! Puedes practicar más si quieres.`
    : `Tu entrenamiento de hoy te espera: ${mtTemaHoy(d).t.toLowerCase()}.`;
  box.innerHTML = `
    <div class="section-h" style="--c:var(--lime)">🧮 Misión Mates</div>
    <div class="missions">
      <button class="mission ${listo ? 'done' : ''}" id="mates-open" style="--c:var(--lime)">
        <span class="em">${listo ? '✅' : '🧮'}</span>
        <span class="t">${!d.diag ? 'Descubre tu nivel' : listo ? '¡Mates de hoy, hecho!' : 'Entrenamiento de hoy'}</span>
        <span class="d">${esc(sub)}</span>
        <span class="chips"><span class="chip xp">15 min</span>${r ? `<span class="chip bono">🔥 racha ${r}</span>` : ''}</span>
      </button>
    </div>`;
  $('#mates-open').onclick = matesAbrir;
}

function matesAbrir(){
  if (typeof stopGait === 'function') stopGait();
  show('v-mates');
  $('#mates-back').onclick = () => { if (typeof profeParar === 'function') profeParar(); show('v-play'); renderPlay(); };
  const d = mtGet();
  d.diag ? matesInicio() : matesDiagIntro();
}

/* ---------- pantalla principal de Mates ---------- */
function matesInicio(){
  const d = mtGet(), tema = mtTemaHoy(d), iTema = MATES.indexOf(tema), r = mtRacha(d), listo = !!d.dias[hoy()];
  const dominadas = MATES.filter(h => mtNivel(d, h.id) >= 3).length;
  $('#mates-body').innerHTML = `
    <div class="mt-card" style="text-align:center">
      <div style="font-size:54px">${listo ? '🏆' : '🧮'}</div>
      <div class="bungee" style="font-size:20px;color:var(--lime);margin-top:6px">${listo ? '¡HOY YA ENTRENASTE!' : 'ENTRENAMIENTO DE HOY'}</div>
      <p style="font-weight:600;color:var(--muted);margin-top:8px">🔥 Racha: ${r} ${r === 1 ? 'día' : 'días'} · ⭐ ${dominadas} de ${MATES.length} temas dominados</p>
      <p style="font-weight:700;font-size:18px;margin-top:10px">Tema: ${tema.e} ${esc(tema.t)}</p>
      <button class="btn mt-big" id="mt-go">${listo ? 'ENTRENAR OTRA VEZ' : '¡EMPEZAR! ▶'}</button>
    </div>
    <div class="mt-card">
      <div class="section-h" style="--c:var(--cyan);margin-top:0">// Tu mapa de temas</div>
      <p style="color:var(--muted);font-weight:600;font-size:14px">Cada tema tiene 3 estrellas. Toca uno que ya esté abierto para practicarlo.</p>
      ${MATES.map((h, i) => { const abierto = i <= iTema || mtNivel(d, h.id) > 0;
        return `<button class="mt-hab ${h === tema ? 'hoy' : ''}" data-h="${h.id}" ${abierto ? '' : 'disabled'}><span class="e">${abierto ? h.e : '🔒'}</span><span>${esc(h.t)}</span><span>${mtEstrellas(mtNivel(d, h.id))}</span></button>`; }).join('')}
    </div>`;
  $('#mt-go').onclick = () => { mtSon('abrir'); matesSesion(tema.id); };
  document.querySelectorAll('.mt-hab:not([disabled])').forEach(b => b.onclick = () => { mtSon('tap'); matesSesion(b.dataset.h); });
  if (typeof profeContexto === 'function') profeContexto({ titulo: 'Misión Mates', explica: 'Cada día haces un entrenamiento corto: calentamiento, el tema del día y un jefe final. No hay reloj. Si te equivocas, te explico cómo era.', voz: 'Cada día haces un entrenamiento corto. No hay reloj. Si te equivocas, te explico cómo era.', pistas: ['Toca Empezar para hacer el entrenamiento de hoy.'] });
}

/* ---------- vista de una pregunta (común a diagnóstico y sesión) ---------- */
function mtPregunta(q, o){
  const body = $('#mates-body');
  body.innerHTML = `
    <div class="mt-card">
      <div class="mt-cab"><span>${o.titulo}</span><span>${o.paso}</span></div>
      <div class="mt-barra"><i style="width:${o.pct}%"></i></div>
      ${o.arriba || ''}
      <p class="mt-p">${esc(q.p)}</p>
      ${q.vis ? `<div class="mt-vis">${q.vis}</div>` : ''}
      <button class="mt-voz" id="mt-voz">🔊 Léemelo</button>
      <div class="mt-ops">${q.ops.map(x => `<button class="mt-opt" data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      ${o.noSe ? '<button class="mt-nose" id="mt-nose">🤔 No sé todavía</button>' : ''}
      <div id="mt-fb"></div>
    </div>`;
  window.scrollTo({ top: 0 });
  $('#mt-voz').onclick = () => { if (typeof profeHablar === 'function') profeHablar(q.p.replace(/×/g, ' por ').replace(/÷/g, ' dividido ').replace(/−/g, ' menos ').replace(/❓/g, ' cuánto ')); };
  const cerrar = () => document.querySelectorAll('.mt-opt').forEach(b => { b.disabled = true; if (b.dataset.o === q.c) b.classList.add('ok'); });
  const fallo = (titulo) => {
    cerrar(); const n = $('#mt-nose'); if (n) n.remove();
    $('#mt-fb').innerHTML = `<div class="mt-exp">${esc(titulo)}<br>${esc(q.exp || '')}<br>La respuesta es <b>${esc(q.c)}</b>.</div><button class="btn mt-big" id="mt-sigo">ENTENDÍ, SIGO ➜</button>`;
    $('#mt-sigo').onclick = () => { mtSon('tap'); o.sigue(false); };
    $('#mt-sigo').scrollIntoView({ block: 'nearest' });
  };
  document.querySelectorAll('.mt-opt').forEach(b => b.onclick = () => {
    if (b.dataset.o === q.c){
      cerrar(); mtSon('ok'); if (typeof vibrar === 'function') vibrar(30);
      $('#mt-fb').innerHTML = `<p style="text-align:center;font-weight:800;font-size:20px;color:var(--lime);margin-top:14px">${mtDe(['¡Correcto! 🎉', '¡Eso es! 💪', '¡Muy bien! ⭐', '¡Lo lograste! 🙌'])}</p>`;
      if (o.alAcertar) o.alAcertar();
      setTimeout(() => o.sigue(true), 1100);
    } else { b.classList.add('bad'); mtSon('mal'); fallo('Casi. Mira cómo se hace:'); }
  });
  if (o.noSe) $('#mt-nose').onclick = () => fallo('No pasa nada, para eso estamos. Mira cómo se hace:');
  if (typeof profeContexto === 'function') profeContexto({ titulo: o.titulo, explica: 'Lee la pregunta con calma. No hay reloj. Toca la respuesta que creas correcta.', voz: q.p, autoVoz: q.p, pistas: [q.exp ? 'Pista: ' + String(q.exp).split('.')[0] + '.' : 'Léela otra vez despacio.'] });
}

/* ---------- diagnóstico ---------- */
function matesDiagIntro(){
  $('#mates-body').innerHTML = `
    <div class="mt-card" style="text-align:center">
      <div style="font-size:64px">🧭</div>
      <div class="bungee" style="font-size:20px;color:var(--cyan);margin-top:6px">DESCUBRE TU NIVEL</div>
      <p style="font-weight:600;font-size:18px;line-height:1.5;margin-top:10px">${esc(state.nino.nombre)}, te voy a hacer unas preguntas para saber por dónde empezar.</p>
      <p style="font-weight:600;font-size:17px;line-height:1.5;margin-top:10px;color:var(--muted)">No es un examen y no tiene nota. No hay reloj. Si algo no lo sabes, toca <b>"No sé todavía"</b> y listo.</p>
      <button class="btn mt-big" id="mt-diag">¡LISTO, EMPECEMOS! ▶</button>
    </div>`;
  $('#mt-diag').onclick = () => { mtSon('abrir'); MT.diag = { i: 0, fallas: 0, res: {} }; matesDiagPaso(); };
}
function matesDiagPaso(){
  const D = MT.diag;
  if (D.i >= MATES.length || D.fallas >= 3) return matesDiagFin();
  const h = MATES[D.i]; D.q = h.gen();
  mtPregunta(D.q, { titulo: 'DESCUBRE TU NIVEL', paso: `${D.i + 1} DE ${MATES.length}`, pct: D.i / MATES.length * 100, noSe: true,
    sigue: (ok) => { D.res[h.id] = ok; D.fallas = ok ? 0 : D.fallas + 1; D.i++; matesDiagPaso(); } });
}
async function matesDiagFin(){
  const D = MT.diag, d = mtGet();
  let ok = 0;
  MATES.forEach(h => { if (D.res[h.id]){ ok++; d.hab[h.id] = { n: 2, ok: 1, tot: 1 }; } else if (!d.hab[h.id]) d.hab[h.id] = { n: 0, ok: 0, tot: h.id in D.res ? 1 : 0 }; });
  d.diag = hoy(); mtSet(d);
  const tema = mtTemaHoy(d);
  try { await sb.from('progreso_estudio').insert({ nino_id: state.nino.id, leccion: 'mate:diagnostico', puntaje: ok, total: Object.keys(D.res).length, fecha: hoy(), notas: MATES.map(h => `${h.id in D.res ? (D.res[h.id] ? '✔' : '✘') : '·'} ${h.t}`).join('\n').slice(0, 1500) }); } catch(e){ console.error(e); }
  $('#mates-body').innerHTML = `
    <div class="mt-card" style="text-align:center">
      <div style="font-size:64px">🗺️</div>
      <div class="bungee" style="font-size:20px;color:var(--lime);margin-top:6px">¡YA SÉ POR DÓNDE EMPEZAR!</div>
      <p style="font-weight:600;font-size:18px;line-height:1.5;margin-top:10px">Gracias por tu esfuerzo. Vamos a empezar por:</p>
      <p style="font-weight:800;font-size:22px;margin-top:8px">${tema.e} ${esc(tema.t)}</p>
      <p style="font-weight:600;color:var(--muted);margin-top:8px">Un paso a la vez. Cada día un poquito.</p>
      <button class="btn mt-big" id="mt-ini">VER MI MAPA ➜</button>
    </div>`;
  if (typeof lanzarConfetti === 'function') lanzarConfetti('#B8FF3D');
  $('#mt-ini').onclick = matesInicio;
}

/* ---------- sesión diaria: calentamiento → tema → jefe ---------- */
function matesSesion(temaId){
  const d = mtGet(), tema = mtHab(temaId) || mtTemaHoy(d);
  const sabidas = MATES.filter(h => h !== tema && mtNivel(d, h.id) >= 1);
  const repaso = sabidas.length ? sabidas : [MATES[Math.max(0, MATES.indexOf(tema) - 1)]];
  const cola = [];
  for (let i = 0; i < 3; i++) cola.push({ r: 'cal', h: mtDe(repaso) });
  for (let i = 0; i < 6; i++) cola.push({ r: 'tema', h: tema });
  [tema, mtDe(repaso), tema, mtDe(repaso)].forEach(h => cola.push({ r: 'jefe', h }));
  MT.s = { tema, cola, i: 0, ok: { cal: 0, tema: 0, jefe: 0 }, tot: { cal: 3, tema: 6, jefe: 4 }, ronda: null, vida: 4 };
  matesPaso();
}
function matesPaso(){
  const S = MT.s;
  if (S.i >= S.cola.length) return matesFin();
  const it = S.cola[S.i];
  if (it.r !== S.ronda){ S.ronda = it.r; return matesIntermedio(it.r); }
  it.q = it.q || it.h.gen();
  const J = mtJefe();
  const tit = { cal: '🔥 CALENTAMIENTO', tema: `${S.tema.e} TEMA DEL DÍA`, jefe: `${J.e} JEFE FINAL` }[it.r];
  mtPregunta(it.q, { titulo: tit, paso: `${S.i + 1} DE ${S.cola.length}`, pct: S.i / S.cola.length * 100,
    arriba: it.r === 'jefe' ? `<div class="mt-jefe" id="mt-jefe">${J.e}</div><p style="text-align:center;font-size:22px;margin-top:4px">${'❤️'.repeat(S.vida)}${'🖤'.repeat(4 - S.vida)}</p>` : '',
    alAcertar: () => { if (it.r === 'jefe'){ S.vida = Math.max(0, S.vida - 1); const j = $('#mt-jefe'); if (j) j.classList.add('golpe'); } },
    sigue: (ok) => {
      if (!it.extra){ if (ok) S.ok[it.r]++; }
      if (!ok && it.r === 'tema' && !it.extra){   // lo que falló vuelve una vez, con otros números
        const fin = S.cola.findIndex(x => x.r === 'jefe');
        S.cola.splice(fin, 0, { r: 'tema', h: it.h, extra: true });
      }
      S.i++; matesPaso();
    } });
}
function matesIntermedio(r){
  const S = MT.s, J = mtJefe(), h = S.tema;
  let html;
  if (r === 'cal') html = `<div style="font-size:64px">🔥</div><div class="bungee" style="font-size:20px;color:var(--amber);margin-top:6px">CALENTAMIENTO</div>
    <p style="font-weight:600;font-size:18px;line-height:1.5;margin-top:10px">Tres preguntas de cosas que ya has visto, para despertar el cerebro.</p>`;
  else if (r === 'tema') html = `<div style="font-size:64px">${h.e}</div><div class="bungee" style="font-size:20px;color:var(--cyan);margin-top:6px">${esc(h.t.toUpperCase())}</div>
    <div style="text-align:left"><div class="section-h" style="--c:var(--lime);margin:16px 0 0">💡 El truco</div>
    <ul class="mt-truco">${h.truco.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="mt-ej"><b>Ejemplo:</b><br>${esc(h.ej)}</div></div>
    <button class="mt-voz" id="mt-voz2" style="margin-top:14px">🔊 Léemelo</button>`;
  else html = `<div class="mt-jefe">${J.e}</div><div class="bungee" style="font-size:20px;color:var(--pink);margin-top:10px">¡JEFE FINAL!</div>
    <p style="font-weight:600;font-size:18px;line-height:1.5;margin-top:10px">Apareció ${esc(J.n)} y ${esc(J.h)}. Cada respuesta correcta le quita un corazón.</p>
    <p style="font-size:26px;margin-top:8px">❤️❤️❤️❤️</p>`;
  $('#mates-body').innerHTML = `<div class="mt-card" style="text-align:center">${html}<button class="btn mt-big" id="mt-ya">${r === 'tema' ? 'YA ENTENDÍ, A PRACTICAR ▶' : r === 'jefe' ? '¡A PELEAR! ⚔️' : '¡VAMOS! ▶'}</button></div>`;
  window.scrollTo({ top: 0 });
  const voz = `${h.t}. ${h.truco.join(' ')} Ejemplo: ${h.ej.replace(/×/g, ' por ').replace(/÷/g, ' dividido ').replace(/−/g, ' menos ').replace(/→/g, ', ')}`;
  if (r === 'tema'){ $('#mt-voz2').onclick = () => { if (typeof profeHablar === 'function') profeHablar(voz); }; }
  if (typeof profeContexto === 'function') profeContexto(r === 'tema' ? { titulo: h.t, explica: h.truco.join('\n') + '\n\nEjemplo: ' + h.ej, voz, pistas: ['Lee el truco despacio, dos veces.', 'Mira el ejemplo paso a paso.'] } : { titulo: 'Misión Mates', explica: 'Toca el botón para seguir.', pistas: [] });
  $('#mt-ya').onclick = () => { mtSon(r === 'jefe' ? 'abrir' : 'pop'); matesPaso(); };
}
async function matesFin(){
  const S = MT.s, d = mtGet(), h = S.tema, J = mtJefe();
  const antes = mtNivel(d, h.id), sube = S.ok.tema >= 5 && antes < 3;
  const reg = d.hab[h.id] || { n: 0, ok: 0, tot: 0 };
  reg.ok += S.ok.tema; reg.tot += S.tot.tema; if (sube) reg.n = antes + 1;
  d.hab[h.id] = reg;
  const totOk = S.ok.cal + S.ok.tema + S.ok.jefe, tot = S.tot.cal + S.tot.tema + S.tot.jefe;
  const hoyReg = d.dias[hoy()] || { ok: 0, tot: 0, ses: 0 };
  d.dias[hoy()] = { ok: hoyReg.ok + totOk, tot: hoyReg.tot + tot, ses: hoyReg.ses + 1 };
  const viejos = Object.keys(d.dias).sort(); while (viejos.length > 120) delete d.dias[viejos.shift()];
  mtSet(d);
  const gano = S.vida <= 1, r = mtRacha(d);
  try { const { error } = await sb.from('progreso_estudio').insert({ nino_id: state.nino.id, leccion: 'mate:' + h.id, puntaje: S.ok.tema, total: S.tot.tema, fecha: hoy(),
    notas: `Calentamiento ${S.ok.cal}/3 · Tema ${S.ok.tema}/6 · Jefe ${S.ok.jefe}/4 · Nivel ${mtNivel(d, h.id)}/3` }); if (error) console.error(error); } catch(e){ console.error(e); }
  $('#mates-body').innerHTML = `
    <div class="mt-card" style="text-align:center">
      <div style="font-size:70px">${gano ? '🏆' : '💪'}</div>
      <div class="bungee" style="font-size:22px;color:var(--lime);margin:8px 0">${gano ? `¡VENCISTE A ${esc(J.n.toUpperCase())}!` : '¡ENTRENAMIENTO TERMINADO!'}</div>
      ${gano ? '' : `<p style="font-weight:600;color:var(--muted)">${esc(J.n[0].toUpperCase() + J.n.slice(1))} se escapó esta vez. Mañana hay revancha.</p>`}
      <p style="font-weight:700;font-size:18px;margin-top:10px">Acertaste ${totOk} de ${tot}</p>
      <p style="font-weight:700;font-size:18px;margin-top:10px">${h.e} ${esc(h.t)}<br><span style="font-size:26px">${mtEstrellas(mtNivel(d, h.id))}</span></p>
      <p style="font-weight:600;color:var(--muted);margin-top:8px">${sube ? (mtNivel(d, h.id) >= 3 ? '¡Tema dominado! Mañana pasas al siguiente.' : '¡Ganaste una estrella nueva!') : mtNivel(d, h.id) >= 3 ? 'Este tema ya lo dominas. ¡Qué orgullo!' : 'Mañana lo repasamos con números nuevos. Vas mejorando.'}</p>
      <p style="font-weight:700;font-size:18px;margin-top:12px;color:var(--amber)">🔥 Racha: ${r} ${r === 1 ? 'día' : 'días'}</p>
      <button class="btn mt-big" id="mt-fin">VOLVER A MI MAPA</button>
    </div>`;
  window.scrollTo({ top: 0 });
  mtSon('nivel'); if (typeof lanzarConfetti === 'function') lanzarConfetti('#ffd60a');
  if (typeof profeContexto === 'function') profeContexto({ titulo: 'Misión Mates', explica: 'Terminaste por hoy. ¡Buen trabajo!', pistas: [] });
  $('#mt-fin').onclick = matesInicio;
}

/* ---------- panel de Daniel ---------- */
async function renderPanelMates(){
  let filas = [], estados = [];
  const desde = new Date(); desde.setDate(desde.getDate() - 13);
  try {
    const [a, b] = await Promise.all([
      sb.from('progreso_estudio').select('nino_id,leccion,puntaje,total,fecha,created_at').like('leccion', 'mate:%').gte('fecha', desde.toLocaleDateString('en-CA')).order('created_at', { ascending: false }).limit(400),
      sb.from('estado_app').select('nino_id,clave,valor').like('clave', 'mates_%'),
    ]);
    filas = a.data || []; estados = b.data || [];
  } catch(e){ console.error(e); }
  const bloques = state.ninos.map(n => {
    const mine = filas.filter(f => f.nino_id === n.id && f.leccion !== 'mate:diagnostico');
    let d = {}; try { d = JSON.parse((estados.find(x => x.nino_id === n.id && x.clave === mtKey(n.id)) || {}).valor || '{}'); } catch(e){}
    const hab = d.hab || {};
    const dias = [...Array(7)].map((_, i) => { const f = new Date(); f.setDate(f.getDate() - (6 - i)); const k = f.toLocaleDateString('en-CA'); return { k, dia: f.getDate(), n: mine.filter(x => x.fecha === k).length }; });
    const activos = dias.filter(x => x.n).length;
    const ok = mine.reduce((s, x) => s + (x.puntaje || 0), 0), tot = mine.reduce((s, x) => s + (x.total || 0), 0);
    const flojos = MATES.filter(h => { const m = mine.filter(x => x.leccion === 'mate:' + h.id); const t = m.reduce((s, x) => s + x.total, 0); return t >= 6 && m.reduce((s, x) => s + x.puntaje, 0) / t < 0.7; });
    const dominadas = MATES.filter(h => (hab[h.id] || {}).n >= 3).length;
    const tema = MATES.find(h => ((hab[h.id] || {}).n || 0) < 3);
    return `<div style="margin-top:12px"><b style="color:${esc(n.color)}">${esc(n.avatar)} ${esc(n.nombre)}</b>
      ${!d.diag ? '<div style="font-size:14px;margin-top:4px;color:var(--pink);font-weight:600">Todavía no hace el diagnóstico.</div>' : `
      <div style="font-size:14px;margin-top:4px">${activos}/7 días entrenados · ${tot ? Math.round(ok / tot * 100) + '% de aciertos en el tema del día (14 días)' : 'sin sesiones aún'}</div>
      <div class="heat" style="margin-top:6px">${dias.map(x => `<div style="background:${esc(n.color)}${x.n ? 'cc' : '10'}" title="${x.k}: ${x.n} sesiones">${x.dia}</div>`).join('')}</div>
      <div style="font-size:14px;margin-top:8px">⭐ ${dominadas}/${MATES.length} temas dominados${tema ? ` · va en: <b>${esc(tema.t)}</b>` : ''}</div>
      ${flojos.length ? `<div style="font-size:14px;margin-top:4px;color:var(--amber);font-weight:600">Le cuesta: ${flojos.map(h => esc(h.t)).join(', ')}</div>` : ''}
      <div style="font-family:var(--m);font-size:12px;color:var(--muted);margin-top:6px;line-height:1.7">${MATES.map(h => `${h.e} ${mtEstrellas((hab[h.id] || {}).n || 0)}`).join(' &nbsp; ')}</div>`}
    </div>`;
  }).join('');
  return `<div class="panel-card" style="border-color:#B8FF3D88"><div class="section-h" style="--c:var(--lime);margin-top:0">// Misión Mates</div>${bloques}
    <p style="color:var(--muted);font-size:12px;margin-top:10px">Un tema se domina con 3 estrellas: cada estrella es una sesión con 5 o 6 aciertos de 6.</p></div>`;
}
