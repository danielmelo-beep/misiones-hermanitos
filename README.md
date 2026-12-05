# Misiones · Frank & Valentina

La app de tareas, estudio y entrenamiento de Frank y Valentina, hecha con cariño. Es una **PWA**: se abre desde el navegador y se instala como un acceso directo en el celular, con su propio ícono y sin barra del navegador.

## Qué tiene

- **Misiones del día** con XP, niveles, rachas e insignias. Algunas piden foto como prueba.
- **Mensaje de Daniel** en la pantalla de cada uno y una celebración cuando completan todas las misiones del día.
- **Ruta del Tercero**: lecciones, retos, tablas con repetición espaciada y el robot de programación (`estudio.js`).
- **Entrenamiento de Marcha** (solo para Frank). Es una plantilla: el fisioterapeuta debe revisarla y ajustarla.
- **Recordatorios y horarios** (como Duolingo): avisos en el celular a la hora de bañarse (máximo 9:00 a. m.), tender la cama (9:30 a. m.), dejar uniforme y zapatos listos el día anterior (7:30 p. m., domingo a jueves) y hacer el aseo durante el día. Quien llega a tiempo gana +5 XP. Daniel recibe una alerta si alguno se pasa de la hora.
- **Alertas más fuertes**: las notificaciones de hora límite vibran largo y no se quitan hasta que las toquen; si la misión sigue sin marcar, se repiten a los 10, 20 y 30 minutos (`REPETIR_CADA` y `REPETICIONES` en la función `enviar-recordatorios`). Con la app abierta suena una alarma con tono fuerte y alerta grande (`alarma.js`). Para que suenen en el celular: Android → Ajustes → Apps → Misiones → Notificaciones en prioridad alta con sonido; iPhone → Notificaciones → Misiones → sonido y banners permanentes. Recomendado: además, alarmas repetidas en el Reloj del celular.
- **Laboratorio de Sistemas** (solo Frank): 5 laboratorios con pasos, registro de técnico, quiz y fotos de evidencia: conocer el equipo, probar con método, mantenimiento por dentro, mantenimiento del software y un caso de servicio técnico. Sube de rango: Aprendiz → Técnico junior → Técnico de sistemas → Ingeniero en práctica.
- **Profe** (para estudiar solos): botón de ayuda en cada pantalla de estudio. Lee en voz alta, da pistas de menos a más, muestra un ejemplo resuelto, explica de otra forma, explica palabras nuevas y permite **avisar a Daniel** (te llega una notificación). Tiene letra grande y lectura automática de preguntas.
- **English Club** (los dos): inglés desde cero con voz, cómo se pronuncia, ejercicios de escuchar, leer, decir y armar frases. Frank tiene unidades de computador y videojuegos; Valentina, de princesas y arte.
- **Taller de Arte** (Valentina): 6 dibujos originales para colorear con retos en inglés ("Color the crown yellow"), dibujo libre con stickers y galería. Los dibujos guardados los ves en el panel. La app de Valentina tiene su propio tema.
- **Misión Nocturna** (los dos, domingo a jueves): el ritual de cuando llegan de estudiar. 1) *Tareas*: plan por materias con la más difícil primero, temporizador de enfoque (15 o 25 min), revisión de 4 puntos y foto del cuaderno; si no hay tareas, repaso obligatorio que Daniel ve marcado como "sin tareas". 2) *Maleta*: clases de mañana (la app recuerda las del mismo día), inventario tipo videojuego (Frank) o baúl mágico (Valentina), cremallera y foto. 3) *Sello de la noche*, noches seguidas y cofre semanal. **Noche perfecta** = tareas, maleta, uniforme y zapatos antes de las 9:00 p. m. (+10 XP). Constantes editables al inicio de `noche.js` (límite, bono, premio del cofre).
- **Centro de Mando** para Daniel: `index.html#panel` + PIN, o el enlace “🔒 Panel de Daniel” al final de la pantalla de inicio. Ve el progreso de hoy, el seguimiento de 7 días (cumplimiento, puntualidad, días sin actividad, estudio), las fotos y la bitácora.

## Primeros pasos de ingeniería (para Frank)

La carpeta [`ingenieria-frank`](ingenieria-frank/README.md) tiene una ruta de 8 pasos con ejercicios y dos proyectos para empezar a aprender sistemas: qué es un computador, algoritmos, HTML, JavaScript, Git y un primer juego.

## Activar los recordatorios

1. Instala la app en el celular (ver abajo) y ábrela desde el ícono. En iPhone es obligatorio instalarla (iOS 16.4 o superior).
2. Cada hermano entra con su nombre y toca **Activar recordatorios** (acepta el permiso).
3. Daniel entra a `index.html#panel`, pone el PIN y toca **Avisarme a mí**, en SU celular.

Los avisos salen de una función de Supabase (`enviar-recordatorios`) que corre cada minuto. Los horarios están en la tabla `horarios` de Supabase: se cambian ahí, sin tocar el código. Si un celular se comparte entre los dos hermanos, los avisos van al último que entró.

## Cómo instalarla en el celular

1. Abre el enlace de la app (GitHub Pages) en el navegador del celular.
2. **Android (Chrome):** toca *Instalar app* en la tarjeta de la pantalla de inicio, o menú ⋮ → *Instalar aplicación*.
3. **iPhone (Safari):** botón *Compartir* → *Agregar a pantalla de inicio*.

## Personalizar

- **Horarios de los avisos:** tabla `horarios` en Supabase (hora, días y texto). Los límites de cada misión están en `misiones.hora_limite` y `misiones.dias`.
- **Mensajes de Daniel:** constante `MENSAJES_DANIEL` en `index.html`.
- **PIN del panel:** constante `PANEL_PIN` en `index.html` (cámbialo; está en el código del navegador, así que solo evita entradas por accidente).
- **Misiones, avatares y colores:** tablas `misiones` y `ninos` en Supabase.
- **Íconos:** `python3 hacer-iconos.py` vuelve a generar los PNG a partir del mismo diseño que `icon.svg`.

## Archivos

- `index.html`: la app (diseño Misiones OS).
- `estudio.js`: Ruta del Tercero.
- `laboratorio.js`: Laboratorio de Sistemas (Frank).
- `profe.js`: el Profe (ayuda guiada). `english.js`: English Club. `arte.js`: Taller de Arte. `noche.js`: Misión Nocturna (tareas y maleta). `alarma.js`: alarma dentro de la app.
- `sw.js` y `manifest.webmanifest`: instalación y uso sin conexión.
- `schema.sql`: tablas base de Supabase.

## Seguridad

Los niños entran sin contraseña, por eso la base solo les permite leer datos, registrar misiones y deshacer las de los últimos días. El PIN del panel no es una protección fuerte. Si quieres algo más robusto, el panel puede pasar a Supabase Auth con tu correo.

## v12 · Retos infinitos
- `reto.js` + `reto-banco.js`: **Reto del Día** (6 retos nuevos cada día, misión de 20 XP) y **Arcade** por categorías (Mates, English, Lógica, Sistemas/Arte) con cinturones ⚪🟡🟠🟢🔵⚫ que suben/bajan según aciertos. Todo se genera con semilla por fecha: nunca se acaba.
- **Paquetes de la semana**: tabla `contenido` en Supabase (`nino_id` null = ambos, `disponible_desde`, `activo`, `preguntas` jsonb `{q,o:[correcta,...],a:0,e}`). Para agregar uno basta un INSERT.
- Resultados quedan en `progreso_estudio` (`reto:*`, `pack:*`) y se ven en el panel.
- Los niveles viven en el localStorage de cada celular.

## Pruebas automáticas (antes de subir cambios)

`NODE_PATH=$(npm root -g) node pruebas/run.js` — abre la app como Frank y Valentina con Supabase simulado y revisa: datos de todos los labs, clases, unidades de inglés, lecciones y retos; juega cada lab, clase, unidad, lección y juego del arcade de principio a fin; y valida los retos de Arte. Si algo sale con ✗, no se sube. Los labs nuevos de la tabla `labs` se validan al cargar (`labValidar`) y un lab mal armado se descarta en vez de trabar a los niños.

## v20 · Cápsula del tiempo (cumpleaños de Frank)
- `capsula.js`: Frank sella una carta, predicción, foto y sus números del año; se guarda en `estado_app` (`capsula_cumple`) y solo se abre el 6-nov-2033. Daniel graba un mensaje de voz en el panel (`capsula_voz`, bucket `pruebas/capsula/`) que queda dentro. Probar: `?cumple=1` y `?capsula=abrir`.

## v23 · Compañero con más cosas que hacer (`mascota.js`)
- **Estudiar lo alimenta**: cada clase, repaso, reto, lección o video de hoy (filas de `progreso_estudio`, menos `animo:`, `juego:`, `noche:plan`, `noche:maleta`) suma +10 XP de crecimiento (máx. 3 al día) y +2 partidas de juegos con él.
- **Deseo del día**: el compañero pide una misión concreta (cambia cada día). Si la hacen: +25 XP y +1 partida.
- **3 juegos sin afán y con botones grandes**: Galletas de mates (×, +, − de tercero con pista de grupos), Escondite (encontrarlo entre 3 cajas) y English (escuchar la palabra y tocar el dibujo). Ganar da +10 XP (máx. 30 al día por juegos). 1 partida gratis al día.
- **Expedición diaria**: con 2 misiones hechas, el compañero viaja 1 hora y vuelve con un **tesoro** (12 por niño, temas de Frank y de Valentina).
- **Casita**: 8 fondos que se abren creciendo (y con 4 y 8 tesoros). Etapa nueva **Mítico** (3.500 XP).
- Constantes al inicio del bloque v23 en `mascota.js`. Todo vive en `mascota_<id>` (se copia a `estado_app`); no hay tablas nuevas. Prueba: `node pruebas/mascota.js`.

## v23 · Aventuras de la semana
- `aventuras.js`: tarjeta "Aventuras de la semana" arriba de las misiones, con 4 partes:
  - **Racha y premio**: Daniel escribe el premio real y los días (5, 7, 10 o 14) en el panel. Un día cuenta si el niño hace al menos la mitad de sus misiones. Al llegar a la meta lo reclama (`reclamar_premio`, verificado en el servidor) y Daniel lo marca como entregado.
  - **Reto creativo semanal**: 2 opciones por semana (videojuegos para Frank, diseño y moda para Valentina). Se entrega con foto (`entregar_reto`) y Daniel da 1 a 3 estrellas desde el panel (`calificar_reto`, 30 monedas por estrella). El niño ve las estrellas y el comentario.
  - **Mini-clases en video (en español)**: Frank "Crea tus videojuegos" (Scratch, 6 clases) y Valentina "Inglés con Mr. Pea" (6 clases). Video + quiz de 3 preguntas con "Léemelo"; con 2 buenas aprueba y gana 25 monedas. Se guarda en `progreso_estudio` como `video:<id>`.
  - **Modo dúo**: 3 misiones por semana que solo se ganan si los dos marcan su parte (40 monedas a cada uno). Al otro le llega un aviso.
- Las monedas extra van en la tabla `bonos` y se suman a `xpTotal()`.
- Avisos push pendientes en `avisos_push` (rol `padre` o `nino`), los manda `enviar-recordatorios`.
- SQL: `sql/v23-aventuras.sql` (solo aditivo).
