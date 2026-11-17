const {start,page}=require('./lib');
(async()=>{const {srv,b,port}=await start();
for(const kid of ['Frank','Valentina']){
 const errs=[];const pg=await page(b,port,kid,errs);
 const r=await pg.evaluate(async()=>{const log=[];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const st=window.setTimeout; window.setTimeout=(f,d,...a)=>st(f,Math.min(d||0,15),...a);
  try{
   // generadores: 300 preguntas por habilidad, siempre 4 opciones distintas y la correcta entre ellas
   MATES.forEach(h=>{ for(let i=0;i<300;i++){ const q=h.gen(); if(!q.p||!q.exp)log.push(h.id+' sin texto'); if(q.ops.length!==4)log.push(h.id+' opciones='+q.ops.length+' '+q.p); if(new Set(q.ops).size!==q.ops.length)log.push(h.id+' repetidas '+q.p); if(!q.ops.includes(q.c))log.push(h.id+' sin correcta '+q.p); if(/NaN|undefined|-\d/.test(q.p+q.ops.join(' ')+q.exp))log.push(h.id+' texto raro: '+q.p+' | '+q.ops+' | '+q.exp); } });
   // comprobación aritmética de las preguntas "a op b"
   MATES.forEach(h=>{ for(let i=0;i<300;i++){ const q=h.gen(); const m=q.p.match(/^¿Cuánto es (\d+) ([+−×÷]) (\d+)\?$/); if(!m)continue; const a=+m[1],b2=+m[3]; const v={'+':a+b2,'−':a-b2,'×':a*b2,'÷':a/b2}[m[2]]; if(String(v)!==q.c)log.push(h.id+' cuenta mala '+q.p+' = '+q.c); } });
   const bien=async()=>{ const q=(MT.diag&&!MT.s)?MT.diag.q:MT.s.cola[MT.s.i].q; const bt=[...document.querySelectorAll('.mt-opt')].find(x=>x.dataset.o===q.c); if(!bt){log.push('no aparece la correcta');return false} bt.click(); await sleep(60); return true; };
   // diagnóstico: falla la primera con "No sé", acierta el resto
   document.querySelector('#mates-open').click(); await sleep(30);
   document.querySelector('#mt-diag').click(); await sleep(30);
   document.querySelector('#mt-nose').click(); await sleep(20); if(!document.querySelector('.mt-exp'))log.push('no explicó'); document.querySelector('#mt-sigo').click(); await sleep(30);
   for(let k=0;k<20&&document.querySelector('.mt-opt');k++){ if(!await bien())break; }
   if(!document.querySelector('#mt-ini'))log.push('diagnóstico no terminó'); else document.querySelector('#mt-ini').click(); await sleep(30);
   const d=mtGet(); if(!d.diag)log.push('no guardó diag'); if(mtTemaHoy(d).id!=='sumar')log.push('tema debería ser sumar, es '+mtTemaHoy(d).id);
   // sesión completa: falla una del tema (debe volver) y acierta el resto
   document.querySelector('#mt-go').click(); await sleep(30);
   let falle=false, n=0;
   for(let k=0;k<60&&!document.querySelector('#mt-fin');k++){
     const ya=document.querySelector('#mt-ya'); if(ya){ya.click(); await sleep(30); continue;}
     const it=MT.s.cola[MT.s.i]; n++;
     if(it.r==='tema'&&!falle){ falle=true; const mal=[...document.querySelectorAll('.mt-opt')].find(x=>x.dataset.o!==it.q.c); mal.click(); await sleep(20); document.querySelector('#mt-sigo').click(); await sleep(30); continue; }
     if(!await bien())break;
   }
   if(!document.querySelector('#mt-fin'))log.push('sesión no terminó'); else { if(n!==14)log.push('esperaba 14 preguntas (13 + 1 repetida), hubo '+n); if(!/VENCISTE/.test(document.querySelector('#mates-body').innerText))log.push('no venció al jefe'); }
   const d2=mtGet(); if(d2.hab.sumar.n!==1)log.push('sumar debería subir a 1 estrella: '+JSON.stringify(d2.hab.sumar)); if(!d2.dias[hoy()])log.push('no marcó el día'); if(mtRacha(d2)!==1)log.push('racha '+mtRacha(d2));
   document.querySelector('#mt-fin').click(); await sleep(30); if(!/YA ENTRENASTE/.test(document.querySelector('#mates-body').innerText))log.push('inicio no muestra hecho');
   // panel
   const html=await renderPanelMates(); if(!/Misión Mates/.test(html))log.push('panel mates'); const u=await renderPanelUso(); if(!/Uso de la app/.test(u))log.push('panel uso');
   // uso: cuenta en la sección visible
   USO.toque=Date.now(); usoTic(); if(![...USO.acc.keys()].some(k=>k.endsWith('|mates')))log.push('uso no contó mates: '+[...USO.acc.keys()]);
  }catch(e){log.push('EXC '+e.message+' '+(e.stack||'').split('\n')[1])} return log;});
 console.log(kid,'mates',r.length?'FALLA '+r.slice(0,8).join('; '):'ok');
 console.log(kid,'errs',errs.filter(e=>!e.includes('ERR_FAILED')));
}
await b.close();srv.close()})();
