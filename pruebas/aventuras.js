/* Aventuras de la semana: entrada, racha y premio, reto creativo, mini-clases con quiz, dúo y panel */
const lib = require('./lib');
const { NINOS } = lib;
(async () => {
  const { srv, b, port } = await lib.start(); const errs = []; const log = [];
  for (const nombre of ['Frank', 'Valentina']) {
    const pg = await lib.page(b, port, nombre, errs);
    const sleep = ms => pg.waitForTimeout(ms);
    const yo = NINOS.find(n => n.nombre === nombre).id, otro = NINOS.find(n => n.nombre !== nombre).id;
    // base simulada: premio de 3 días, el otro ya hizo una misión dúo, inserciones registradas
    await pg.evaluate(({ yo, otro }) => {
      window.__ins = [];
      window.__rpc = [];
      const m = state.misiones.length ? state.misiones : (state.misiones = [{ id: 1, nombre: 'Bañarse', xp: 10, activa: true, dias: null }]);
      const d = new Date(), f = i => { const x = new Date(d); x.setDate(x.getDate() - i); return x.toLocaleDateString('en-CA'); };
      state.completados = [0, 1, 2].flatMap(i => m.map(mm => ({ id: i * 100 + mm.id, nino_id: yo, mision_id: mm.id, fecha: f(i), created_at: f(i) + 'T10:00:00' })));
      const sem = avSemana(), duo = avDuoSemana();
      const orig = window.__db;
      window.__db = (t, filt) => {
        if (t === 'premio_racha') return { data: { nino_id: yo, premio: 'Salida a comer helado', dias: 3 }, error: null };
        if (t === 'duo_avance') return { data: [{ mision: duo[0].t, nino_id: otro, created_at: sem }], error: null };
        return orig(t, filt);
      };
      const from = sb.from.bind(sb);
      sb.from = (t) => { const q = from(t); const ins = q.insert; q.insert = (row) => { window.__ins.push([t, row]); return q; }; return q; };
      sb.rpc = async (n, a) => { window.__rpc.push([n, a]); return { data: n === 'reclamar_premio' ? 'ok' : n === 'racha_premio' ? 2 : 'ok', error: null }; };
      AV.nino = null; renderPlay();
    }, { yo, otro });
    await sleep(500);
    if (!await pg.$('#aventuras-entry .av-hub')) log.push(nombre + ': no se ve el hub de aventuras');
    // 1) premio: 3 días seguidos -> reclamar
    await pg.click('[data-av="premio"]'); await sleep(150);
    if (!/helado/.test(await pg.innerText('#aventuras-body'))) log.push(nombre + ': no muestra el premio');
    if (!await pg.$('#av-reclamar')) log.push(nombre + ': no deja reclamar con la racha completa');
    else { await pg.click('#av-reclamar'); await sleep(300); if (!await pg.evaluate(() => __rpc.some(r => r[0] === 'reclamar_premio'))) log.push(nombre + ': no llamó reclamar_premio'); }
    // 2) mini-clase: ver y aprobar con 3 buenas
    await pg.evaluate(() => aventurasAbrir('videos')); await sleep(100);
    const clases = await pg.$$('.av-clase:not([disabled])');
    if (clases.length !== 1) log.push(nombre + ': debería abrir solo la primera clase, abre ' + clases.length);
    await clases[0].click(); await sleep(100);
    if (!await pg.$('.av-video iframe[src*="youtube-nocookie.com/embed/"]')) log.push(nombre + ': no hay video');
    await pg.click('#av-quiz');
    for (let i = 0; i < 3; i++) { await pg.click('.av-o[data-k="0"]'); await sleep(50); await pg.click('#av-sig'); await sleep(80); }
    await sleep(200);
    if (!/APROBADA/i.test(await pg.innerText('#aventuras-body'))) log.push(nombre + ': no aprobó con 3 de 3');
    const ins = await pg.evaluate(() => __ins.map(x => x[0] + ':' + (x[1].leccion || x[1].ref || x[1].mision || '')));
    if (!ins.some(x => /^progreso_estudio:video:/.test(x))) log.push(nombre + ': no guardó progreso video');
    if (!ins.some(x => /^bonos:video:/.test(x))) log.push(nombre + ': no dio bono por la clase');
    if (await pg.evaluate(() => state.bonosXp) < 25) log.push(nombre + ': bonosXp no subió');
    // quiz con 1 de 3 no aprueba
    await pg.evaluate(() => { const c = avPerfil().clases[1]; avQuiz(c, 0, 0); });
    for (let i = 0; i < 3; i++) { await pg.click(i === 0 ? '.av-o[data-k="0"]' : '.av-o[data-k="1"]'); await sleep(50); await pg.click('#av-sig'); await sleep(80); }
    await sleep(150);
    if (!/CASI/i.test(await pg.innerText('#aventuras-body'))) log.push(nombre + ': aprobó con 1 de 3');
    // 3) dúo: el otro ya hizo la primera -> marcar mi parte cobra bono
    await pg.evaluate(() => aventurasAbrir('duo')); await sleep(100);
    if (!/ya lo hizo/i.test(await pg.innerText('#aventuras-body'))) log.push(nombre + ': no avisa que el otro ya hizo su parte');
    await pg.click('[data-duo]'); await sleep(300);
    const ins2 = await pg.evaluate(() => __ins.map(x => x[0] + ':' + (x[1].ref || x[1].mision || '')));
    if (!ins2.some(x => /^duo_avance:/.test(x))) log.push(nombre + ': no guardó la parte del dúo');
    if (!ins2.some(x => /^bonos:duo:/.test(x))) log.push(nombre + ': no cobró el bono dúo');
    // 4) reto creativo: dos opciones, entregar con foto
    await pg.evaluate(() => aventurasAbrir('reto')); await sleep(100);
    if ((await pg.$$('.av-op')).length !== 2) log.push(nombre + ': el reto no muestra 2 opciones');
    await pg.click('.av-op:nth-of-type(2)').catch(() => {});
    await pg.setInputFiles('#av-file', { name: 'r.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') });
    await sleep(100);
    await pg.click('#av-enviar'); await sleep(500);
    if (!await pg.evaluate(() => __rpc.some(r => r[0] === 'entregar_reto' && r[1].p_foto))) log.push(nombre + ': no entregó el reto');
    await pg.close();
  }
  // panel
  const pg = await lib.page(b, port, 'Frank', errs);
  await pg.evaluate(() => { state.pin = '1234'; sb.rpc = async () => ({ data: 0, error: null }); });
  const html = await pg.evaluate(async () => { const h = await renderPanelAventuras(); document.body.insertAdjacentHTML('beforeend', '<div id="pp">' + h + '</div>'); panelAventurasEventos(); return h; });
  if (!/premios por racha/.test(html) || (await pg.$$('[data-pr-g]')).length !== 2) log.push('panel: falta la sección de premios');
  // contenido: cada clase tiene 3 preguntas con 4 opciones y video de 11 caracteres
  const { AV_VIDEOS, AV_RETOS, AV_DUO } = require('../aventuras.js');
  for (const p of Object.values(AV_VIDEOS)) for (const c of p.clases) {
    if (!/^[\w-]{11}$/.test(c.yt)) log.push('video raro ' + c.id);
    if (c.q.length !== 3 || c.q.some(q => q.o.length !== 4 || new Set(q.o).size !== 4)) log.push('quiz raro ' + c.id);
  }
  if (Object.values(AV_RETOS).some(l => l.length < 6) || AV_DUO.length < 6) log.push('bancos muy cortos');
  console.log('aventuras', log.length ? 'FALLA ' + log.join('; ') : 'ok'); console.log('errs', errs.filter(e => !e.includes('ERR_FAILED')));
  await b.close(); srv.close();
})();
