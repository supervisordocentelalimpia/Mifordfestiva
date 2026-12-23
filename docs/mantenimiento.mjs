const groups=[
 ['Frenos y cauchos',[
 ['Fluido de frenos y señales de fuga','Taller'],
 ['Pedal, freno de estacionamiento y testigos','En frío'],
 ['Discos, pastillas, tambores y zapatas, según el montaje','Taller'],
 ['Mangueras, líneas y cilindros de rueda','Taller'],
 ['Cauchos: desgaste, cortes, presión y repuesto','En frío']]],
 ['Motor y alimentación',[
 ['Aceite, filtro y señales de fuga','En frío'],
 ['Filtro de aire y ductos de admisión','Taller'],
 ['Correa de distribución: identificar y verificar factura o fecha','Taller'],
 ['Correas auxiliares y poleas','Taller'],
 ['Bujías, cables de encendido y conexiones','Taller'],
 ['Combustible: mangueras, conexiones y olor anormal','Taller'],
 ['Soportes, juntas y escape','Taller']]],
 ['Refrigeración',[
 ['Depósito y nivel de refrigerante con motor frío','En frío'],
 ['Radiador, mangueras, tapa y pérdidas visibles','Taller'],
 ['Electroventilador, sensor y termostato','Taller'],
 ['Bomba de agua y antecedentes de recalentamiento','Taller']]],
 ['Caja automática y transmisión',[
 ['ATF: confirmar especificación y procedimiento de nivel para la caja instalada','Taller'],
 ['Fugas, cárter y sellos de la caja','Taller'],
 ['Selector, bloqueo de arranque y luces de reversa','Taller'],
 ['Registro de cambios bruscos, demora o patinamiento','Taller'],
 ['Semiejes, guardapolvos y juntas homocinéticas','Taller']]],
 ['Dirección, suspensión y ruedas',[
 ['Cremallera, terminales y holguras','Taller'],
 ['Amortiguadores, resortes y soportes','Taller'],
 ['Rótulas, bujes y barra estabilizadora, si corresponde','Taller'],
 ['Rodamientos y condición de las ruedas','Taller'],
 ['Alineación y balanceo si hay vibración o desgaste irregular','Taller']]],
 ['Electricidad, cabina y carrocería',[
 ['Batería, bornes, tierras y carga del alternador','Taller'],
 ['Luces exteriores, intermitentes, reversa y bocina','En frío'],
 ['Limpiaparabrisas y lavaparabrisas','En frío'],
 ['Instrumentos y luces de advertencia','En frío'],
 ['Cinturones, cierres y seguros de puertas','En frío'],
 ['Aire acondicionado y ventilador, si están instalados','Taller'],
 ['Corrosión, filtraciones y zona de rueda de repuesto','Taller']]],
 ['Vuelta exterior: lo que revisabas en tu checklist',[
 ['Luces delanteras altas y bajas','Estacionado'],
 ['Luces de emergencia, direccionales y luces de freno','Estacionado'],
 ['Parabrisas y vidrio trasero: grietas y visibilidad','Estacionado'],
 ['Retrovisor interior y espejos laterales','Estacionado'],
 ['Caucho delantero derecho','En frío'],
 ['Caucho delantero izquierdo','En frío'],
 ['Caucho trasero derecho','En frío'],
 ['Caucho trasero izquierdo','En frío'],
 ['Caucho de repuesto: presión y estado','En frío']]],
 ['Equipo y accesorios',[
 ['Extintor accesible, asegurado y dentro de su vigencia','Estacionado'],
 ['Conos o señalización de emergencia disponibles','Estacionado'],
 ['Gato, herramientas y llave de ruedas guardados','Estacionado'],
 ['Tapa del tanque: cierre y estado visible','Estacionado']]]
];
const states=['Sin revisar','Sin novedad','Requiere atención','No aplica'];
const allowedStates=new Set(['clear','flag','na']);
const systems=['Motor','Refrigeración','Caja automática','Frenos y cauchos','Dirección y suspensión','Electricidad','Cabina y carrocería','Otro'];
const types=['Mantenimiento','Reparación','Diagnóstico','Inspección','Gasto'];
const el=id=>document.getElementById(id);
const make=(name,value,className)=>{let n=document.createElement(name);n.textContent=value||'';if(className)n.className=className;return n;};
const KEY='mi-festiva-journal-10';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Caracas',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const maxCheck=groups.reduce((sum,g)=>sum+g[1].length,0);
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const monthNames=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function byDate(x) {
 const raw=x.date.toLowerCase().trim(), iso=raw.match(/^(19\d{2}|20\d{2})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/), es=raw.match(/(?:(\d{1,2})(?: de)? )?([a-z]+)(?: de)? (19\d{2}|20\d{2})$/);
 if(iso)return [iso[1],String(+iso[2]||1).padStart(2,'0'),String(+iso[3]||1).padStart(2,'0'),x.created].join('-');
 if(es&&monthNames.includes(es[2]))return [es[3],String(monthNames.indexOf(es[2])+1).padStart(2,'0'),String(+es[1]||1).padStart(2,'0'),x.created].join('-');
 return '0000-'+x.created;
}
const nkey=(g,i)=>g+':'+i;
const validKeys=new Set(groups.flatMap((g,gi)=>g[1].map((_,ii)=>nkey(gi,ii))));
let records=[],check={},plan={odo:null,items:[]},filter='',storage=true,editId='';
const dayRE=/^\d{4}-\d\d-\d\d$/;
function cleanPlan(source){
 const src=source&&typeof source==='object'?source:{};
 const o=src.odo, value=String(o?.value??'');
 const odo=/^\d{1,7}$/.test(value)&&dayRE.test(o.date)?{value:String(+value),unit:o.unit==='mi'?'mi':'km',date:o.date}:null;
 const items=[];const seen=new Set();
 if(Array.isArray(src.items))for(const entry of src.items.slice(0,250)){
  const id=clean(entry?.id,70),label=clean(entry?.label,130);
  if(!id||!label||seen.has(id))continue;seen.add(id);
  items.push({id,label,due:dayRE.test(entry.due)?entry.due:'',priority:entry.priority==='alta'?'alta':'normal',done:dayRE.test(entry.done)?entry.done:''});
 }
 return {odo,items};
}
export const dateToday=today;
export function serviceState(){
 return {odo:plan.odo&&{...plan.odo},items:plan.items.map(x=>({...x})),
  recent:[...records].sort((a,b)=>byDate(b).localeCompare(byDate(a))).slice(0,3).map(x=>({label:x.work,date:x.date,system:x.system,type:x.type})),
  lastOdo:[...records].filter(r=>r.odo).sort((a,b)=>byDate(b).localeCompare(byDate(a))).map(r=>({value:r.odo,unit:r.unit,date:r.date,sort:byDate(r).slice(0,10)}))[0]||null,
  flags:Object.entries(check).filter(([,x])=>x.state==='flag').map(([key,x])=>{const [g,i]=key.split(':').map(Number);return {key,date:x.date,label:groups[g][1][i][0]};})
 };
}
export function saveServiceState(source){
 const prev=plan;plan=cleanPlan(source);
 if(!persist()){plan=prev;return false;}
 updateSummary();return true;
}

function sanitizeRec(r) {
 if(!r||typeof r!=='object')return null;
 const id=clean(r.id,90), date=clean(r.date,45), work=clean(r.work,220), notes=clean(r.notes,600), created=clean(r.created,37);
 if(!id||!work||!date||!types.includes(r.type)||!systems.includes(r.system))return null;
 const odo=clean(r.odo,16),cost=clean(r.cost,16);
 return {id,date,created,work,notes,type:r.type,system:r.system,odo:/^\d+(?:\.\d+)?$/.test(odo)?odo:'',unit:r.unit==='mi'?'mi':'km',cost:/^\d+(?:\.\d+)?$/.test(cost)?cost:'',currency:r.currency==='VES'?'VES':'USD'};
}
function sanitizeChecks(s) {
 const out={};if(!s||typeof s!=='object')return out;
 for(const [k,v] of Object.entries(s))if(validKeys.has(k)&&allowedStates.has(v?.state))out[k]={state:v.state,date:clean(v.date,45)};
 return out;
}
function read(){
 try {
  const saved=JSON.parse(localStorage.getItem(KEY)||'null');
  if(saved?.version===1){records=Array.isArray(saved.records)?saved.records.slice(0,700).map(sanitizeRec).filter(Boolean):[];check=sanitizeChecks(saved.check);plan=cleanPlan(saved.plan);}
 }catch{storage=false}
}
function persist(){
 try{localStorage.setItem(KEY,JSON.stringify({version:1,records,check,plan}));storage=true;}
 catch{storage=false}
 return storage;
}
function updateSummary(){
 const marked=Object.keys(check).length, flagged=Object.values(check).filter(x=>x.state==='flag').length;
 for(const id of ['home-check-count','check-count'])if(el(id))el(id).textContent=marked+' / '+maxCheck;
 if(el('check-flags'))el('check-flags').textContent=String(flagged);
 if(el('home-log-count'))el('home-log-count').textContent=String(records.length);
 if(el('home-check-alert'))el('home-check-alert').textContent=flagged?'· '+flagged+' por atender':'';
 const recent=[...records].sort((a,b)=>b.created.localeCompare(a.created));
 if(el('home-recent'))el('home-recent').textContent=recent[0]?'Último trabajo: '+recent[0].work:'Ver el primer registro y agregar trabajos.';
 if(el('home-local-odo')){const r=recent.find(x=>x.odo);el('home-local-odo').textContent=r?r.odo+' '+r.unit:'Por confirmar';}
 if(el('check-meter')){el('check-meter').max=maxCheck;el('check-meter').value=marked;}
 dispatchEvent(new Event('festiva:data'));
}
function renderHistory(){
 const list=el('journal-records');list.replaceChildren();
 const view=[...records].sort((a,b)=>byDate(b).localeCompare(byDate(a))).filter(r=>!filter||[r.work,r.type,r.system,r.notes,r.date].join(' ').toLocaleLowerCase('es').includes(filter));
 if(!view.length)list.append(make('p',records.length?'No hay coincidencias.':'Todavía no has guardado trabajos en este navegador.','muted journal-empty'));
 for(const r of view){
  const card=make('article','','journal-line'), meta=make('p',[r.date,r.system,r.type].join(' · '),'micro');
  card.append(meta,make('h3',r.work));
  if(r.odo||r.cost)card.append(make('p',[r.odo&&r.odo+' '+r.unit,r.cost&&r.cost+' '+r.currency].filter(Boolean).join(' · '),'tiny muted'));
  if(r.notes)card.append(make('p',r.notes,'journal-notes'));
  const tools=make('div','','journal-actions');
  for(const [label,fn] of [['Editar',()=>begin(r)],['Quitar',()=>{if(!confirm('¿Quitar este registro de este navegador?'))return;records=records.filter(a=>a.id!==r.id);const ok=persist();renderHistory();updateSummary();status(ok?'Registro retirado.':'No pude guardar el cambio en este navegador.');}]]){
   const b=make('button',label,'journal-minor');b.type='button';b.onclick=fn;tools.append(b);
  }
  card.append(tools);list.append(card);
 }
}
function status(msg){el('journal-status').textContent=msg;}
function begin(r){
 const form=el('journal-form');form.reset();editId=r?.id||'';
 const defaults={date:today(),system:'Otro',type:'Mantenimiento',unit:'km',currency:'USD'};
 for(const key of ['date','system','type','work','odo','unit','cost','currency','notes'])form.elements.namedItem(key).value=r?.[key]??defaults[key]??'';
 form.hidden=false;el('journal-start').setAttribute('aria-expanded','true');el('journal-form-title').textContent=r?'Editar trabajo':'Nuevo trabajo';form.elements.namedItem('work').focus();
}
function stop(){
 el('journal-form').hidden=true;el('journal-start').setAttribute('aria-expanded','false');editId='';el('journal-start').focus();
}
function mountChecks(){
 const box=el('check-groups');box.replaceChildren();
 for(let gi=0;gi<groups.length;gi++){
  const [title,items]=groups[gi];const detail=make('details','','check-group');
  if(gi===0)detail.open=true;
  const header=make('summary',title), count=make('span','','check-count');header.append(count);detail.append(header);
  const grid=make('div','','check-grid');
  function updateGroup(){const vals=items.map((_,i)=>check[nkey(gi,i)]?.state);count.textContent=vals.filter(Boolean).length+'/'+items.length;count.dataset.flag=String(vals.includes('flag'));}
  for(let i=0;i<items.length;i++){
   const [name,who]=items[i],k=nkey(gi,i),label=make('label','','check-row'), desc=make('span','','check-desc'), select=make('select');
   desc.append(make('strong',name),make('small',who,'muted'));
   ['','clear','flag','na'].forEach((v,si)=>select.add(new Option(states[si],v)));
   label.id='check-'+k.replace(':','-');select.dataset.checkKey=k;
   select.value=check[k]?.state||'';label.dataset.result=select.value;
   select.addEventListener('change',()=>{if(allowedStates.has(select.value))check[k]={state:select.value,date:today()};else delete check[k];label.dataset.result=select.value;const ok=persist();updateGroup();updateSummary();dispatchEvent(new CustomEvent('festiva:checkchange',{detail:k}));el('check-status').textContent=ok?'Actualizado en este navegador.':'El navegador no guardó el cambio. Descarga un respaldo.';});
   label.append(desc,select);grid.append(label);
  }
  updateGroup();detail.append(grid);box.append(detail);
 }
}
function backup(){
 const blob=new Blob([JSON.stringify({version:1,records,check,plan},null,2)],{type:'application/json'});
 const href=URL.createObjectURL(blob),a=make('a');a.href=href;a.download='mi-festiva-respaldo-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),20000);
}
if(el('journal-form')){
 read();const form=el('journal-form');
 systems.forEach(x=>form.elements.namedItem('system').add(new Option(x,x)));types.forEach(x=>form.elements.namedItem('type').add(new Option(x,x)));
 el('journal-start').onclick=()=>begin();el('journal-cancel').onclick=stop;el('journal-search').addEventListener('input',e=>{filter=e.target.value.trim().toLocaleLowerCase('es');renderHistory();});
 form.addEventListener('submit',e=>{
  e.preventDefault();const values=Object.fromEntries(new FormData(form)), existing=records.find(r=>r.id===editId);
  const entry=sanitizeRec({...values,id:existing?.id||(window.crypto?.randomUUID?.()??Date.now().toString(36)),created:existing?.created||new Date().toISOString()});
  if(!entry){status('Completa la fecha, el trabajo, el tipo y el sistema.');return;}
  if(!existing&&records.length>=700){status('Ya hay 700 registros. Descarga un respaldo antes de liberar espacio.');return;}
  if(existing)records=records.map(r=>r.id===existing.id?entry:r);else records.push(entry);
  const ok=persist();stop();renderHistory();updateSummary();status(ok?'Guardado en este navegador.':'El navegador no pudo guardarlo. Descarga un respaldo.');
 });
 for(const b of document.querySelectorAll('[data-journal-backup]'))b.onclick=backup;
 el('journal-restore').onchange=async e=>{
  const f=e.target.files?.[0];e.target.value='';if(!f)return;
  try{
   if(f.size>2e6)throw Error();
   const src=JSON.parse(await f.text());if(src?.version!==1||!Array.isArray(src.records)||src.records.length>700)throw Error();
   const map=new Map(records.map(r=>[r.id,r]));
   for(const r0 of src.records){const r=sanitizeRec(r0);if(!r)throw Error();if(!map.has(r.id))map.set(r.id,r);}
   if(map.size>700)throw Error();
   records=[...map.values()];check={...sanitizeChecks(src.check),...check};const incoming=cleanPlan(src.plan), merged=new Map(plan.items.map(x=>[x.id,x]));for(const item of incoming.items)if(!merged.has(item.id))merged.set(item.id,item);plan=cleanPlan({odo:plan.odo||incoming.odo,items:[...merged.values()]});const ok=persist();renderHistory();mountChecks();updateSummary();status(ok?'Respaldo combinado: conservé los registros existentes.':'Respaldo abierto, pero el navegador no lo pudo guardar.');
  }catch{status('No se pudo leer ese archivo. Elige un respaldo JSON de Mi Festiva.');}
 };
 renderHistory();mountChecks();updateSummary();
 if(!storage)status('El almacenamiento de este navegador no está disponible. Puedes descargar un respaldo.');
}

export function lastInspection(key){const entry=check[key];return entry?{status:states[entry.state==='clear'?1:entry.state==='flag'?2:3],date:entry.date}:null;}
