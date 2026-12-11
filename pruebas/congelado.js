/* v28: la app no debe congelarse si la pantalla de misiones se pinta dos veces mientras
   los paquetes de retos aún están cargando (pasaba en celulares lentos). */
const lib = require('./lib');
(async () => {
  const { srv, b, port } = await lib.start(); const errs = [];
  const pg = await lib.page(b, port, 'Frank', errs);
  await pg.evaluate(() => {
    const orig = window.__db;
    window.__db = (t, f) => t === 'contenido' ? new Promise(r => setTimeout(() => r({ data: [], error: null }), 1500)) : orig(t, f);
    if (!state.misiones.some(m => m.nombre === R_MISION)) state.misiones.push({ id: 9, nombre: R_MISION, emoji: '🎯', xp: 20, activa: true, dias: [0,1,2,3,4,5,6], orden: 4 });
    RP.lista = null; RP.cargando = false; RP.promesa = null;
    renderPlay(); renderPlay(); renderPlay();
  });
  const t0 = Date.now();
  const vivo = await Promise.race([pg.evaluate(() => new Promise(r => setTimeout(() => r(true), 100))), new Promise(r => setTimeout(() => r(false), 5000))]);
  if (!vivo) errs.push('FALLA la página quedó congelada');
  await pg.waitForTimeout(2500);
  const lista = await pg.evaluate(() => Array.isArray(RP.lista)).catch(() => false);
  if (!lista) errs.push('FALLA los paquetes nunca terminaron de cargar');
  const malos = errs.filter(e => !e.includes('ERR_FAILED'));
  console.log('congelado: ' + (Date.now() - t0) + ' ms' + (malos.length ? '\n' + malos.join('\n') : ' OK'));
  await b.close(); srv.close(); process.exit(0);
})();
