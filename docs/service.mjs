import {dateToday,serviceState,saveServiceState} from './mantenimiento.mjs?v=14';
const by=id=>document.getElementById(id), make=(tag,v='',c='')=>{const n=document.createElement(tag);n.textContent=v;if(c)n.className=c;return n;};
const dateView=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?s.split('-').reverse().join('/'):s||'';
const btn=(label,fn)=>{const n=make('button',label,'svc-btn');n.type='button';n.addEventListener('click',fn);return n;};
const link=(label,href)=>{const n=make('a',label,'svc-link');n.href=href;return n;};
const fmtN=v=>Number(v).toLocaleString('es-VE',{maximumFractionDigits:2});
const pendingForm=by('pending-form'), odoForm=by('odo-form');
let editPending=null;
function toggle(which,on,focus=true){
 const isTask=which==='task', opener=by(isTask?'pending-add':'odo-open'), form=isTask?pendingForm:odoForm;
 form.hidden=!on;opener.setAttribute('aria-expanded',String(on));
 if(focus)(on?form.querySelector('input'):opener).focus();
}
function beginTask(row){
 editPending=row?.id||null;pendingForm.reset();by('pending-status').textContent='';
 for(const name of ['label','due','priority'])pendingForm.elements.namedItem(name).value=row?.[name]??(name==='priority'?'normal':'');
 toggle('task',true);
}
function beginOdo(){
 const state=serviceState(),last=state.odo||state.lastOdo;
 odoForm.elements.value.value=last?.value||'';odoForm.elements.unit.value=last?.unit||'km';odoForm.elements.date.value=dateToday();
 by('odo-status').textContent='';toggle('odo',true);
}
by('pending-add').onclick=()=>beginTask();
by('pending-cancel').onclick=()=>toggle('task',false);
by('odo-open').onclick=beginOdo;
by('odo-cancel').onclick=()=>toggle('odo',false);
pendingForm.addEventListener('submit',e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(pendingForm)), state=serviceState(), old=state.items.find(x=>x.id===editPending);
 if(!data.label.trim()){by('pending-status').textContent='Escribe qué falta hacer.';return;}
 if(!old&&state.items.length>=250){by('pending-status').textContent='Ya hay 250 pendientes registrados.';return;}
 const next={...data,id:old?.id||globalThis.crypto?.randomUUID?.()||String(Date.now()),done:old?.done||''};
 state.items=old?state.items.map(x=>x.id===old.id?next:x):[...state.items,next];
 if(!saveServiceState(state)){by('pending-status').textContent='No se pudo guardar en este dispositivo.';return;}
 toggle('task',false);by('pending-status').textContent='Pendiente guardado.';
});
odoForm.addEventListener('submit',e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(odoForm));
 if(!/^\d{1,7}$/.test(data.value)||!data.date||data.date>dateToday()){by('odo-status').textContent='Escribe una lectura válida y una fecha que no sea futura.';return;}
 const state=serviceState();state.odo=data;
 if(!saveServiceState(state)){by('odo-status').textContent='No se pudo guardar la lectura.';return;}
 toggle('odo',false);by('odo-status').textContent='Lectura guardada.';
});
function mark(row){
 const st=serviceState();st.items=st.items.map(x=>x.id===row.id?{...x,done:x.done?'':dateToday()}:x);
 const ok=saveServiceState(st);by('pending-status').textContent=!ok?'No se pudo guardar el cambio.':row.done?'Pendiente reabierto.':'Marcado como resuelto. Si ya se hizo un trabajo, anótalo también en el historial.';
}
function taskRow(row){
 const article=make('article','','svc-block svc-task'), body=make('div');
 body.append(make('b',row.label),make('p',row.done?'Resuelto el '+dateView(row.done):[row.priority==='alta'?'Prioridad alta':'',row.due?'Para el '+dateView(row.due):'Sin fecha'].filter(Boolean).join(' · '),'hint'));
 const controls=make('div','','actions');
 controls.append(btn(row.done?'Reabrir':'Marcar resuelto',()=>mark(row)));
 if(!row.done)controls.append(btn('Editar',()=>beginTask(row)));
 article.append(body,controls);return article;
}
function paint(){
 const st=serviceState();
 const odo=st.odo&&(!st.lastOdo||st.odo.date>=st.lastOdo.sort)?st.odo:st.lastOdo;
 const active=st.items.filter(x=>!x.done).sort((a,b)=>((a.priority==='alta'?0:1)-(b.priority==='alta'?0:1))||(a.due||'9999').localeCompare(b.due||'9999'));
 const done=st.items.filter(x=>x.done).sort((a,b)=>b.done.localeCompare(a.done));
 by('dash-odo').textContent=odo?fmtN(odo.value)+' '+odo.unit:'Sin lectura registrada';
 by('spec-odo').textContent=by('dash-odo').textContent;
 by('dash-odo-note').textContent=odo?'Lectura del '+dateView(odo.date):'Anota lo que marca el tablero.';
 const first=active[0], flag=st.flags[0];
 by('dash-next').textContent=first?.label||flag?.label||'No hay pendientes anotados';
 by('dash-next-note').textContent=first?(first.due?'Fecha objetivo: '+dateView(first.due):'Sin fecha objetivo')+(active.length>1?' · '+active.length+' abiertos':''):flag?'Requiere atención según tu revisión.':'Anota lo que quieras revisar con el mecánico.';
 by('dash-review-note').textContent=st.flags.length?st.flags.length+(st.flags.length===1?' punto por atender':' puntos por atender'):'Cauchos, luces, fluidos y más';
 const rec=by('dash-recent'), imported=Array.isArray(window.festivaImported)?window.festivaImported:[];
 const source=st.recent.length?st.recent:imported;
 rec.replaceChildren();
 for(const r of source.length?source:[{label:'Compra del Festiva',date:'Diciembre de 2023',type:'Adquisición'}]){
  const a=make('article'), h=make('b',r.label), p=make('p',[dateView(r.date),r.type||r.system].filter(Boolean).join(' · '),'hint');a.append(p,h);rec.append(a);
 }
 by('dash-history-note').hidden=source.length>0;
 const list=by('pending-list'), checked=by('pending-flags');
 list.replaceChildren(...active.map(taskRow));
 if(!active.length)list.append(make('p','No has anotado pendientes en este dispositivo.','hint'));
 checked.replaceChildren();
 for(const f of st.flags){const p=make('p');p.append(link(f.label,'#revision?item='+encodeURIComponent(f.key)));checked.append(p);}
 if(!st.flags.length)checked.append(make('p','No hay puntos marcados para atender.','hint'));
 by('completed-details').hidden=!done.length;by('completed-count').textContent='('+done.length+')';by('pending-done').replaceChildren(...done.map(taskRow));
}
const img=by('vehicle-photo'), fileInput=by('vehicle-photo-input'), photoKey='mi-festiva-foto-local-1';
function updatePhoto(){
 let data='';try{data=localStorage.getItem(photoKey)||'';}catch{}
 const has=/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(data);
 if(has)img.src=data;else img.removeAttribute('src');img.hidden=!has;by('photo-empty').hidden=has;by('remove-vehicle-photo').hidden=!has;
}
by('pick-vehicle-photo').onclick=()=>fileInput.click();
by('remove-vehicle-photo').onclick=()=>{try{localStorage.removeItem(photoKey);updatePhoto();by('vehicle-photo-status').textContent='Foto retirada de este dispositivo.';}catch{by('vehicle-photo-status').textContent='No se pudo quitar la foto.';}};
fileInput.addEventListener('change',async ()=>{
 const f=fileInput.files?.[0];fileInput.value='';if(!f)return;
 const msg=by('vehicle-photo-status');let url='';
 try{
  if(f.size>22*1024*1024||f.type==='image/svg+xml')throw Error('Elige una foto JPG o PNG de menos de 22 MB.');
  url=URL.createObjectURL(f);const source=new Image();source.src=url;await source.decode();
  const scale=Math.min(1,1120/Math.max(source.naturalWidth,source.naturalHeight));const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(source.naturalWidth*scale));c.height=Math.max(1,Math.round(source.naturalHeight*scale));
  const ctx=c.getContext('2d');ctx.fillStyle='#f3f5f2';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(source,0,0,c.width,c.height);
  localStorage.setItem(photoKey,c.toDataURL('image/jpeg',.82));
  updatePhoto();msg.textContent='Foto guardada en este dispositivo. No se subió.';
 }catch{msg.textContent='No pude guardar la foto. Prueba con un JPG o PNG más pequeño.';}
 finally{if(url)URL.revokeObjectURL(url);}
});
function intent(){
 const [view,query]=location.hash.slice(1).split('?'), action=new URLSearchParams(query||'').get('accion');
 if(view==='historial'&&action==='nuevo')by('journal-start').click();
 if(view==='pendientes'&&action==='nuevo')beginTask();
 if(view==='ficha'&&action==='odometro')beginOdo();
}
addEventListener('hashchange',intent);
addEventListener('festiva:data',paint);updatePhoto();paint();intent();
