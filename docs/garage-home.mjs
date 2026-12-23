import {lastInspection} from './mantenimiento.mjs?v=14';
const carcare='https://www.carcarekiosk.com/maintenance/';
const safety='https://www.nhtsa.gov/summer-driving-tips';
const guides={
 exterior:{title:'Exterior', mark:'01 / EXTERIOR', entries:[
 ['Cauchos','0:4',27,72,'Mide la presión con los cauchos fríos. Usa la etiqueta del carro o el manual, no la presión máxima escrita en el caucho.','Desgaste irregular, cortes, bultos o un caucho que pierde presión repetidamente.','No circules con un caucho dañado o casi vacío. Pide que revisen una pérdida recurrente.',carcare+'tire-inflation-check'],
 ['Luces','5:1',90,61,'Con el carro estacionado, pide a alguien que confirme las luces de posición, los cruces y las de freno.','Una lámpara apagada, intermitente irregular o humedad dentro del faro.','Si la luz no funciona después de verificar la bombilla correcta, pide revisar el circuito. No manejes de noche sin luces operativas.',carcare+'tail-light-bulb-check'],
 ['Limpiaparabrisas','5:2',65,34,'Prueba el barrido con el vidrio mojado y el carro estacionado.','Rayas en el vidrio, saltos de la goma o el brazo que no se mueve.','Si no despeja el vidrio, resuélvelo antes de manejar bajo lluvia. Si una escobilla nueva no lo corrige, revisa el brazo o mecanismo.',carcare+'wiper-blade-replacement']
 ]},
 cabina:{title:'Cabina',mark:'02 / CABINA',entries:[
 ['Tablero','5:3',35,33,'Anota qué testigo aparece, cuándo se prende y si se apaga tras el arranque.','Testigo que permanece encendido o temperatura fuera de lo habitual.','Si marca temperatura alta o presión de aceite baja, detente en un sitio seguro, apaga el motor y pide asistencia.',safety],
 ['Frenos','0:1',40,72,'Con el carro inmóvil, fíjate si cambió el tacto del pedal. Anota si en un trayecto anterior sentiste una vibración o que el carro se iba de un lado.','Pedal esponjoso, frenado más débil, ruido metálico o testigo de frenos encendido con el freno de estacionamiento liberado.','Si cambia significativamente la respuesta del frenado, no sigas manejando. Pide asistencia para revisar el sistema.', 'https://www.me.ford.com/content/na/ford/en_qa/home/ownersite/basic-maintenance/brake-service.html'],
 ['Caja automática','3:3',58,62,'Anota si la caja tarda al seleccionar D o R, o si el motor sube de revoluciones sin que el carro acelere como antes. No hagas una prueba en vía si ya presenta fallas.','Golpes al cambiar, demora nueva al engranar, pérdida de tracción o gotas bajo el carro.','Si pierde tracción, no sigas. Antes de revisar el nivel o añadir fluido, confirma con el taller qué caja tiene instalada y su procedimiento.'],
 ['Cinturones','5:4',77,59,'Tira suavemente de la cinta. Comprueba que el broche cierre y que la cinta se recoja sin trabarse.','Cinta cortada o deshilachada, broche que no engancha o anclaje flojo.','No uses ese asiento hasta que su cinturón funcione correctamente.',safety]
 ]},
 motor:{title:'Bajo el capó',mark:'03 / BAJO EL CAPÓ',entries:[
 ['Refrigeración','2:0',73,65,'Con el motor frío, observa el nivel por fuera del depósito si se puede ver. Busca manchas o humedad alrededor de las mangueras.','Nivel que baja varias veces, residuo seco, gotas, vapor o temperatura alta.','Si aparece vapor o la temperatura entra en rojo, detente y apaga el motor. Nunca abras una tapa del sistema en caliente. Pide asistencia.',carcare+'coolant-hoses-replacement'],
 ['Aceite','1:0',51,47,'Busca gotas frescas bajo el carro estacionado. Si identificas la varilla, confirma la forma de medir en el manual del motor instalado.','Nivel que baja repetidamente, gotas nuevas o testigo de presión encendido.','Si aparece el testigo de presión mientras conduces, detente con seguridad, apaga el motor y pide asistencia. No elijas viscosidad por el año del carro solamente.',carcare+'oil-and-oil-filter-change'],
 ['Batería','5:0',27,54,'Con motor apagado, mira si hay polvo blanco o verdoso en los bornes o daños visibles en la carcasa. No manipules los bornes para esta revisión.','Arranque lento, sulfatación visible, batería hinchada o líquido alrededor.','Pide verificar batería y carga si falla el arranque repetidamente. No manipules una batería hinchada o con fuga.',carcare+'battery-replacement'],
 ['Fugas y olores','1:5',64,78,'Mira si quedan gotas debajo del carro estacionado, sin meterte debajo. Anota en qué zona aparecieron, cuándo y si notaste un olor fuerte.','Manchas nuevas, goteo continuo u olor a combustible. No identifiques el fluido por color solamente.','Con olor fuerte a combustible, no arranques ni sigas manejando. Pide asistencia. Para otras fugas persistentes, registra la zona y solicita diagnóstico.',safety]
 ]}
};
const exterior=`<defs><linearGradient id="paint" x2="0" y2="1"><stop stop-color="#93e4ce"/><stop offset=".32" stop-color="#438f88"/><stop offset=".66" stop-color="#28665e"/><stop offset="1" stop-color="#183f3f"/></linearGradient><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#475e63"/><stop offset="1" stop-color="#1c2a30"/></linearGradient><radialGradient id="hub"><stop stop-color="#bfc4c1"/><stop offset="1" stop-color="#697578"/></radialGradient></defs>
<ellipse cx="396" cy="316" rx="334" ry="20" fill="#050b0a" opacity=".65"/>
<path d="M94 265 101 222l18-26 36-11 53-49q19-20 53-22l173-6q36 1 58 22l71 57 81 14q31 7 41 28l20 16 23 42-10 20-78 4q-5-46-34-47-30-1-44 50l-268 3q-11-50-49-48-36 2-50 46l-89-12-4-13z" fill="url(#paint)" stroke="#73b9a3" stroke-width="3" stroke-linejoin="round"/>
<path d="m166 186 47-47q14-16 50-19l170-4q28 1 48 18l62 54-367 12z" fill="url(#glass)" stroke="#1c2b2e" stroke-width="7"/>
<path d="m251 120-31 78m124-79-10 75m99-78 23 75m34-49 42 45" stroke="#1a2527" stroke-width="9"/>
<path d="m118 219 432-17 104 15m-425-9-9 60m117-66-5 98m118-101 7 112" stroke="#143b3b" stroke-width="2" fill="none"/>
<path d="M118 260 551 247m-450 38 79 12 9 16-83-10m511-7 95-4 15 15-102 3" stroke="#11191b" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M631 217 687 221l23 21-68-3z" fill="#d6ddcb" stroke="#222c2d" stroke-width="4"/><path d="m692 223 12 5 11 18-16-5zM105 218l13-12-1 25-15 3z" fill="#e9a452"/><path d="m714 247 12 33-66-5-10-30z" fill="#1d2728"/>
<path d="m260 213 18-1m90-4 20-1m81-6 15-1" stroke="#152829" stroke-width="5" stroke-linecap="round"/><path d="m511 189 23-3 12 8-21 6z" fill="#1b2929"/>
<g transform="translate(229 299)"><circle r="40" fill="#13191d" stroke="#394441" stroke-width="3"/><circle r="24" fill="url(#hub)" stroke="#959f9b" stroke-width="2"/><circle r="5" fill="#424b50"/><circle r="15" fill="none" stroke="#515e5f" stroke-width="4" stroke-dasharray="5 7"/></g>
<g transform="translate(592 295)"><circle r="38" fill="#13191d" stroke="#384341" stroke-width="3"/><circle r="23" fill="url(#hub)" stroke="#959f9b" stroke-width="2"/><circle r="5" fill="#424b50"/><circle r="14" fill="none" stroke="#515e5f" stroke-width="4" stroke-dasharray="5 7"/></g>`;
const cabina=`<path d="M69 108q98-58 327-55 192-4 312 60l39 137H42z" fill="#20383a" stroke="#415e5c" stroke-width="4"/><path d="M97 117q94-36 302-39 199 3 274 39l30 80H68z" fill="#3a6060"/><path d="M51 206q170-37 324-21 162 10 356 19l20 115H38z" fill="#303f41" stroke="#6c7b75" stroke-width="4"/><rect x="200" y="170" width="156" height="51" rx="8" fill="#101a20" stroke="#80998e" stroke-width="3"/><path d="M216 205a26 26 0 0 1 52 0m12 0a26 26 0 0 1 52 0" fill="none" stroke="#80a48f" stroke-width="3"/><path d="m242 200 12-13m54 13-11-11" stroke="#e6a55c" stroke-width="3"/><path d="M233 250h92m-46 8v53" stroke="#141d21" stroke-width="17"/><circle cx="279" cy="250" r="57" fill="none" stroke="#141d21" stroke-width="17"/><path d="M399 240h110l47 101H359z" fill="#1b282b" stroke="#556d68" stroke-width="4"/><rect x="417" y="246" width="64" height="56" rx="7" fill="#111a1f"/><path d="m448 266-3 38" stroke="#90a39a" stroke-width="7"/><ellipse cx="447" cy="265" rx="14" ry="10" fill="#526861"/><path d="m127 315 72-17m370 8 72 16" stroke="#5b8e83" stroke-width="23" stroke-linecap="round"/><path d="M308 305h20v20h-20zm37 10h15v19h-15z" fill="#96a6a1"/>`;
const motor=`<path d="M126 140q8-35 54-48h416q40 13 51 48l42 161-35 32H130l-40-30z" fill="#27524a" stroke="#578476" stroke-width="5"/><path d="M158 147h484l29 145H112z" fill="#142526" stroke="#5c7068" stroke-width="5"/><path d="M300 190q9-22 34-23h164q22 0 26 18l-6 77H298z" fill="#617570" stroke="#a0aba0" stroke-width="4"/><path d="M323 208h174m-174 12h174m-174 13h174" stroke="#364846" stroke-width="6" stroke-linecap="round"/><circle cx="435" cy="185" r="13" fill="#d2ab70"/><rect x="167" y="194" width="109" height="69" rx="6" fill="#423f35" stroke="#88958b" stroke-width="4"/><circle cx="187" cy="207" r="7" fill="#c77d65"/><circle cx="254" cy="207" r="7" fill="#b7c4af"/><path d="M562 200q10-16 27-17h29l15 34-12 32h-56q-12-25-3-49z" fill="#b7ba8b" stroke="#d5d6a4" stroke-width="4"/><path d="M549 237q-4 34-22 42H244q-12 0-25 19" fill="none" stroke="#151c1b" stroke-width="14" stroke-linecap="round"/><path d="M207 299h394" stroke="#849184" stroke-width="11" stroke-dasharray="2 5"/><path d="M492 307q14-20 27 0-12 26-27 0" fill="#d4aa70"/>`;
const art={exterior,cabina,motor};
const el=id=>document.getElementById(id);
const diagram=el('garage-diagram'), stage=el('hero-stage'), list=el('work-component-list'), dialog=el('guide-dialog');
let current='exterior', selected=null, openedBy=null;
function openGuide(row,button){
 selected=row;openedBy=button;
 const [name,key,,,look,sign,service,source]=row;
 el('guide-region').textContent=guides[current]?.title||'Exterior';
 el('guide-title').textContent=name;
 el('guide-look').textContent=look;el('guide-sign').textContent=sign;el('guide-service').textContent=service;
 const last=lastInspection(key);
 el('guide-record').textContent=last?'Última revisión en este dispositivo: '+last.status+(last.date?' · '+last.date:''):'Aún no has registrado este punto en este dispositivo.';
 el('guide-add').href='#revision?item='+encodeURIComponent(key);
 const a=el('guide-source');a.hidden=!source;if(source){a.href=source;a.textContent=source.includes('carcarekiosk.com')?'CarCareKiosk · Guía general ↗':'Fuente general ↗';}else a.removeAttribute('href');
 if(!dialog.open)dialog.showModal();
}
el('guide-add').addEventListener('click',()=>{dialog.close('revisar');});
dialog.addEventListener('close',()=>{if(dialog.returnValue!=='revisar')openedBy?.focus();dialog.returnValue='';selected=null;});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
function setView(view){
 current=view;
 const three=view==='3d', key=three?'exterior':view, part=guides[key];
 document.querySelectorAll('#guias button[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 stage.hidden=!three;diagram.hidden=three;
 diagram.innerHTML='<svg class="garage-schematic" viewBox="0 0 800 360" aria-hidden="true">'+art[key]+'</svg><span class="diagram-mark" aria-hidden="true">'+part.mark+'</span>';
 el('view-caption').textContent=three?'Arrastra para girar. Pellizca para acercar. El modelo es ilustrativo.':key==='exterior'?'Toca un punto para abrir su guía de revisión.':'Diagrama orientativo, no un plano del carro.';
 list.replaceChildren();
 part.entries.forEach((row,i)=>{
  const b=document.createElement('button');b.className='component-button';b.textContent=row[0];b.type='button';b.onclick=()=>openGuide(row,b);list.append(b);
  if(!three){const pin=document.createElement('button');pin.className='work-pin';pin.type='button';pin.textContent=String(i+1).padStart(2,'0');pin.setAttribute('aria-label',row[0]);pin.style.left=row[2]+'%';pin.style.top=row[3]+'%';pin.onclick=()=>openGuide(row,pin);diagram.append(pin);}
 });
 dispatchEvent(new CustomEvent('festiva:view',{detail:view}));
}
document.querySelectorAll('#guias button[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
setView('exterior');
