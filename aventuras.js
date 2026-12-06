/* ============================================================
   AVENTURAS DE LA SEMANA · v23
   1) Racha con premio real: Daniel define el premio en su panel; con N días seguidos cumpliendo
      (al menos la mitad de las misiones del día) el niño lo reclama y a Daniel le llega el aviso.
   2) Reto creativo semanal: dos opciones por semana, se entrega con foto y Daniel da 1 a 3 estrellas
      (30 monedas por estrella). El niño ve las estrellas y el comentario de Daniel.
   3) Mini-clases en video (en español): Frank aprende a programar videojuegos con bloques (Scratch)
      y Valentina aprende inglés con Mr. Pea. Video + quiz de 3 preguntas; aprobar da 25 monedas.
   4) Modo dúo: 3 misiones por semana que solo se ganan si los dos hacen su parte (40 monedas a cada uno).
   Tablas: bonos, retos_entregas, premio_racha, premios_ganados, duo_avance, avisos_push (sql/v23-aventuras.sql).
   Depende de index.html: state, sb, $, esc, toast, hoy, show, renderPlay, lanzarConfetti, vibrar, subirPrueba;
   de mundo.js: lunesDe, fechaLocal, sonido; de profe.js (opcional): profeHablar, profeParar, profeContexto.
   ============================================================ */

/* ---------------- CONTENIDO: mini-clases en video ---------------- */
// Videos verificados el 5 dic 2026: existen, están en español y se pueden ver dentro de la app.
const AV_VIDEOS = {
  Frank: {
    titulo: 'Crea tus videojuegos', e: '🎮', color: '#22E4FF',
    sub: 'Aprende a programar juegos con bloques en Scratch. Es como armar fichas de Lego.',
    clases: [
      { id: 'f1', e: '🐱', t: 'Personajes y escenario', yt: 'GLmz8hokjWI', canal: 'Hack Kids',
        q: [
          { q: 'En Scratch, a los personajes se les llama…', o: ['Objetos (sprites)', 'Fondos', 'Cables', 'Botones'], e: 'Los personajes se llaman objetos o sprites.' },
          { q: 'El lugar donde pasa el juego se llama…', o: ['Escenario', 'Teclado', 'Variable', 'Mouse'], e: 'El escenario es el fondo donde se mueven los personajes.' },
          { q: 'En Scratch se programa…', o: ['Juntando bloques', 'Escribiendo cartas', 'Con un control', 'Con tijeras'], e: 'Los bloques encajan como fichas de Lego.' },
        ], hazlo: 'Pide permiso y abre scratch.mit.edu. Cambia el fondo y agrega un personaje nuevo.' },
      { id: 'f2', e: '🏃', t: 'Mover al personaje', yt: 'esMMI0tHwWo', canal: 'Hack Kids',
        q: [
          { q: 'Para que el gato camine usas el bloque…', o: ['Mover 10 pasos', 'Decir hola', 'Cambiar color', 'Detener todo'], e: '"Mover 10 pasos" lo hace caminar.' },
          { q: '¿Qué bloque arranca el juego?', o: ['Al hacer clic en la bandera verde', 'Esperar 1 segundo', 'Cambiar fondo', 'Tocar sonido'], e: 'La bandera verde es el botón de inicio.' },
          { q: 'Si el gato se sale de la pantalla, usas…', o: ['Rebotar si toca un borde', 'Borrar el juego', 'Apagar el celular', 'Mover 0 pasos'], e: 'Así el gato rebota y vuelve.' },
        ], hazlo: 'Haz que tu personaje camine y rebote en los bordes.' },
      { id: 'f3', e: '🔁', t: 'Repetir y esperar', yt: 'gcQqYYGZ3sM', canal: 'Hack Kids',
        q: [
          { q: 'El bloque "por siempre" sirve para…', o: ['Repetir sin parar', 'Hacerlo una vez', 'Borrar al gato', 'Cambiar el fondo'], e: '"Por siempre" repite y repite.' },
          { q: '"Repetir 10" hace que algo pase…', o: ['10 veces', '1 vez', 'Nunca', '100 veces'], e: 'Repite exactamente 10 veces.' },
          { q: '"Esperar 1 segundo" sirve para…', o: ['Hacer una pausa', 'Ir más rápido', 'Guardar el juego', 'Saltar'], e: 'Es una pausa corta.' },
        ], hazlo: 'Haz que tu personaje salte 5 veces usando "repetir".' },
      { id: 'f4', e: '🔀', t: 'Si pasa algo, entonces…', yt: 'q4bH61V0V_w', canal: 'Genios Nativos',
        q: [
          { q: '"Si toca al enemigo, entonces pierde". Esto es un…', o: ['Condicional', 'Fondo', 'Sonido', 'Disfraz'], e: 'Un condicional decide qué pasa según algo.' },
          { q: 'Un condicional hace una pregunta que se responde con…', o: ['Sí o no', 'Un dibujo', 'Música', 'Un número de teléfono'], e: 'Sí o no: verdadero o falso.' },
          { q: 'Para ganar un punto al tocar una moneda usas…', o: ['Si toca moneda, sumar punto', 'Por siempre dormir', 'Cambiar fondo', 'Detener todo'], e: '¡Así funcionan las monedas de los juegos!' },
        ], hazlo: 'Haz que tu personaje diga "¡Auch!" si toca el borde.' },
      { id: 'f5', e: '🧮', t: 'Puntos con variables', yt: 'I2XxcGw2_YU', canal: 'Hack Kids',
        q: [
          { q: 'Una variable es como…', o: ['Una cajita que guarda un número', 'Un personaje', 'Un fondo', 'Un sonido'], e: 'Guarda un dato, por ejemplo los puntos.' },
          { q: 'Para contar los puntos creas una variable llamada…', o: ['Puntos', 'Gato', 'Bandera', 'Fondo'], e: 'El nombre dice qué guarda.' },
          { q: '"Cambiar puntos en 1" hace que los puntos…', o: ['Suban 1', 'Bajen a 0', 'Desaparezcan', 'Se dupliquen'], e: 'Suma 1 cada vez.' },
        ], hazlo: 'Crea la variable "Puntos" y súmale 1 cada vez que toques al gato.' },
      { id: 'f6', e: '🏓', t: 'Tu primer juego completo', yt: 'lP46AP1FRtY', canal: 'Profe K',
        q: [
          { q: 'En "atrapa la pelota", para que la pelota baje usas…', o: ['Cambiar y en -5', 'Decir hola', 'Tocar sonido', 'Cambiar fondo'], e: 'Restar a "y" lo hace bajar.' },
          { q: 'Cuando la raqueta toca la pelota, debe…', o: ['Sumar un punto', 'Apagarse', 'Borrar todo', 'Cambiar de idioma'], e: '¡Punto para ti!' },
          { q: 'Para mover la raqueta con el teclado usas…', o: ['Al presionar tecla flecha', 'Esperar 10 segundos', 'Clic en el fondo', 'Por siempre dormir'], e: 'Las flechas mueven la raqueta.' },
        ], hazlo: 'Termina tu juego y muéstraselo a Daniel. ¡Eres programador de videojuegos!' },
    ],
  },
  Valentina: {
    titulo: 'Inglés con Mr. Pea', e: '🌸', color: '#FF3D8B',
    sub: 'Clases cortas de inglés explicadas en español, con dibujos y ejemplos.',
    clases: [
      { id: 'v1', e: '👋', t: 'Saludar y presentarte', yt: '08WtLzBwZSQ', canal: 'Inglés para niños con Mr Pea',
        q: [
          { q: '"Hello" significa…', o: ['Hola', 'Adiós', 'Gracias', 'Perdón'], e: 'Hello = Hola.', voz: 'Hello' },
          { q: 'Para decir tu nombre dices…', o: ['My name is Valentina', 'I am hungry', 'Good night', 'Thank you'], e: 'My name is… = Mi nombre es…', voz: 'My name is Valentina' },
          { q: '"Nice to meet you" significa…', o: ['Mucho gusto', 'Buenas noches', '¿Cómo estás?', 'Hasta mañana'], e: 'Se dice al conocer a alguien.', voz: 'Nice to meet you' },
        ], hazlo: 'Dibuja a tu personaje favorito saludando y escribe: "Hello! My name is…".' },
      { id: 'v2', e: '🎨', t: 'Colores y formas', yt: 'jB6pDxseEQA', canal: 'Inglés para niños con Mr Pea',
        q: [
          { q: '"Pink" es el color…', o: ['Rosado', 'Azul', 'Verde', 'Negro'], e: 'Pink = rosado.', voz: 'Pink' },
          { q: '"Circle" es un…', o: ['Círculo', 'Cuadrado', 'Triángulo', 'Corazón'], e: 'Circle = círculo.', voz: 'Circle' },
          { q: 'Un vestido morado en inglés es…', o: ['A purple dress', 'A red shoe', 'A blue cat', 'A green star'], e: 'Purple = morado, dress = vestido.', voz: 'A purple dress' },
        ], hazlo: 'Dibuja un vestido con 3 colores y escribe sus nombres en inglés.' },
      { id: 'v3', e: '👗', t: 'La ropa (clothes)', yt: '48lzhhtROVo', yt2: '8lP3zfUaU14', canal: 'Inglés para niños con Mr Pea',
        q: [
          { q: '"Dress" es…', o: ['Vestido', 'Zapato', 'Gorra', 'Media'], e: 'Dress = vestido.', voz: 'Dress' },
          { q: '"Shoes" son…', o: ['Zapatos', 'Camisas', 'Faldas', 'Gafas'], e: 'Shoes = zapatos.', voz: 'Shoes' },
          { q: '"Skirt" es…', o: ['Falda', 'Chaqueta', 'Pantalón', 'Bufanda'], e: 'Skirt = falda.', voz: 'Skirt' },
        ], hazlo: 'Diseña un outfit y escribe el nombre de cada prenda en inglés.' },
      { id: 'v4', e: '👨‍👩‍👧‍👦', t: 'La familia', yt: '7dcyMkzxL0g', canal: 'Inglés para niños con Mr Pea',
        q: [
          { q: '"Brother" es…', o: ['Hermano', 'Papá', 'Tía', 'Abuela'], e: 'Brother = hermano.', voz: 'Brother' },
          { q: '"Sister" es…', o: ['Hermana', 'Mamá', 'Prima', 'Amiga'], e: 'Sister = hermana.', voz: 'Sister' },
          { q: '¿Cómo dices "Frank es mi hermano"?', o: ['Frank is my brother', 'Frank is my sister', 'Frank is a dress', 'Frank is pink'], e: 'My brother = mi hermano.', voz: 'Frank is my brother' },
        ], hazlo: 'Dibuja a tu familia y escribe quién es cada uno en inglés (brother, mother…).' },
      { id: 'v5', e: '⏰', t: 'Tu rutina del día', yt: '6j3r452hbUA', canal: 'Inglés para niños con Mr Pea',
        q: [
          { q: '"I wake up" significa…', o: ['Me despierto', 'Me duermo', 'Como', 'Juego'], e: 'Wake up = despertarse.', voz: 'I wake up' },
          { q: '"I brush my teeth" significa…', o: ['Me cepillo los dientes', 'Me baño', 'Me visto', 'Leo'], e: 'Brush = cepillar, teeth = dientes.', voz: 'I brush my teeth' },
          { q: '"I go to school" significa…', o: ['Voy al colegio', 'Voy al parque', 'Voy a dormir', 'Voy a cocinar'], e: 'School = colegio.', voz: 'I go to school' },
        ], hazlo: 'Dibuja 3 partes de tu día y escribe la frase en inglés debajo de cada una.' },
      { id: 'v6', e: '✨', t: 'Lo que puedo hacer (can)', yt: 'EAFQ9Pj_hSM', canal: 'Inglés para niños con Mr Pea',
        q: [
          { q: '"I can draw" significa…', o: ['Yo puedo dibujar', 'Yo no puedo bailar', 'Yo como', 'Yo duermo'], e: 'Can = poder.', voz: 'I can draw' },
          { q: '"I can\'t fly" significa…', o: ['Yo no puedo volar', 'Yo puedo volar', 'Yo vuelo mañana', 'Yo quiero volar'], e: "Can't = no puedo.", voz: "I can't fly" },
          { q: '¿Cómo dices "Yo puedo diseñar ropa"?', o: ['I can design clothes', "I can't design clothes", 'I am clothes', 'Clothes can I'], e: '¡Como una diseñadora de moda!', voz: 'I can design clothes' },
        ], hazlo: 'Escribe 3 cosas que sabes hacer en inglés: "I can draw…".' },
    ],
  },
};

/* ---------------- CONTENIDO: retos creativos (2 opciones por semana) ---------------- */
const AV_RETOS = {
  Frank: [
    { id: 'nivel', e: '🗺️', t: 'Diseña un nivel de videojuego', pasos: ['Dibuja en una hoja el inicio y la meta.', 'Pon 3 enemigos y 5 monedas.', 'Esconde un secreto en algún lugar.'] },
    { id: 'jefe', e: '👾', t: 'Inventa un jefe final', pasos: ['Dibuja al jefe.', 'Escribe sus 3 poderes.', 'Escribe su punto débil.'] },
    { id: 'heroe', e: '🦸', t: 'Crea tu héroe', pasos: ['Dibuja a tu personaje.', 'Ponle un nombre.', 'Escribe su poder especial.'] },
    { id: 'mapa', e: '🌋', t: 'El mapa de tu mundo', pasos: ['Dibuja un mapa con 4 zonas: fuego, hielo, bosque y ciudad.', 'Marca dónde empieza el héroe.', 'Marca dónde vive el jefe.'] },
    { id: 'control', e: '🎮', t: 'Inventa un control nuevo', pasos: ['Dibuja un control de videojuego que no exista.', 'Escribe qué hace cada botón.', 'Ponle un nombre.'] },
    { id: 'portada', e: '📦', t: 'La portada de tu juego', pasos: ['Inventa el nombre de tu videojuego.', 'Dibuja la portada con el héroe.', 'Diseña el logo.'] },
    { id: 'powerups', e: '⚡', t: 'Cuatro power-ups', pasos: ['Inventa 4 objetos que dan poderes.', 'Dibuja cada uno.', 'Escribe qué hace cada uno.'] },
    { id: 'objetos', e: '🧱', t: 'Nivel con cosas de la casa', pasos: ['Arma un nivel con objetos (cajas, tapas, juguetes).', 'Pon una meta clara.', 'Tómale foto y luego recoge todo.'] },
  ],
  Valentina: [
    { id: 'princesa', e: '👑', t: 'Outfit de princesa moderna', pasos: ['Diseña un outfit de princesa para ir al colegio.', 'Píntalo con tus colores favoritos.', 'Ponle un nombre a tu diseño.'] },
    { id: 'personaje', e: '🧚', t: 'Un personaje con historia', pasos: ['Dibuja a tu personaje.', 'Escribe su nombre y de dónde viene.', 'Escribe cuál es su poder.'] },
    { id: 'coleccion', e: '👗', t: 'Mini colección de moda', pasos: ['Escoge un tema: mar, flores o galaxia.', 'Dibuja 3 vestidos con ese tema.', 'Ponle nombre a tu colección.'] },
    { id: 'marca', e: '💖', t: 'Tu propia marca de ropa', pasos: ['Inventa el nombre de tu marca.', 'Diseña el logo.', 'Dibuja una camiseta con tu logo.'] },
    { id: 'reciclada', e: '♻️', t: 'Moda reciclada', pasos: ['Diseña un accesorio con cosas recicladas.', 'Si puedes, ármalo de verdad.', 'Tómale foto.'] },
    { id: 'peinados', e: '💇‍♀️', t: 'Tres peinados', pasos: ['Dibuja la cara de tu personaje 3 veces.', 'Hazle un peinado distinto a cada una.', 'Escoge tu favorito.'] },
    { id: 'english', e: '🇬🇧', t: 'Outfit en inglés', pasos: ['Dibuja un outfit completo.', 'Escribe el nombre de cada prenda en inglés (dress, shoes…).', 'Escribe los colores en inglés.'] },
    { id: 'tarjeta', e: '💌', t: 'Una tarjeta especial', pasos: ['Diseña una tarjeta para alguien de la familia.', 'Decórala bonito.', 'Escribe un mensaje lindo.'] },
  ],
};

/* ---------------- CONTENIDO: misiones en dúo (3 por semana) ---------------- */
const AV_DUO = [
  { id: 'chef', e: '🥪', t: 'Chefs en dúo', d: 'Preparen juntos una merienda (un sándwich, una limonada) y compártanla.' },
  { id: 'profe', e: '🧑‍🏫', t: 'Profe por un día', d: 'Frank le enseña a Vale un truco de un juego. Vale le enseña a Frank a dibujar algo.' },
  { id: 'ninja', e: '🥷', t: 'Limpieza ninja', d: 'Ordenen juntos un espacio de la casa en 10 minutos.' },
  { id: 'comercial', e: '📺', t: 'Comercial loco', d: 'Inventen un producto y graben un comercial de 30 segundos.' },
  { id: 'tablas', e: '✖️', t: 'Tablas en equipo', d: 'Pregúntense las tablas del 2, 5 y 10 en voz alta. Uno pregunta y el otro responde.' },
  { id: 'comic', e: '💬', t: 'Cómic a cuatro manos', d: 'Hagan un cómic de 4 cuadros: uno dibuja y el otro escribe lo que dicen.' },
  { id: 'sorpresa', e: '🎁', t: 'Sorpresa para Daniel', d: 'Preparen juntos un dibujo o una nota bonita para Daniel.' },
  { id: 'saltos', e: '🤸', t: 'Reto de energía', d: 'Hagan juntos 20 saltos y un baile de una canción.' },
  { id: 'inventores', e: '📦', t: 'Inventores', d: 'Construyan algo con cajas, papel o tubos de cartón.' },
  { id: 'english', e: '🇬🇧', t: 'English time', d: 'Díganse 5 frases en inglés: Hello, my name is…, I can…' },
  { id: 'loza', e: '🍽️', t: 'Loza express', d: 'Laven la loza juntos: uno lava y el otro seca.' },
  { id: 'torre', e: '🗼', t: 'Torre de papel', d: 'Hagan la torre más alta que puedan solo con hojas de papel.' },
];
const AV_XP_VIDEO = 25, AV_XP_DUO = 40, AV_XP_ESTRELLA = 30;

/* ---------------- estado y utilidades ---------------- */
const AV = { nino: null, cargando: null, bonos: [], entrega: null, entregas: [], premio: null, ganados: [], duo: [], videos: new Set(), foto: null, error: false };
const avEsVale = () => !!state.nino && state.nino.nombre === 'Valentina';
const avPerfil = () => (state.nino && AV_VIDEOS[state.nino.nombre]) || AV_VIDEOS.Frank;
const avRetos = () => (state.nino && AV_RETOS[state.nino.nombre]) || AV_RETOS.Frank;
const avSemana = () => fechaLocal(lunesDe(new Date()));
const avNumSemana = () => Math.floor(lunesDe(new Date()).getTime() / (7 * 86400000));
const avColor = () => avEsVale() ? 'var(--pink)' : 'var(--cyan)';
function avSon(t){ if (typeof sonido === 'function') sonido(t); }
function avHablar(t, lang){ if (typeof profeHablar === 'function') profeHablar(t, lang || 'es-CO'); }
function avOtro(){ return state.ninos.find(n => state.nino && n.id !== state.nino.id) || null; }

function avOpcionesReto(){
  const lista = avRetos(), w = avNumSemana();
  const a = ((w % lista.length) + lista.length) % lista.length;
  return [lista[a], lista[(a + 1) % lista.length]];
}
function avDuoSemana(){
  const w = avNumSemana(), n = AV_DUO.length, out = [];
  for (let i = 0; out.length < 3 && i < n; i++){ const m = AV_DUO[(((w * 3 + i) % n) + n) % n]; if (!out.includes(m)) out.push(m); }
  return out;
}

/* Racha que cuenta para el premio: días con al menos la mitad de sus misiones, después del último premio */
function avDiaCumplido(fecha){
  const d = new Date(fecha + 'T12:00:00'), dow = d.getDay();
  const esp = state.misiones.filter(m => (!m.dias || m.dias.includes(dow)) && (!m.fecha_unica || m.fecha_unica === fecha)).length;
  const hechas = new Set(state.completados.filter(c => c.fecha === fecha).map(c => c.mision_id)).size;
  return hechas > 0 && hechas * 2 >= esp;
}
function avRacha(){
  const tope = AV.ganados.reduce((a, g) => g.hasta > a ? g.hasta : a, '');
  const d = new Date(); let n = 0;
  if (!avDiaCumplido(fechaLocal(d))) d.setDate(d.getDate() - 1);
  while (n < 400){ const f = fechaLocal(d); if ((tope && f <= tope) || !avDiaCumplido(f)) break; n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------------- carga de datos ---------------- */
async function avCargar(forzar){
  if (!state.nino) return;
  if (!forzar && AV.nino === state.nino.id) return;
  if (AV.cargando) return AV.cargando;
  const id = state.nino.id, semana = avSemana();
  AV.cargando = (async () => {
    try {
      const [b, e, p, g, d, v] = await Promise.all([
        sb.from('bonos').select('ref,motivo,xp,created_at').eq('nino_id', id),
        sb.from('retos_entregas').select('*').eq('nino_id', id).order('semana', { ascending: false }).limit(12),
        sb.from('premio_racha').select('*').eq('nino_id', id).maybeSingle(),
        sb.from('premios_ganados').select('*').eq('nino_id', id).order('hasta', { ascending: false }),
        sb.from('duo_avance').select('mision,nino_id,foto_url,created_at').eq('semana', semana),
        sb.from('progreso_estudio').select('leccion').eq('nino_id', id).like('leccion', 'video:%'),
      ]);
      if (b.error) throw b.error;
      AV.bonos = b.data || [];
      AV.entregas = e.data || [];
      AV.entrega = AV.entregas.find(x => x.semana === semana) || null;
      AV.premio = (p.data && p.data.premio) ? p.data : null;
      AV.ganados = g.data || [];
      AV.duo = d.data || [];
      AV.videos = new Set((v.data || []).map(r => String(r.leccion).slice(6)));
      AV.nino = id; AV.error = false;
      await avCobrarDuo();
    } catch(err){ console.error(err); AV.error = true; AV.nino = id; }
    AV.cargando = null;
    const antes = state.bonosXp || 0;
    state.bonosXp = AV.bonos.reduce((a, x) => a + (x.xp || 0), 0);
    if (state.bonosXp !== antes && state.nino && state.nino.id === id && !document.querySelector('#v-play.hidden')) renderPlay();
  })();
  return AV.cargando;
}

async function avDarBono(ref, motivo, xp){
  if (AV.bonos.some(b => b.ref === ref)) return false;
  const { error } = await sb.from('bonos').insert({ nino_id: state.nino.id, ref, motivo, xp });
  if (error && !/duplicate|unique/i.test(error.message || '')){ console.error(error); return false; }
  AV.bonos.push({ ref, motivo, xp, created_at: new Date().toISOString() });
  state.bonosXp = AV.bonos.reduce((a, x) => a + (x.xp || 0), 0);
  return !error;
}

/* Si los dos ya hicieron una misión dúo, cada uno cobra sus monedas al entrar */
async function avCobrarDuo(){
  const semana = avSemana();
  for (const m of avDuoSemana()){
    const quien = new Set(AV.duo.filter(x => x.mision === m.t).map(x => x.nino_id));
    if (quien.size >= 2 && quien.has(state.nino.id)){
      const ok = await avDarBono(`duo:${semana}:${m.id}`, 'Misión en dúo: ' + m.t, AV_XP_DUO);
      if (ok) setTimeout(() => { toast(`🤝 ¡Misión en dúo lograda! +${AV_XP_DUO} monedas`); lanzarConfetti(state.nino.color); avSon('nivel'); }, 900);
    }
  }
}

/* ---------------- estilos ---------------- */
(function avEstilos(){
  if (typeof document === 'undefined') return;
  const s = document.createElement('style');
  s.textContent = `
  .av-hub{margin-top:14px;padding:16px;border-radius:14px;border:1px solid var(--line2);background:linear-gradient(135deg,#0D1322,#140F2A)}
  body.tema-valentina .av-hub{background:linear-gradient(135deg,#2A0F2A,#1A1033);border-color:#FF3D8B66;border-radius:22px}
  .av-hub h3{font-size:20px;font-weight:700;display:flex;align-items:center;gap:8px}
  .av-hub p.s{color:var(--muted);font-weight:600;font-size:14px;margin-top:4px}
  .av-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
  .av-tile{position:relative;text-align:left;padding:14px 12px;border-radius:12px;border:1px solid var(--line2);background:var(--panel2);min-height:112px;display:flex;flex-direction:column;gap:4px;transition:transform .12s}
  .av-tile:active{transform:scale(.97)}
  body.tema-valentina .av-tile{border-radius:18px}
  .av-tile .e{font-size:30px;line-height:1}
  .av-tile b{font-size:15px}
  .av-tile small{color:var(--muted);font-weight:600;font-size:12.5px;line-height:1.3}
  .av-tile .dot{position:absolute;top:10px;right:10px;width:12px;height:12px;border-radius:50%;background:var(--pink);box-shadow:0 0 10px var(--pink);animation:av-lat 1.4s infinite}
  @keyframes av-lat{50%{transform:scale(1.35);opacity:.6}}
  .av-mini{height:8px;border-radius:4px;background:var(--line2);overflow:hidden;margin-top:auto}
  .av-mini i{display:block;height:100%;background:var(--lime);transition:width .6s}
  .av-card{margin-top:14px;padding:16px;border-radius:14px;border:1px solid var(--line2);background:var(--panel)}
  body.tema-valentina .av-card{border-radius:22px}
  .av-big{width:100%;margin-top:14px;min-height:58px;font-size:17px}
  .av-dias{display:flex;gap:6px;justify-content:center;margin-top:14px;flex-wrap:wrap}
  .av-dias span{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:18px;border:2px dashed var(--line2)}
  .av-dias span.on{border:2px solid var(--amber);background:#FFB02022;box-shadow:0 0 10px #FFB02066}
  .av-premio{font-size:22px;font-weight:700;text-align:center;margin-top:8px;color:var(--amber)}
  .av-op{display:block;width:100%;text-align:left;margin-top:10px;padding:14px;border-radius:12px;border:2px solid var(--line2);background:var(--panel2)}
  .av-op.sel{border-color:var(--lime);background:#B8FF3D14}
  .av-op b{font-size:17px}
  .av-op ol{margin:8px 0 0 20px;color:var(--muted);font-weight:600;font-size:14.5px;line-height:1.5}
  .av-foto{width:100%;max-height:340px;object-fit:contain;border-radius:12px;margin-top:12px;border:1px solid var(--line2);background:#000}
  .av-estrellas{font-size:34px;text-align:center;letter-spacing:4px}
  .av-clase{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin-top:10px;padding:14px;border-radius:12px;border:1px solid var(--line2);background:var(--panel2)}
  .av-clase:disabled{opacity:.45}
  .av-clase .e{font-size:28px}
  .av-clase b{flex:1;font-size:16px}
  .av-video{position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;margin-top:12px;background:#000}
  .av-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .av-q{font-size:19px;font-weight:700;line-height:1.35;margin-top:6px}
  .av-o{display:block;width:100%;text-align:left;margin-top:10px;padding:14px 16px;min-height:56px;border-radius:12px;border:2px solid var(--line2);background:var(--panel2);font-size:17px;font-weight:600}
  .av-o.bien{border-color:var(--lime);background:#B8FF3D22}
  .av-o.mal{border-color:var(--pink);background:#FF3D8B22}
  .av-fb{margin-top:12px;padding:12px;border-radius:10px;background:var(--panel2);font-weight:600;font-size:16px}
  .av-duo{margin-top:12px;padding:14px;border-radius:12px;border:1px solid var(--line2);background:var(--panel2)}
  .av-duo.lista{border-color:var(--lime)}
  .av-duo .q{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
  .av-duo .q span{padding:6px 10px;border-radius:99px;font-weight:700;font-size:13px;border:1px solid var(--line2)}
  .av-duo .q span.ok{border-color:var(--lime);color:var(--lime)}
  .av-volver{margin-top:14px;text-align:center}
  .av-in{font-family:var(--f)!important;letter-spacing:0!important;font-size:16px!important;text-align:left!important}
  @media (prefers-reduced-motion:reduce){.av-tile .dot{animation:none}}
  `;
  document.head.appendChild(s);
})();

/* ---------------- entrada en la pantalla de misiones ---------------- */
function renderAventurasEntry(){
  const box = $('#aventuras-entry'); if (!box || !state.nino) return;
  if (AV.nino !== state.nino.id){
    box.innerHTML = '';
    avCargar().then(() => { if (state.nino && AV.nino === state.nino.id) renderAventurasEntry(); });
    return;
  }
  const vale = avEsVale(), perfil = avPerfil();
  const racha = avRacha(), meta = AV.premio ? AV.premio.dias : 7;
  const pend = AV.ganados.find(g => !g.entregado);
  const puedeReclamar = AV.premio && racha >= meta;
  const hechasV = perfil.clases.filter(c => AV.videos.has(c.id)).length;
  const sigV = perfil.clases.find(c => !AV.videos.has(c.id));
  const duo = avDuoSemana(), yo = state.nino.id;
  const duoMias = duo.filter(m => AV.duo.some(x => x.mision === m.t && x.nino_id === yo)).length;
  const duoEspera = duo.filter(m => AV.duo.some(x => x.mision === m.t && x.nino_id !== yo) && !AV.duo.some(x => x.mision === m.t && x.nino_id === yo)).length;
  const e = AV.entrega;
  const retoTxt = !e ? 'Escoge tu reto y sube la foto' : e.estrellas ? `Daniel te dio ${'⭐'.repeat(e.estrellas)}` : 'Entregado. Daniel lo va a ver 👀';
  const otro = avOtro();
  box.innerHTML = `
    <div class="av-hub">
      <h3>${vale ? '✨ Aventuras de la semana' : '🚀 Aventuras de la semana'}</h3>
      <p class="s">${vale ? 'Retos de diseño, inglés, premios y misiones con Frank.' : 'Retos de videojuegos, programación, premios y misiones con Vale.'}</p>
      <div class="av-grid">
        <button class="av-tile" data-av="premio">${puedeReclamar ? '<span class="dot"></span>' : ''}
          <span class="e">${puedeReclamar ? '🎁' : '🏆'}</span><b>Racha y premio</b>
          <small>${AV.premio ? (puedeReclamar ? '¡Ya puedes reclamarlo!' : `${racha} de ${meta} días`) : 'Daniel está escogiendo tu premio'}${pend ? ' · premio en camino' : ''}</small>
          <span class="av-mini"><i style="width:${Math.min(100, Math.round(racha / meta * 100))}%"></i></span></button>
        <button class="av-tile" data-av="reto">${!e ? '<span class="dot"></span>' : ''}
          <span class="e">${vale ? '🎨' : '🗺️'}</span><b>Reto creativo</b><small>${esc(retoTxt)}</small></button>
        <button class="av-tile" data-av="videos">
          <span class="e">${perfil.e}</span><b>${esc(perfil.titulo)}</b>
          <small>${sigV ? 'Sigue: ' + esc(sigV.t) : '¡Terminaste todas las clases!'}</small>
          <span class="av-mini"><i style="width:${Math.round(hechasV / perfil.clases.length * 100)}%;background:${perfil.color}"></i></span></button>
        <button class="av-tile" data-av="duo">${duoEspera ? '<span class="dot"></span>' : ''}
          <span class="e">🤝</span><b>Modo dúo</b>
          <small>${duoEspera ? `${esc(otro ? otro.nombre : 'Tu hermano')} te espera en ${duoEspera} ${duoEspera === 1 ? 'misión' : 'misiones'}` : `${duoMias} de ${duo.length} hechas esta semana`}</small></button>
      </div>
    </div>`;
  box.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { avSon('tap'); aventurasAbrir(b.dataset.av); });
}

/* ---------------- navegación ---------------- */
function aventurasAbrir(vista){
  if (typeof stopGait === 'function') stopGait();
  show('v-aventuras');
  $('#aventuras-back').onclick = () => { if (typeof profeParar === 'function') profeParar(); show('v-play'); renderPlay(); };
  ({ premio: avPremio, reto: avReto, videos: avVideos, duo: avDuo })[vista || 'premio']();
}
const avVolverHub = () => `<div class="av-volver"><button class="btn ghost" id="av-hub">← Aventuras</button></div>`;
function avBindHub(){ const b = $('#av-hub'); if (b) b.onclick = () => { if (typeof profeParar === 'function') profeParar(); show('v-play'); renderPlay(); setTimeout(() => { const h = $('#aventuras-entry'); if (h) h.scrollIntoView({ behavior: 'smooth' }); }, 80); }; }

/* ---------------- 1) racha y premio ---------------- */
function avPremio(){
  const racha = avRacha(), p = AV.premio, meta = p ? p.dias : 7;
  const dias = [...Array(meta)].map((_, i) => `<span class="${i < racha ? 'on' : ''}">${i < racha ? '🔥' : i + 1}</span>`).join('');
  const listo = p && racha >= meta;
  const historial = AV.ganados.slice(0, 6).map(g => `<div style="padding:8px 0;border-top:1px solid var(--line);font-weight:600">🏆 ${esc(g.premio)}<div style="color:var(--muted);font-size:13px">${esc(new Date(g.hasta + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }))} · ${g.entregado ? '✅ Ya te lo dio Daniel' : '⏳ Daniel te lo va a dar'}</div></div>`).join('');
  $('#aventuras-body').innerHTML = `
    <div class="av-card" style="text-align:center">
      <div style="font-size:54px">${listo ? '🎁' : '🏆'}</div>
      <div class="bungee" style="font-size:20px;color:var(--amber);margin-top:6px">${listo ? '¡LO LOGRASTE!' : 'RACHA PARA EL PREMIO'}</div>
      ${p ? `<p style="font-weight:600;color:var(--muted);margin-top:8px">Si cumples ${meta} días seguidos, ganas:</p><div class="av-premio">${esc(p.premio)}</div>`
          : `<p style="font-weight:600;color:var(--muted);margin-top:8px">Daniel está escogiendo tu premio. Mientras tanto, ¡ve sumando días!</p>`}
      <div class="av-dias">${dias}</div>
      <p style="font-weight:600;margin-top:12px">Llevas <b style="color:var(--amber)">${racha} ${racha === 1 ? 'día' : 'días'}</b>. Un día cuenta si haces al menos la mitad de tus misiones.</p>
      ${listo ? '<button class="btn av-big" id="av-reclamar">🎁 RECLAMAR MI PREMIO</button>' : ''}
    </div>
    ${historial ? `<div class="av-card"><div class="section-h" style="--c:var(--amber);margin-top:0">// Premios ganados</div>${historial}</div>` : ''}
    ${avVolverHub()}`;
  avBindHub();
  const r = $('#av-reclamar');
  if (r) r.onclick = async () => {
    r.disabled = true;
    const { data, error } = await sb.rpc('reclamar_premio', { p_nino: state.nino.id });
    if (error){ console.error(error); toast('No se pudo. Revisa tu internet.', true); r.disabled = false; return; }
    if (data === 'ok'){
      lanzarConfetti(state.nino.color); setTimeout(() => lanzarConfetti(state.nino.color), 500); avSon('nivel'); vibrar([60, 40, 60, 40, 120]);
      toast('🎉 ¡Premio ganado! Ya le avisé a Daniel.');
      await avCargar(true); avPremio();
    } else if (String(data).startsWith('falta:')){ toast(`Te faltan ${String(data).slice(6)} días. ¡Tú puedes!`); r.disabled = false; }
    else { toast('Daniel todavía no ha puesto el premio.'); }
  };
  if (typeof profeContexto === 'function') profeContexto({ titulo: 'Racha y premio', explica: 'Cada día que haces al menos la mitad de tus misiones, sumas un día. Cuando llegas a la meta, reclamas el premio que escogió Daniel.', voz: 'Cada día que haces al menos la mitad de tus misiones, sumas un día. Cuando llegas a la meta, reclamas tu premio.', pistas: ['Haz tus misiones hoy para no perder la racha.'] });
}

/* ---------------- 2) reto creativo semanal ---------------- */
function avReto(){
  const e = AV.entrega, ops = avOpcionesReto(), vale = avEsVale();
  const prev = AV.entregas.filter(x => x !== e && x.foto_url).slice(0, 6);
  const galeria = prev.length ? `<div class="av-card"><div class="section-h" style="--c:var(--violet);margin-top:0">// Tus retos anteriores</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${prev.map(x => `<a href="${esc(x.foto_url)}" target="_blank" rel="noopener"><img src="${esc(x.foto_url)}" alt="" loading="lazy" decoding="async" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px"><div style="font-size:12px;font-weight:600;color:var(--muted)">${x.estrellas ? '⭐'.repeat(x.estrellas) : '⏳'}</div></a>`).join('')}</div></div>` : '';
  if (e && e.estrellas){
    $('#aventuras-body').innerHTML = `
      <div class="av-card" style="text-align:center">
        <div class="bungee" style="font-size:18px;color:var(--amber)">DANIEL VIO TU RETO</div>
        <div class="av-estrellas" style="margin-top:8px">${'⭐'.repeat(e.estrellas)}${'☆'.repeat(3 - e.estrellas)}</div>
        <p style="font-weight:700;margin-top:6px">+${e.estrellas * AV_XP_ESTRELLA} monedas</p>
        ${e.comentario ? `<div class="av-fb" style="text-align:left">💬 Daniel dice: ${esc(e.comentario)}</div>` : ''}
        ${e.foto_url ? `<img class="av-foto" src="${esc(e.foto_url)}" alt="Tu reto">` : ''}
        <p style="color:var(--muted);font-weight:600;margin-top:12px">El lunes sale un reto nuevo. ¡Prepárate!</p>
      </div>${galeria}${avVolverHub()}`;
    avBindHub(); return;
  }
  let sel = e ? (ops.find(o => o.id === e.reto_id) || ops[0]).id : ops[0].id;
  AV.foto = null;
  const pintar = () => {
    $('#aventuras-body').innerHTML = `
      <div class="av-card">
        <div class="bungee" style="font-size:19px;color:${avColor()}">${vale ? '🎨 RETO DE DISEÑO' : '🗺️ RETO DE CREADOR'} · ESTA SEMANA</div>
        <p style="font-weight:600;color:var(--muted);margin-top:6px">Escoge uno, hazlo en una hoja y súbele una foto. Daniel te da de 1 a 3 estrellas (cada estrella = ${AV_XP_ESTRELLA} monedas).</p>
        ${ops.map(o => `<button class="av-op ${o.id === sel ? 'sel' : ''}" data-op="${o.id}"><b>${o.e} ${esc(o.t)}</b><ol>${o.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol></button>`).join('')}
        <button class="btn ghost" id="av-leer" style="margin-top:10px">🔊 Léemelo</button>
      </div>
      <div class="av-card">
        ${e ? `<p style="font-weight:700;color:var(--lime)">✅ Ya lo entregaste. Daniel lo va a ver pronto. Si quieres, puedes cambiar la foto.</p>${e.foto_url ? `<img class="av-foto" src="${esc(e.foto_url)}" alt="">` : ''}` : ''}
        <input type="file" id="av-file" accept="image/*" capture="environment" hidden>
        <button class="btn av-big" id="av-tomar">📸 ${e ? 'CAMBIAR FOTO' : 'TOMAR FOTO DE MI RETO'}</button>
        <div id="av-prev"></div>
        <input class="input av-in" id="av-nota" maxlength="200" style="margin-top:12px" placeholder="Cuéntale algo a Daniel (opcional)" value="${esc(e ? e.nota || '' : '')}">
        <button class="btn av-big" id="av-enviar" disabled>🚀 ENTREGAR</button>
      </div>${galeria}${avVolverHub()}`;
    avBindHub();
    document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { sel = b.dataset.op; avSon('tap'); const nota = $('#av-nota').value; const f = AV.foto; pintar(); $('#av-nota').value = nota; if (f) avPrevia(f); });
    $('#av-leer').onclick = () => { const o = ops.find(x => x.id === sel); avHablar(o.t + '. ' + o.pasos.join(' ')); };
    $('#av-tomar').onclick = () => $('#av-file').click();
    $('#av-file').onchange = (ev) => { const f = ev.target.files && ev.target.files[0]; if (f) avPrevia(f); };
    $('#av-enviar').onclick = async () => {
      if (!AV.foto) return toast('Primero toma la foto 📸', true);
      const b = $('#av-enviar'); b.disabled = true; b.textContent = 'SUBIENDO…';
      try {
        const semana = avSemana(), o = ops.find(x => x.id === sel);
        const url = await subirPrueba(AV.foto, `aventuras/${state.nino.id}/${semana}-reto-${Date.now()}.jpg`);
        const { data, error } = await sb.rpc('entregar_reto', { p_nino: state.nino.id, p_semana: semana, p_reto: o.id, p_titulo: o.t, p_foto: url, p_nota: $('#av-nota').value.trim() });
        if (error) throw error;
        if (data === 'calificado'){ toast('Daniel ya lo calificó 😉'); }
        else {
          try { await sb.from('progreso_estudio').insert({ nino_id: state.nino.id, leccion: 'creativo:' + semana, puntaje: 1, total: 1, fecha: hoy(), evidencia_url: url }); } catch(_){}
          lanzarConfetti(state.nino.color); avSon('nivel'); vibrar([40, 30, 80]);
          toast('🚀 ¡Reto entregado! Ya le avisé a Daniel.');
        }
        await avCargar(true); avReto();
      } catch(err){ console.error(err); toast('No se pudo subir. Revisa tu internet e intenta otra vez.', true); b.disabled = false; b.textContent = '🚀 ENTREGAR'; }
    };
  };
  pintar();
  if (typeof profeContexto === 'function') profeContexto({ titulo: 'Reto creativo', explica: 'Escoge uno de los dos retos, hazlo en una hoja y tómale una foto. Daniel lo ve y te da estrellas.', voz: 'Escoge uno de los dos retos, hazlo en una hoja y tómale una foto. Daniel lo ve y te da estrellas.', pistas: ['No tiene que quedar perfecto. Lo importante es que sea tuyo.'] });
}
function avPrevia(f){
  AV.foto = f;
  const u = URL.createObjectURL(f);
  $('#av-prev').innerHTML = `<img class="av-foto" src="${u}" alt="Tu foto">`;
  $('#av-enviar').disabled = false;
}

/* ---------------- 3) mini-clases en video ---------------- */
function avVideos(){
  const p = avPerfil();
  const iSig = p.clases.findIndex(c => !AV.videos.has(c.id));
  const hechas = p.clases.filter(c => AV.videos.has(c.id)).length;
  $('#aventuras-body').innerHTML = `
    <div class="av-card" style="text-align:center">
      <div style="font-size:52px">${p.e}</div>
      <div class="bungee" style="font-size:20px;color:${p.color};margin-top:4px">${esc(p.titulo.toUpperCase())}</div>
      <p style="font-weight:600;color:var(--muted);margin-top:6px">${esc(p.sub)}</p>
      <p style="font-weight:700;margin-top:8px">${hechas} de ${p.clases.length} clases · cada una vale ${AV_XP_VIDEO} monedas</p>
    </div>
    <div class="av-card">
      ${p.clases.map((c, i) => { const ok = AV.videos.has(c.id), abierta = ok || i === iSig;
        return `<button class="av-clase" data-c="${c.id}" ${abierta ? '' : 'disabled'}><span class="e">${abierta ? c.e : '🔒'}</span><b>${i + 1}. ${esc(c.t)}</b><span>${ok ? '✅' : i === iSig ? '▶' : ''}</span></button>`; }).join('')}
    </div>${avVolverHub()}`;
  avBindHub();
  document.querySelectorAll('.av-clase:not([disabled])').forEach(b => b.onclick = () => { avSon('abrir'); avClase(b.dataset.c); });
}
function avClase(id){
  const p = avPerfil(), c = p.clases.find(x => x.id === id); if (!c) return avVideos();
  const iframe = (yt) => `<div class="av-video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?rel=0&modestbranding=1&hl=es&cc_lang_pref=es" title="${esc(c.t)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  $('#aventuras-body').innerHTML = `
    <div class="av-card">
      <div class="bungee" style="font-size:18px;color:${p.color}">${c.e} ${esc(c.t)}</div>
      <p style="font-weight:600;color:var(--muted);margin-top:6px">1. Mira el video con atención. 2. Responde 3 preguntas. ¡Con 2 buenas pasas!</p>
      ${iframe(c.yt)}
      <small style="display:block;color:var(--dim);margin-top:6px">Video de ${esc(c.canal)}</small>
      ${c.yt2 ? `<details style="margin-top:10px"><summary style="font-weight:700;cursor:pointer">🎬 Otro video del mismo tema</summary>${iframe(c.yt2)}</details>` : ''}
      <button class="btn av-big" id="av-quiz">✅ YA LO VI · ¡AL QUIZ!</button>
    </div>
    <div class="av-volver"><button class="btn ghost" id="av-lista">← Clases</button></div>`;
  $('#av-lista').onclick = avVideos;
  $('#av-quiz').onclick = () => avQuiz(c, 0, 0);
  if (typeof profeContexto === 'function') profeContexto({ titulo: c.t, explica: 'Mira el video completo. Después respondes 3 preguntas. Si tienes dudas, puedes volver a verlo.', voz: 'Mira el video completo. Después respondes tres preguntas.', pistas: ['Puedes pausar el video y repetir las partes difíciles.'] });
}
function avQuiz(c, i, buenas){
  const p = avPerfil();
  if (i >= c.q.length) return avQuizFin(c, buenas);
  const q = c.q[i];
  const orden = [...q.o].map((t, k) => ({ t, k })).sort(() => Math.random() - .5);
  $('#aventuras-body').innerHTML = `
    <div class="av-card">
      <div style="display:flex;justify-content:space-between;color:var(--muted);font-weight:700;font-size:14px"><span>Pregunta ${i + 1} de ${c.q.length}</span><span>✅ ${buenas}</span></div>
      <div class="av-q">${esc(q.q)}</div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn ghost" id="av-voz">🔊 Léemelo</button>
        ${q.voz ? `<button class="btn ghost" id="av-voz-en">🇬🇧 Escuchar en inglés</button>` : ''}
      </div>
      ${orden.map(o => `<button class="av-o" data-k="${o.k}">${esc(o.t)}</button>`).join('')}
      <div id="av-fb"></div>
    </div>`;
  $('#av-voz').onclick = () => avHablar(q.q + '. ' + orden.map(o => o.t).join('. '));
  if (q.voz) $('#av-voz-en').onclick = () => avHablar(q.voz, 'en-US');
  let listo = false;
  document.querySelectorAll('.av-o').forEach(b => b.onclick = () => {
    if (listo) return; listo = true;
    const bien = Number(b.dataset.k) === 0;
    b.classList.add(bien ? 'bien' : 'mal');
    if (!bien) document.querySelector('.av-o[data-k="0"]').classList.add('bien');
    avSon(bien ? 'ok' : 'mal'); vibrar(bien ? 30 : [60]);
    $('#av-fb').innerHTML = `<div class="av-fb">${bien ? '🎉 ¡Muy bien!' : '💛 Casi. La respuesta era: <b>' + esc(q.o[0]) + '</b>'}<br><span style="color:var(--muted)">${esc(q.e)}</span></div>
      <button class="btn av-big" id="av-sig">${i + 1 < c.q.length ? 'SIGUIENTE ▶' : 'VER RESULTADO'}</button>`;
    $('#av-sig').onclick = () => avQuiz(c, i + 1, buenas + (bien ? 1 : 0));
  });
}
async function avQuizFin(c, buenas){
  const p = avPerfil(), total = c.q.length, paso = buenas >= 2, ya = AV.videos.has(c.id);
  let monedas = 0;
  if (paso && !ya){
    try { await sb.from('progreso_estudio').insert({ nino_id: state.nino.id, leccion: 'video:' + c.id, puntaje: buenas, total, fecha: hoy() }); } catch(e){ console.error(e); }
    AV.videos.add(c.id);
    if (await avDarBono('video:' + c.id, 'Mini-clase: ' + c.t, AV_XP_VIDEO)) monedas = AV_XP_VIDEO;
    lanzarConfetti(state.nino.color); avSon('nivel'); vibrar([40, 30, 80]);
  }
  const sig = p.clases.find(x => !AV.videos.has(x.id));
  $('#aventuras-body').innerHTML = `
    <div class="av-card" style="text-align:center">
      <div style="font-size:60px">${paso ? '🏅' : '💪'}</div>
      <div class="bungee" style="font-size:22px;color:${paso ? 'var(--lime)' : 'var(--amber)'};margin-top:6px">${paso ? '¡CLASE APROBADA!' : '¡CASI!'}</div>
      <p style="font-weight:700;font-size:18px;margin-top:8px">${buenas} de ${total} buenas${monedas ? ` · +${monedas} monedas` : ''}</p>
      ${paso ? `<div class="av-fb" style="text-align:left;margin-top:14px">🛠️ <b>Hazlo tú:</b> ${esc(c.hazlo)}</div>` : '<p style="font-weight:600;color:var(--muted);margin-top:8px">Mira otra vez el video y vuelve a intentarlo. ¡Tú puedes!</p>'}
      ${paso && sig ? `<button class="btn av-big" id="av-sigc">SIGUIENTE CLASE: ${esc(sig.t)} ▶</button>` : ''}
      ${!paso ? '<button class="btn av-big" id="av-otra">VER EL VIDEO OTRA VEZ</button>' : ''}
      ${paso && !sig ? '<p style="font-weight:700;margin-top:12px">🏆 ¡Terminaste toda la ruta! Daniel va a estar orgulloso.</p>' : ''}
    </div>
    <div class="av-volver"><button class="btn ghost" id="av-lista">← Clases</button></div>`;
  $('#av-lista').onclick = avVideos;
  const s = $('#av-sigc'); if (s) s.onclick = () => avClase(sig.id);
  const o = $('#av-otra'); if (o) o.onclick = () => avClase(c.id);
}

/* ---------------- 4) modo dúo ---------------- */
function avDuo(){
  const semana = avSemana(), yo = state.nino.id, otro = avOtro();
  const lista = avDuoSemana();
  $('#aventuras-body').innerHTML = `
    <div class="av-card" style="text-align:center">
      <div style="font-size:52px">🤝</div>
      <div class="bungee" style="font-size:20px;color:var(--violet);margin-top:4px">MODO DÚO</div>
      <p style="font-weight:600;color:var(--muted);margin-top:6px">Misiones que solo se ganan en equipo. Cuando los dos marcan su parte, cada uno gana ${AV_XP_DUO} monedas.</p>
    </div>
    ${lista.map(m => {
      const yoOk = AV.duo.some(x => x.mision === m.t && x.nino_id === yo);
      const otroOk = otro && AV.duo.some(x => x.mision === m.t && x.nino_id === otro.id);
      const ambos = yoOk && otroOk;
      return `<div class="av-duo ${ambos ? 'lista' : ''}">
        <div style="display:flex;gap:10px;align-items:center"><span style="font-size:32px">${m.e}</span><div><b style="font-size:17px">${esc(m.t)}</b><div style="color:var(--muted);font-weight:600;font-size:14.5px;margin-top:2px">${esc(m.d)}</div></div></div>
        <div class="q"><span class="${yoOk ? 'ok' : ''}">${yoOk ? '✅' : '⏳'} ${esc(state.nino.nombre)}</span><span class="${otroOk ? 'ok' : ''}">${otroOk ? '✅' : '⏳'} ${esc(otro ? otro.nombre : '')}</span>${ambos ? `<span class="ok">🎉 +${AV_XP_DUO}</span>` : ''}</div>
        ${!yoOk ? `<button class="btn" data-duo="${m.id}" style="width:100%;margin-top:10px">${otroOk ? '¡' + esc(otro.nombre) + ' ya lo hizo! Marcar mi parte' : 'Ya hicimos esto juntos'}</button>` : ''}
        ${yoOk && !otroOk ? `<p style="color:var(--muted);font-weight:600;font-size:13.5px;margin-top:8px">Falta que ${esc(otro ? otro.nombre : 'tu hermano')} marque en su celular. Le avisé 🔔</p>` : ''}
      </div>`; }).join('')}
    ${avVolverHub()}`;
  avBindHub();
  document.querySelectorAll('[data-duo]').forEach(b => b.onclick = async () => {
    const m = lista.find(x => x.id === b.dataset.duo); b.disabled = true;
    const { error } = await sb.from('duo_avance').insert({ semana, mision: m.t, nino_id: yo });
    if (error && !/duplicate|unique/i.test(error.message || '')){ console.error(error); toast('No se pudo. Revisa tu internet.', true); b.disabled = false; return; }
    AV.duo.push({ mision: m.t, nino_id: yo, created_at: new Date().toISOString() });
    avSon('ok'); vibrar(40);
    const otroOk = otro && AV.duo.some(x => x.mision === m.t && x.nino_id === otro.id);
    if (otroOk) await avCobrarDuo(); else toast(`¡Bien! Ahora falta ${otro ? otro.nombre : 'tu hermano'}.`);
    avDuo();
  });
  if (typeof profeContexto === 'function') profeContexto({ titulo: 'Modo dúo', explica: 'Estas misiones se hacen entre los dos. Cada uno marca su parte en su celular. Cuando los dos marcan, ganan monedas.', voz: 'Estas misiones se hacen entre los dos. Cuando los dos marcan, ganan monedas.', pistas: ['Habla con tu hermano y escojan cuál hacer hoy.'] });
}

/* ---------------- panel de Daniel ---------------- */
async function renderPanelAventuras(){
  try {
    const semana = avSemana();
    const [p, g, e, d, v] = await Promise.all([
      sb.from('premio_racha').select('*'),
      sb.from('premios_ganados').select('*').order('created_at', { ascending: false }).limit(20),
      sb.from('retos_entregas').select('*').order('created_at', { ascending: false }).limit(12),
      sb.from('duo_avance').select('mision,nino_id').eq('semana', semana),
      sb.from('progreso_estudio').select('nino_id,leccion,puntaje,total,fecha').like('leccion', 'video:%'),
    ]);
    if (p.error) throw p.error;
    const rachas = await Promise.all(state.ninos.map(async n => { try { const r = await sb.rpc('racha_premio', { p_nino: n.id }); return r.data || 0; } catch(_){ return 0; } }));
    const premios = state.ninos.map((n, i) => {
      const pr = (p.data || []).find(x => x.nino_id === n.id);
      return `<div style="padding:10px 0;border-top:1px solid var(--line)">
        <div style="font-weight:700;color:${esc(n.color)}">${esc(n.avatar)} ${esc(n.nombre)} · racha ${rachas[i]}${pr ? ' de ' + pr.dias : ''} días</div>
        <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap">
          <input class="input av-in" data-pr-t="${n.id}" style="flex:1;min-width:180px;padding:10px" maxlength="120" placeholder="Premio (ej: salida a comer helado)" value="${esc(pr ? pr.premio : '')}">
          <select class="mu-sel" data-pr-d="${n.id}">${[5, 7, 10, 14].map(x => `<option value="${x}" ${(pr ? pr.dias : 7) === x ? 'selected' : ''}>${x} días</option>`).join('')}</select>
          <button class="btn" data-pr-g="${n.id}">Guardar</button>
        </div></div>`;
    }).join('');
    const pend = (g.data || []).filter(x => !x.entregado).map(x => `<div style="padding:8px 0;border-top:1px solid var(--line);display:flex;gap:8px;align-items:center;justify-content:space-between">
        <div style="font-weight:600">🏆 ${esc(state.ninos.find(n => n.id === x.nino_id)?.nombre || '')}: ${esc(x.premio)}<div style="color:var(--dim);font-family:var(--m);font-size:11px">ganado el ${esc(x.hasta)}</div></div>
        <button class="btn ghost" data-pr-e="${x.id}">Ya lo entregué</button></div>`).join('');
    const retos = (e.data || []).map(x => {
      const n = state.ninos.find(y => y.id === x.nino_id);
      return `<div style="padding:10px 0;border-top:1px solid var(--line)">
        <div style="font-weight:700">${esc(n?.avatar || '')} ${esc(n?.nombre || '')} · ${esc(x.titulo || '')} <span style="color:var(--dim);font-family:var(--m);font-size:11px">semana ${esc(x.semana)}</span></div>
        ${x.foto_url ? `<a href="${esc(x.foto_url)}" target="_blank" rel="noopener"><img src="${esc(x.foto_url)}" alt="" loading="lazy" decoding="async" style="width:100%;max-height:260px;object-fit:contain;border-radius:8px;margin-top:6px;background:#000"></a>` : ''}
        ${x.nota ? `<div style="font-size:14px;font-weight:500;margin-top:4px">💬 ${esc(x.nota)}</div>` : ''}
        ${x.estrellas ? `<div style="margin-top:6px;font-weight:700">${'⭐'.repeat(x.estrellas)} ${x.comentario ? '· ' + esc(x.comentario) : ''}</div>`
          : `<input class="input av-in" data-rt-c="${x.id}" style="padding:10px;margin-top:6px" maxlength="200" placeholder="Comentario para ${esc(n?.nombre || '')} (opcional)">
             <div style="display:flex;gap:8px;margin-top:6px">${[1, 2, 3].map(s => `<button class="btn ${s === 3 ? '' : 'ghost'}" data-rt="${x.id}" data-s="${s}" style="flex:1">${'⭐'.repeat(s)}</button>`).join('')}</div>`}
      </div>`;
    }).join('');
    const vids = state.ninos.map(n => {
      const perfil = AV_VIDEOS[n.nombre]; if (!perfil) return '';
      const mias = (v.data || []).filter(r => r.nino_id === n.id);
      return `<div style="font-size:14px;font-weight:500;margin-top:6px"><b style="color:${esc(n.color)}">${esc(n.nombre)}</b> · ${esc(perfil.titulo)}: ${mias.length} de ${perfil.clases.length} clases${mias.length ? ` (última: ${esc(perfil.clases.find(c => 'video:' + c.id === mias[mias.length - 1].leccion)?.t || '')})` : ''}</div>`;
    }).join('');
    const duo = avDuoSemana().map(m => {
      const quien = (d.data || []).filter(x => x.mision === m.t).map(x => state.ninos.find(n => n.id === x.nino_id)?.nombre).filter(Boolean);
      return `<div style="font-size:14px;font-weight:500;margin-top:6px">${m.e} ${esc(m.t)}: ${quien.length >= 2 ? '✅ los dos' : quien.length ? '⏳ solo ' + esc(quien[0]) : '—'}</div>`;
    }).join('');
    return `<div class="panel-card" style="border-color:#FFB02088">
      <div class="section-h" style="--c:var(--amber);margin-top:0">// Aventuras · premios por racha</div>
      <p style="font-size:13px;color:var(--muted);font-weight:500">Un día cuenta si hacen al menos la mitad de sus misiones. Cuando llegan a la meta, reclaman el premio y te llega un aviso.</p>
      ${premios}
      ${pend ? `<div class="section-h" style="--c:var(--lime)">// Premios por entregar</div>${pend}` : ''}
    </div>
    <div class="panel-card" style="border-color:#A98BFF88">
      <div class="section-h" style="--c:var(--violet);margin-top:0">// Retos creativos (dales estrellas)</div>
      ${retos || '<p style="color:var(--muted);font-weight:500">Todavía no han entregado retos.</p>'}
    </div>
    <div class="panel-card">
      <div class="section-h" style="--c:var(--cyan);margin-top:0">// Mini-clases en video y modo dúo</div>
      ${vids}
      <div style="font-weight:700;margin-top:12px">Dúo de esta semana</div>${duo}
    </div>`;
  } catch(err){ console.error(err); return ''; }
}
function panelAventurasEventos(){
  document.querySelectorAll('[data-pr-g]').forEach(b => b.onclick = async () => {
    const id = b.dataset.prG;
    const t = document.querySelector(`[data-pr-t="${id}"]`).value, d = Number(document.querySelector(`[data-pr-d="${id}"]`).value);
    b.disabled = true;
    const { data, error } = await sb.rpc('poner_premio', { p_pin: state.pin, p_nino: id, p_premio: t, p_dias: d });
    b.disabled = false;
    if (error){ console.error(error); toast('No se pudo guardar (¿PIN?)', true); return; }
    toast(data === 'borrado' ? 'Premio quitado' : 'Premio guardado 🏆');
  });
  document.querySelectorAll('[data-pr-e]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    const { error } = await sb.rpc('entregar_premio', { p_pin: state.pin, p_id: Number(b.dataset.prE) });
    if (error){ console.error(error); toast('No se pudo', true); b.disabled = false; return; }
    toast('Marcado como entregado ✅'); b.closest('div').remove();
  });
  document.querySelectorAll('[data-rt]').forEach(b => b.onclick = async () => {
    const id = Number(b.dataset.rt), s = Number(b.dataset.s);
    const c = document.querySelector(`[data-rt-c="${id}"]`);
    document.querySelectorAll(`[data-rt="${id}"]`).forEach(x => x.disabled = true);
    const { error } = await sb.rpc('calificar_reto', { p_pin: state.pin, p_id: id, p_estrellas: s, p_comentario: c ? c.value.trim() : '' });
    if (error){ console.error(error); toast('No se pudo calificar', true); document.querySelectorAll(`[data-rt="${id}"]`).forEach(x => x.disabled = false); return; }
    toast(`${'⭐'.repeat(s)} enviado. Le llega un aviso.`);
    const box = b.parentElement; box.outerHTML = `<div style="margin-top:6px;font-weight:700">${'⭐'.repeat(s)} ${c && c.value ? '· ' + esc(c.value) : ''}</div>`; if (c) c.remove();
  });
}

/* para pruebas en Node */
if (typeof module !== 'undefined') module.exports = { AV_VIDEOS, AV_RETOS, AV_DUO };
