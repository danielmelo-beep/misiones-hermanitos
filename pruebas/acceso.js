const {start,NINOS}=require('./lib');
const lib=require('./lib');
(async()=>{const {srv,b,port}=await start();const errs=[];const log=[];
 const pg=await lib.page(b,port,'Frank',errs);   // sin PIN definido (rpc devuelve null): entra como antes
 if(!await pg.evaluate(()=>state.nino&&state.nino.nombre==='Frank'))log.push('sin PIN no entró');
 if(await pg.evaluate(()=>!!localStorage.getItem('dispositivo_nino')))log.push('amarró sin PIN');
 // con PIN 4321 para Valentina
 const sleep=ms=>pg.waitForTimeout(ms);
 await pg.evaluate(()=>{ sb.rpc=async(n,a)=>{ if(n==='entrar_nino')return{data:!a.p_pin?'pide_pin':a.p_pin==='4321'?'ok':'mal',error:null}; return{data:null,error:null}; }; state.nino=null; show('v-pick'); renderPick(); });
 const vid=NINOS[1].id;
 await pg.click(`.hero[data-id="${vid}"]`); await sleep(100);
 if(!await pg.$('#acc-ov'))log.push('no pidió PIN');
 for(const k of '1111')await pg.click(`.acc-k[data-k="${k}"]`); await sleep(100);
 if(!/no es/i.test(await pg.innerText('#acc-msg')))log.push('no avisó PIN malo'); if(await pg.evaluate(()=>!!state.nino))log.push('entró con PIN malo');
 for(const k of '4321')await pg.click(`.acc-k[data-k="${k}"]`); await sleep(400);
 if(!await pg.evaluate(()=>state.nino&&state.nino.nombre==='Valentina'))log.push('no entró con PIN bueno');
 if(await pg.evaluate(()=>localStorage.getItem('dispositivo_nino'))!==vid)log.push('no amarró el celular');
 if(!await pg.evaluate(()=>document.querySelector('#switch').classList.contains('hidden')))log.push('sigue mostrando cambiar piloto');
 // al recargar entra directo y solo existe su perfil
 await pg.reload(); await sleep(800);
 if(!await pg.evaluate(()=>state.nino&&state.nino.nombre==='Valentina'))log.push('no entró directo al recargar');
 if(await pg.evaluate(()=>{state.nino=null;show('v-pick');renderPick();return document.querySelectorAll('.hero').length})!==1)log.push('muestra más de un piloto');
 console.log('acceso',log.length?'FALLA '+log.join('; '):'ok'); console.log('errs',errs.filter(e=>!e.includes('ERR_FAILED')));
 await b.close();srv.close()})();
