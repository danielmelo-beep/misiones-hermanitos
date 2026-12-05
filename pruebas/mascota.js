/* Compañero v23: estudio que alimenta, deseo del día, 3 juegos, expedición, tesoros y fondos. */
const {start,page}=require('./lib');
(async()=>{const {srv,b,port}=await start();
for(const kid of ['Frank','Valentina']){
 const errs=[];const pg=await page(b,port,kid,errs);
 const r=await pg.evaluate(async()=>{const log=[];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const txt=()=>document.getElementById('mascota-body').innerText;
  try{
   { const k0=`mascota_${state.nino.id}`; lsSet(k0,JSON.stringify({especie:'dragon',nombre:'X',nacida:new Date().toISOString(),acc:[]}));
     const prev=window.__db; window.__db=(t,f)=>t==='progreso_estudio'?{data:[{leccion:'clase:a',fecha:hoy()},{leccion:'animo:feliz',fecha:hoy()},{leccion:'video:1',fecha:hoy()},{leccion:'noche:maleta',fecha:hoy()}],error:null}:prev(t,f);
     await msCargarEstudio(); window.__db=prev;
     if(msEstudioHoy()!==2)log.push('estudio cuenta '+msEstudioHoy()); MS.est=null; }
   state.misiones=[1,2,3,4].map(i=>({id:'m'+i,nombre:'Misión '+i,emoji:'⭐',xp:20}));
   const ayer=new Date(Date.now()-3*864e5).toISOString();
   const k=`mascota_${state.nino.id}`;
   lsSet(k,JSON.stringify({especie:msFrank()?'robot':'unicornio',nombre:'Pruebi',nacida:ayer,etapaVista:'bebe',acc:[]}));
   msCargarEstudio=async()=>{};MS.est={nino:state.nino.id,porDia:{[hoy()]:2}};MS.estT=Date.now();
   // deseo cumplido + 2 misiones hechas
   const dm=msDeseoMision(); const otra=state.misiones.find(m=>m.id!==dm.id);
   state.completados=[dm,otra].map(m=>({mision_id:m.id,fecha:hoy(),created_at:new Date().toISOString()}));
   openMascota(); await sleep(150);
   if(!/Deseo de hoy/.test(txt()))log.push('sin deseo');
   if(!/Juegos con Pruebi/i.test(txt()))log.push('sin juegos');
   if(!/A dónde viajamos/.test(txt()))log.push('expedición no disponible');
   const xp0=msXp(msLeer());
   if(xp0!==40+20+0)log.push('xp inicial '+xp0);
   document.getElementById('ms-deseo').click(); await sleep(100);
   if(msXp(msLeer())!==xp0+25)log.push('deseo no suma');
   const p0=msPartidas(msLeer()); if(p0!==1+4+1)log.push('partidas '+p0);
   // juegos
   for(const id of ['mates','english','escondite']){
    document.querySelector(`[data-jg="${id}"]`).click(); await sleep(80);
    for(let i=0;i<60 && !document.getElementById('ms-jg-volver');i++){
     const bs=[...document.querySelectorAll('#ms-jg-zona .ms-opt:not([disabled]), #ms-jg-zona .ms-vaso:not([disabled])')];
     if(bs.length){ const ok=id==='mates'?bs.find(x=>x.dataset.v&&document.querySelector('.ms-op')&&eval(document.querySelector('.ms-op').textContent.replace('= ?','').replace('×','*').replace('−','-'))==Number(x.dataset.v)):null; (ok||bs[0]).click(); }
     const pista=document.getElementById('ms-pista'); if(pista&&i===0)pista.click();
     await sleep(1000);
    }
    if(!document.getElementById('ms-jg-volver'))log.push(id+' no termina: '+txt().slice(0,120));
    else document.getElementById('ms-jg-volver').click();
    await sleep(80);
   }
   if(msPartidas(msLeer())!==p0-3)log.push('partidas no bajan');
   const d1=msLeer(); if(!d1.records||d1.records.mates!==5)log.push('mates récord '+JSON.stringify(d1.records));
   // expedición
   document.querySelector('[data-dest]').click(); await sleep(80);
   if(!/De expedición/.test(txt()))log.push('no salió');
   const d=msLeer(); d.expe.vuelve=new Date(Date.now()-1000).toISOString(); msGuardar(d); msRender(); await sleep(50);
   document.getElementById('ms-mochila').click(); await sleep(80);
   if((msLeer().tesoros||[]).length!==1)log.push('sin tesoro');
   document.getElementById('ms-ok').click(); await sleep(50);
   if(!/Expedición de hoy lista/.test(txt()))log.push('expedición repetible');
   // fondos: bloqueado y abierto
   document.querySelector('[data-fondo="espacio"]').click(); await sleep(30);
   if(msLeer().fondo)log.push('fondo bloqueado se puso');
   const dd=msLeer(); dd.bonus=5000; msGuardar(dd); msRender(); await sleep(400);
   if(msEtapa(msXp(msLeer())).id!=='mitico')log.push('no llega a mítico');
   document.querySelector('[data-fondo="cosmos"]').click(); await sleep(30);
   if(msLeer().fondo!=='cosmos')log.push('fondo no se pone');
   if(!document.querySelector('.ms-hab.ms-f-cosmos'))log.push('clase fondo');
   renderMascotaEntry();
  }catch(e){log.push('EXC '+e.message+' '+e.stack)} return log;});
 console.log(kid,'compañero',r.length?'FALLA '+r.join('; '):'ok');
 console.log(kid,'errs',errs.filter(e=>!e.includes('ERR_FAILED')));
}
await b.close();srv.close()})();
