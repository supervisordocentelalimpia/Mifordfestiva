const HIST = ['id','fecha','precision_fecha','tipo','sistema','descripcion','diagnostico','trabajo_realizado','resultado','kilometraje','unidad_odometro','costo_repuestos','costo_mano_obra','moneda','responsable','estado','fuente','evidencia_url','proxima_fecha','proximo_km','titulo','foto_id','compartir','archivado','solicitud_id'];
const ACC = ['id','etiqueta','rol','vence_ms','revocado','digest'];
const FOTO = ['id','titulo','drive_id','compartir','tipo'];
function json_(payload) { return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({service:'Mi Festiva',version:1}); }
function doPost(e) {
  const body=e&&e.postData&&e.postData.contents;
  if(typeof body!=='string'||body.length>690000 || !/^text\/plain(?:;|$)/i.test(e.postData.type||''))return json_({ok:false,error:'Solicitud inválida.'});
  const actions={getData,saveRecord,deleteRecord,createAccess,listAccess,revokeAccess,addPhoto};
  const arity={getData:1,saveRecord:2,deleteRecord:2,createAccess:4,listAccess:1,revokeAccess:2,addPhoto:2};
  try{
    const req=JSON.parse(body),name=req&&req.action,args=req&&req.args;
    if(typeof name!=='string'||!Object.prototype.hasOwnProperty.call(actions,name)||!Array.isArray(args)||args.length!==arity[name])return json_({ok:false,error:'Operación inválida.'});
    return json_({ok:true,result:actions[name](...args)});
  }catch(_){return json_({ok:false,error:'No se completó la operación. Revisa tus permisos o los datos ingresados.'});}
}
function cfg_() { return PropertiesService.getScriptProperties(); }
function sheet_(name) { const id=cfg_().getProperty('FESTIVA_SHEET_ID'); if(!id) throw new Error('Base no configurada.'); return SpreadsheetApp.openById(id).getSheetByName(name); }
function lock_(task) { const l=LockService.getScriptLock(); l.waitLock(8000); try{return task();} finally{l.releaseLock();} }
function setupFestiva_() {
  const p=cfg_(), id=p.getProperty('FESTIVA_SHEET_ID'), key=p.getProperty('FESTIVA_ADMIN_KEY'), folder=p.getProperty('FESTIVA_PHOTO_FOLDER');
  if(!id || !folder || !/^[a-f0-9]{64}$/i.test(key||'')) throw new Error('Completa FESTIVA_SHEET_ID, FESTIVA_PHOTO_FOLDER y una clave aleatoria de 64 caracteres hexadecimales en propiedades del script.');
  const db=SpreadsheetApp.openById(id);
  const driveFolder=DriveApp.getFolderById(folder);
  if(driveFolder.getSharingAccess()!==DriveApp.Access.PRIVATE || driveFolder.getEditors().length || driveFolder.getViewers().length) throw new Error('Usa una carpeta de fotos privada, sin personas invitadas.');
  [[ 'Historial',HIST ],['Accesos',ACC],['Fotos web',FOTO]].forEach(([name,headers])=>{
    const s=db.getSheetByName(name)||db.insertSheet(name);
    if(s.getMaxColumns()<headers.length) s.insertColumnsAfter(s.getMaxColumns(),headers.length-s.getMaxColumns());
    const old=s.getRange(1,1,1,headers.length).getValues()[0];
    if(old.some((x,i)=>x && x!==headers[i])) throw new Error('Encabezado incompatible: '+name);
    s.getRange(1,1,1,headers.length).setValues([headers]); s.setFrozenRows(1);
  });
}
function rows_(s,n) { const end=s.getLastRow(); return end<=1?[]:s.getRange(2,1,end-1,n).getDisplayValues(); }
function str_(s,n) { return typeof s==='string'?s.trim().slice(0,n):''; }
function safe_(s,n) { const t=str_(s,n); return /^[=+@-]/.test(t)?"'"+t:t; }
function dig_(v,key) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(v,key)).replace(/=+$/,''); }
function eq_(a,b) { if(a.length!==b.length)return false; let n=0; for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0; }
function id_() { return Utilities.getUuid().replace(/-/g,''); }
function role_(token) {
  const key=cfg_().getProperty('FESTIVA_ADMIN_KEY');
  if(!key || typeof token!=='string' || token.length>128) return {role:'demo'};
  if(eq_(token,key)) return {role:'admin'};
  if(!/^[a-f0-9]{32}\.[A-Za-z0-9_-]{43}$/.test(token)) return {role:'demo'};
  const id=token.split('.')[0];
  if(!eq_(token,id+'.'+dig_('access:'+id,key))) return {role:'demo'};
  const a=sheet_('Accesos');const hit=a&&rows_(a,ACC.length).find(r=>r[0]===id);
  return hit && !hit[4] && Number(hit[3])>Date.now() && ['viewer','contributor'].includes(hit[2]) && eq_(hit[5],dig_('stored:'+token,key))?{role:hit[2],id}: {role:'demo'};
}
function admin_(token){if(role_(token).role!=='admin') throw new Error('Se requiere acceso de administración.');}
function record_(r,admin) {
  const base={id:r[0],date:r[1],precision:r[2],type:r[3],system:r[4],title:r[20]||r[5],description:admin?r[5]:r[7],diagnosis:admin?r[6]:'',result:admin?r[8]:'',odometer:r[9],unit:r[10],cost:admin?r[11]:'',currency:admin?r[13]:'',status:r[15],photo:r[21],share:r[22]==='sí'};
  return base;
}
function getData(token) {
  const a=role_(token), admin=a.role==='admin';
  if(a.role==='demo')return {role:'demo',records:[],photos:[]};
  const records=rows_(sheet_('Historial'),HIST.length).filter(r=>r[0]&&!r[23]&&(admin || r[22]==='sí' && r[15]!=='Por revisar')).reverse().map(r=>record_(r,admin));
  const photos=rows_(sheet_('Fotos web'),FOTO.length).filter(r=>r[0]&&(admin||r[3]==='sí')).reverse().slice(0,8).flatMap(r=>{
    try {const file=DriveApp.getFileById(r[2]); if(file.isTrashed()||file.getSize()>500000)return []; return [{id:r[0],title:r[1],dataUrl:'data:'+r[4]+';base64,'+Utilities.base64Encode(file.getBlob().getBytes())}];} catch(e){return [];}
  });
  return {role:a.role,records,photos};
}
function saveRecord(token,rec) {
  const a=role_(token), admin=a.role==='admin';
  if(!admin&&a.role!=='contributor')throw new Error('Este acceso no permite registrar.');
  if(!rec||typeof rec!=='object')throw new Error('Registro inválido.');
  const rawTitle=str_(rec.title,120), date=str_(rec.date,10);
  if(!rawTitle || date&&!/^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/.test(date))throw new Error('Revisa el título y la fecha.');
  if(date.length===10 && (isNaN(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date))throw new Error('La fecha no existe.');
  return lock_(()=>{
    const s=sheet_('Historial'), old=rows_(s,HIST.length);
    const requested=admin?str_(rec.id,64):'', idx=requested?old.findIndex(r=>r[0]===requested&&!r[23]):-1;
    const requestId=str_(rec.requestId,64);
    if(requested && idx<0)throw new Error('No se encontró el registro.');
    if(!admin && old.filter(x=>x[16]==='Acceso '+a.id).length>=50)throw new Error('Este acceso agotó su cupo de aportes.');
    if(!requested && requestId){const same=old.find(x=>x[24]===requestId&&x[16]===(admin?'propietario':'Acceso '+a.id));if(same)return {id:same[0]};}
    const row=idx<0?Array(HIST.length).fill(''):old[idx].slice();
    const status=safe_(rec.status,42);
    const odo=str_(String(rec.odometer??''),18), cost=str_(String(rec.cost??''),18);
    if(odo&&!/^\d+(?:[.,]\d{1,2})?$/.test(odo) || cost&&!/^\d+(?:[.,]\d{1,2})?$/.test(cost))throw new Error('Revisa el odómetro o el costo.');
    row[0]=requested||id_();row[1]=date;row[2]=safe_(rec.precision,22);row[3]=safe_(rec.type,32);row[4]=safe_(rec.system,42);
    row[5]=safe_(rec.description,1500);row[6]=admin?safe_(rec.diagnosis,1000):'';row[7]=admin && rec.share===true?row[5]:'';row[8]=admin?safe_(rec.result,1000):'';
    row[9]=odo;row[10]=safe_(rec.unit,12);row[11]=admin?cost:'';row[13]=admin?safe_(rec.currency,10):'';
    row[15]=admin?(status||'Registrado'):'Por revisar';row[16]=admin?'propietario':'Acceso '+a.id;row[20]=safe_(rawTitle,120);row[21]=admin?safe_(rec.photo,64):'';
    row[22]=admin&&rec.share===true?'sí':'';row[24]=safe_(requestId,64);
    const range=s.getRange(idx<0?s.getLastRow()+1:idx+2,1,1,HIST.length);
    range.setNumberFormat('@').setValues([row.map(v=>typeof v==='string' && v[0]==='='?"'"+v:v)]);
    return {id:row[0]};
  });
}
function deleteRecord(token,id){
  admin_(token);return lock_(()=>{const s=sheet_('Historial'),n=rows_(s,HIST.length).findIndex(r=>r[0]===id&&r[0]);if(n<0)throw new Error('No se encontró el registro.');s.getRange(n+2,24).setValue(new Date().toISOString());return {ok:true};});
}
function createAccess(token,label,days,role){
  admin_(token);const url=cfg_().getProperty('FESTIVA_SITE_URL');
  if(!url||!/^https:\/\/[a-z0-9-]+\.github\.io\/[a-z0-9._-]+\/$/i.test(url))throw new Error('Primero publica la versión de producción.');
  if(!['viewer','contributor'].includes(role))throw new Error('Permiso no válido.');
  const ttl=Number(days);if(!Number.isInteger(ttl)||ttl<1||ttl>365)throw new Error('Elige una vigencia de 1 a 365 días.');
  return lock_(()=>{const id=id_(),key=cfg_().getProperty('FESTIVA_ADMIN_KEY'),t=id+'.'+dig_('access:'+id,key);const s=sheet_('Accesos');s.appendRow([id,safe_(label,60)||'Enlace',role,String(Date.now()+ttl*86400000),'',dig_('stored:'+t,key)]);return {url:url+'#access='+encodeURIComponent(t),id};});
}
function listAccess(token){
  admin_(token);return rows_(sheet_('Accesos'),ACC.length).map(r=>({id:r[0],label:r[1],role:r[2],expires:new Date(Number(r[3])).toISOString(),expiresAt:new Date(Number(r[3])).toISOString(),revoked:!!r[4]}));
}
function revokeAccess(token,id){
  admin_(token);return lock_(()=>{const s=sheet_('Accesos'),n=rows_(s,ACC.length).findIndex(r=>r[0]===id&&r[0]);if(n<0)throw new Error('Enlace no encontrado.');s.getRange(n+2,5).setValue(new Date().toISOString());return {ok:true};});
}
function addPhoto(token,item){
  admin_(token);const m=typeof item?.dataUrl==='string'&&item.dataUrl.length<675000&&item.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if(!m)throw new Error('Usa una foto JPG, PNG o WebP comprimida.');
  const bytes=Utilities.base64Decode(m[2]), b=i=>bytes[i]&255;
  if(bytes.length<12||bytes.length>500000||!(m[1]==='image/jpeg'&&b(0)===255&&b(1)===216&&b(2)===255||m[1]==='image/png'&&b(0)===137&&b(1)===80&&b(2)===78&&b(3)===71||m[1]==='image/webp'&&b(0)===82&&b(1)===73&&b(2)===70&&b(3)===70&&b(8)===87&&b(9)===69&&b(10)===66&&b(11)===80))throw new Error('Archivo inválido o superior a 500 kB.');
  return lock_(()=>{const id=id_(),ext=m[1].split('/')[1],folder=DriveApp.getFolderById(cfg_().getProperty('FESTIVA_PHOTO_FOLDER'));
  if(folder.getSharingAccess()!==DriveApp.Access.PRIVATE||folder.getEditors().length||folder.getViewers().length)throw new Error('La carpeta de fotos debe mantenerse privada.');
  const f=folder.createFile(Utilities.newBlob(bytes,m[1],id+'.'+ext));sheet_('Fotos web').appendRow([id,safe_(item.title,120)||'Foto',f.getId(),item.share===true?'sí':'',m[1]]);return {id};});
}
