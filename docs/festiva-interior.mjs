import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original 1993-era cockpit, interpreted from the period Ford brochure, pp. 3–4.
// No brochure images, private photos, sample textures, or third-party meshes are embedded.
const mat=(c,r=.69,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const twopi=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
function put(p,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;
}
function box(p,m,w,h,d,r,x,y,z){
  return put(p,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.47,h*.47,d*.47)),m,x,y,z);
}
function shaft(p,m,a,b,r1,r2=r1,n=12){
  const a3=V(...a),b3=V(...b),d=b3.clone().sub(a3),o=put(p,new T.CylinderGeometry(r2,r1,d.length(),n),m);
  o.position.copy(a3).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
}
function surface(p,m,cols,rows,point,front=true){
  const xyz=[],uv=[],idx=[];
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){xyz.push(...point(x/cols,y/rows));uv.push(x/cols,y/rows)}
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=y*(cols+1)+x,b=a+1,c=a+cols+1,d=c+1;idx.push(...(front?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return put(p,g,m);
}
function bake(p){
  const part=new Map();p.updateMatrixWorld(true);
  for(const o of [...p.children])if(o.isMesh){
    const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(o.matrix);
    const list=part.get(o.material)||[];list.push(a);part.set(o.material,list);p.remove(o);o.geometry.dispose();
  }
  for(const [m,list] of part){
    const g=mergeGeometries(list,false);list.forEach(i=>i.dispose());if(g)put(p,g,m);
  }
}
function drawn(w,h,painter){
  if(typeof document==='undefined')return null;
  const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;const ctx=cvs.getContext('2d');if(!ctx)return null;
  painter(ctx,w,h);const t=new T.CanvasTexture(cvs);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
const lightPanel=(map,fallback=0x222527)=>map?new T.MeshBasicMaterial({map}):new T.MeshBasicMaterial({color:fallback});
function speedFace(){
  return drawn(768,290,(c,w,h)=>{
    c.fillStyle='#151b1b';c.fillRect(0,0,w,h);
    const halo=c.createLinearGradient(0,0,0,h);halo.addColorStop(0,'#222c2b');halo.addColorStop(1,'#0d1214');
    c.fillStyle=halo;c.fillRect(0,0,w,h);c.strokeStyle='#3b4240';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);
    const xc=w*.5,yc=h*.643,R=h*.51;
    c.font='600 31px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e9dec1';c.strokeStyle='#ebe0c4';
    for(let k=0;k<=32;k++){
      const t=-2.32+4.64*k/32,heavy=k%4===0,r0=heavy?R-24:R-12;
      c.lineWidth=heavy?4:2;c.beginPath();c.moveTo(xc+Math.sin(t)*r0,yc-Math.cos(t)*r0);c.lineTo(xc+Math.sin(t)*R,yc-Math.cos(t)*R);c.stroke();
      if(heavy){const n=R-47;c.fillText(String(k*5),xc+Math.sin(t)*n,yc-Math.cos(t)*n)}
    }
    c.font='bold 18px monospace';c.fillText('km/h',xc,yc+31);
    c.fillStyle='#241f15';c.fillRect(xc-67,yc+56,134,23);c.strokeStyle='#454638';c.lineWidth=2;c.strokeRect(xc-67,yc+56,134,23);
    c.font='14px monospace';c.fillStyle='#a8ad85';c.fillText('FESTIVA',xc,yc+67);
    for(const [x,label,flag] of [[86,'FUEL','F'],[w-86,'TEMP','H']]){
      c.strokeStyle='#d2c4a0';c.fillStyle='#d2c4a0';c.lineWidth=3;c.beginPath();c.arc(x,160,52,3.62,5.82);c.stroke();
      c.font='bold 12px monospace';c.fillText(label,x,187);c.fillText(flag,x+37,125);c.fillText(label==='FUEL'?'E':'C',x-37,125);
      c.strokeStyle=label==='TEMP'?'#cf7056':'#c2cdb3';c.beginPath();c.moveTo(x,160);c.lineTo(x+12,124);c.stroke();
    }
  });
}
function audioFace(){
  return drawn(384,138,(c,w,h)=>{
    c.fillStyle='#1e211e';c.fillRect(0,0,w,h);c.fillStyle='#101412';c.fillRect(12,10,137,40);c.fillStyle='#b7c99d';
    c.font='600 22px monospace';c.fillText('FM  98.5',22,37);c.fillStyle='#121511';c.fillRect(172,19,196,25);
    c.strokeStyle='#535751';c.lineWidth=2;c.strokeRect(172,19,196,25);c.fillStyle='#60665d';c.font='11px monospace';c.fillText('STEREO',270,35);
    for(let i=0;i<6;i++){c.fillStyle='#353935';c.fillRect(37+47*i,78,39,23);c.fillStyle='#c1c4aa';c.font='13px monospace';c.fillText(String(i+1),53+47*i,95)}
    for(const x of [21,w-21]){c.fillStyle='#51564f';c.beginPath();c.arc(x,115,13,0,twopi);c.fill();}
  });
}
export function buildFestivaInterior(){
  const group=new T.Group(),staticParts=new T.Group(),wheel=new T.Group();
  group.name='Festiva cabin';group.add(staticParts,wheel);
  const black=mat(0x161919,.84), dash=mat(0x303330,.82), dark=mat(0x252826,.76), floor=mat(0x191d1c,.99),
    trim=mat(0x454641,.66), optic=mat(0x656d65,.57,.13), cloth=mat(0x514c45,.96), red=mat(0x892222,.62),
    dialRed=new T.MeshBasicMaterial({color:0xe27955}), glassEdge=mat(0x242a29,.66), chrome=mat(0xa4a9a1,.45,.17);
  const coat=new T.MeshPhysicalMaterial({color:0x0baabd,roughness:.37,metalness:.10,clearcoat:.52,side:T.DoubleSide});
  // Hood through the windscreen. Open glazing avoids a full-screen windshield tint.
  surface(staticParts,coat,14,18,(u,t)=>{
    const x=u*2-1;return [x*(.77+.028*Math.sin(t*Math.PI)),.878-.095*t-.019*x*x,-.698-1.14*t+.08*x*x*t];
  });
  // Top of dash and glovebox is a genuinely sloping upper cowl with low windscreen base.
  const dashTop=new T.MeshStandardMaterial({color:0x3c3e37,roughness:.85,side:T.DoubleSide});
  surface(staticParts,dashTop,16,12,(u,t)=>{
    const x=(u*2-1)*.749;return [x,.887+.047*Math.sin(t*2.5)-.022*x*x,-.75+.53*t+.069*x*x];
  });
  box(staticParts,dash,1.492,.265,.243,.061,0,.794,-.326);
  box(staticParts,dark,1.485,.042,.217,.018,0,.839,-.255);
  box(staticParts,black,1.456,.031,.055,.012,0,.712,-.233);
  for(const side of [-1,1]){
    shaft(staticParts,glassEdge,[side*.759,.881,-.756],[side*.642,1.435,-.276],.031,.025);
    shaft(staticParts,trim,[side*.714,.911,-.726],[side*.604,1.418,-.262],.019,.017);
    shaft(staticParts,glassEdge,[side*.754,.881,-.703],[side*.739,.838,.605],.023,.027);
    box(staticParts,dark,.125,.391,1.04,.054,side*.744,.652,.025);
    box(staticParts,cloth,.038,.196,.695,.018,side*.682,.636,.14);
    box(staticParts,black,.066,.055,.341,.019,side*.684,.692,.105);
    box(staticParts,trim,.038,.041,.102,.013,side*.674,.743,.29);
    // Endpoint door vent.
    const x=side*.66;
    box(staticParts,trim,.106,.08,.029,.009,x,.865,-.206);
    box(staticParts,black,.090,.064,.014,.005,x,.865,-.186);
    for(let k=0;k<4;k++)box(staticParts,optic,.079,.004,.010,.001,x,.845+.012*k,-.176);
  }
  // Top headliner and short sun visors on either side of a period mirror.
  box(staticParts,trim,1.24,.024,.096,.010,0,1.466,-.277).rotation.x=-.105;
  for(const x of [-.43,.431])box(staticParts,cloth,.354,.017,.089,.007,x,1.438,-.263).rotation.x=-.135;
  shaft(staticParts,black,[0,1.43,-.288],[0,1.339,-.455],.021);
  box(staticParts,black,.252,.079,.042,.021,0,1.33,-.453).rotation.x=.11;
  const mirror=mat(0x536262,.23,.19);box(staticParts,mirror,.229,.060,.013,.006,0,1.331,-.426).rotation.x=.11;
  // Driver's rectangular instrument binnacle with speed scale and two small auxiliary gauges.
  const cx=-.412, cy=1.009, speedZ=-.409, screenW=.448, screenH=.175;
  box(staticParts,dash,.510,.217,.246,.036,cx,.972,-.550);
  box(staticParts,black,.472,.192,.031,.012,cx,.999,-.432);
  put(staticParts,new T.PlaneGeometry(screenW,screenH),lightPanel(speedFace()),cx,cy-.009,speedZ);
  const needle=new T.Group();needle.position.set(cx,cy-.009-(.643-.5)*screenH,speedZ+.006);
  put(needle,new T.PlaneGeometry(.005,.084),dialRed,0,.024,0);group.add(needle);
  const pivot=put(staticParts,new T.CircleGeometry(.010,16),lightPanel(null,0x3b3b35),cx,needle.position.y,speedZ+.007);pivot.rotation.z=.01;
  box(staticParts,black,.445,.018,.041,.006,cx,1.096,-.416);
  const glare=mat(0x6c7b77,.51,.02);glare.transparent=true;glare.opacity=.10;glare.depthWrite=false;
  box(staticParts,glare,.437,.169,.009,.004,cx,cy-.01,-.403);
  // Centre vents, heater sliders, cassette fascia, glove compartment and tunnel selector.
  for(const x of [-.081,.074]){
    box(staticParts,trim,.146,.092,.032,.010,x,.869,-.202);
    box(staticParts,black,.125,.072,.015,.005,x,.869,-.181);
    for(let i=-2;i<=2;i++)box(staticParts,optic,.113,.004,.010,.001,x,.869+i*.011,-.172);
    box(staticParts,trim,.009,.065,.011,.003,x+.014,.869,-.168);
  }
  box(staticParts,red,.033,.027,.016,.006,.177,.853,-.192);
  box(staticParts,dark,.326,.112,.187,.018,0,.766,-.315);
  for(let i=0;i<3;i++){
    const y=.791-i*.025;
    box(staticParts,black,.266,.012,.019,.004,0,y,-.209);
    box(staticParts,i===0?red:optic,.041,.013,.023,.004,[-.046,.02,.088][i],y,-.197);
  }
  box(staticParts,black,.294,.127,.127,.015,0,.654,-.280);
  put(staticParts,new T.PlaneGeometry(.272,.099),lightPanel(audioFace()),0,.655,-.212);
  box(staticParts,dark,.428,.128,.044,.019,.451,.769,-.191);
  box(staticParts,black,.088,.023,.022,.006,.449,.798,-.163);
  box(staticParts,floor,1.3,.051,1.65,.025,0,.289,-.005);
  box(staticParts,dark,.283,.291,.806,.053,0,.456,-.037).rotation.x=-.13;
  box(staticParts,black,.213,.044,.320,.019,0,.604,.041).rotation.x=-.12;
  box(staticParts,chrome,.104,.011,.210,.005,.005,.626,.051).rotation.x=-.12;
  box(staticParts,black,.036,.013,.187,.004,0,.636,.051).rotation.x=-.12;
  const gearSigns=drawn(128,256,(c,w,h)=>{c.fillStyle='#252823';c.fillRect(0,0,w,h);c.fillStyle='#dedbc0';c.font='bold 34px monospace';c.textAlign='center';['P','R','N','D','2','L'].forEach((t,i)=>c.fillText(t,w*.5,36+i*39));});
  const gr=put(staticParts,new T.PlaneGeometry(.047,.189),lightPanel(gearSigns),.071,.631,.056);gr.rotation.x=-Math.PI/2-.12;
  const selector=new T.Group();selector.position.set(0,.636,.074);group.add(selector);
  shaft(selector,chrome,[0,0,0],[0,.116,.047],.013);
  box(selector,black,.077,.068,.073,.028,0,.122,.048);
  bake(selector);
  // Two-spoke driver wheel, dark vinyl trim, and stalks as actual 3-D forms.
  wheel.position.set(cx,.901,-.087);wheel.rotation.x=-.286;
  const spin=new T.Group();wheel.add(spin);
  put(spin,new T.TorusGeometry(.181,.022,12,46),black,0,0,0);
  put(spin,new T.TorusGeometry(.174,.007,7,46),trim,0,0,.016);
  for(const side of [-1,1]){
    const spoke=box(spin,dark,.132,.049,.028,.011,side*.099,-.046,.006);spoke.rotation.z=-side*.34;
    box(spin,trim,.084,.010,.009,.003,side*.104,-.038,.024).rotation.z=-side*.34;
  }
  box(spin,dark,.156,.106,.055,.028,0,-.013,.019);box(spin,trim,.064,.051,.015,.007,0,-.012,.052);
  const blue=mat(0x173c5f,.41,.18),oval=put(spin,new T.SphereGeometry(1,14,8),blue,0,-.013,.065);oval.scale.set(.022,.011,.005);
  shaft(staticParts,dark,[cx,.902,-.110],[cx,.897,-.288],.056,.076);
  for(const side of [-1,1]){
    shaft(staticParts,black,[cx+side*.05,.928,-.163],[cx+side*.190,.949,-.147],.009);
    box(staticParts,black,.059,.025,.024,.008,cx+side*.198,.951,-.143);
  }
  // Open footwell; portions visible in a lower or wider camera.
  for(const x of [-.495,-.342]){
    shaft(staticParts,trim,[x,.437,-.347],[x,.526,-.466],.014);
    box(staticParts,dark,.055,.037,.019,.004,x,.440,-.330).rotation.x=-.28;
  }
  bake(spin);bake(staticParts);
  function update({speed=0,steering=0,gear='D',paint}={}){
    spin.rotation.z=T.MathUtils.clamp(steering,-1,1)*1.58;
    needle.rotation.z=2.32-4.64*Math.min(160,Math.abs(speed))/160;
    selector.position.z=gear==='R'?.009:gear==='N'?.044:.090;
    if(paint&&paint.isColor)coat.color.copy(paint);else if(paint)coat.color.set(paint);
  }
  update();
  return {group,wheel:spin,update,coat,eye:V(-.42,1.225,.28)};
}

