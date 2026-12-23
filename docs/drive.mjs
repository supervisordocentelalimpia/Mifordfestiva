import * as T from 'three';
import {TrackballControls} from 'three/addons/controls/TrackballControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {FRAME_STEP,DRY_LIMIT_KPH,newHandling,stepHandling} from './drive-handling.mjs';

const $=(root,s)=>root.querySelector(s);
const clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const material=(c,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness,metalness});
const paint=()=>material(0x109cad,.27,.4);
function mesh(group,geom,mat,x=0,y=0,z=0) {
 const m=new T.Mesh(geom,mat); m.position.set(x,y,z); group.add(m); return m;
}
function box(group,w,h,d,r,mat,x,y,z) {
 return mesh(group,new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z);
}
// Form the silhouette with contiguous rounded cross-sections, not stacks of cubes.
function shell(group,mat,sections) {
 const p=[],idx=[],n=20;
 for(const [z,w,lo,hi,k] of sections) for(let i=0;i<n;i++) {
  const a=2*Math.PI*i/n, sn=Math.sin(a), cs=Math.cos(a);
  p.push(w*Math.sign(cs)*Math.pow(Math.abs(cs),k), (lo+hi)/2+(hi-lo)/2*Math.sign(sn)*Math.pow(Math.abs(sn),k), z);
 }
 for(let j=0;j<sections.length-1;j++) for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n; idx.push(a,b,a+n,b,b+n,a+n);
 }
 for(let i=1;i<n-1;i++) idx.push(0,i+1,i,(sections.length-1)*n,(sections.length-1)*n+i,(sections.length-1)*n+i+1);
 const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setIndex(idx);g.computeVertexNormals();return mesh(group,g,mat);
}
function patch(g,m,points) {
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();return mesh(g,geo,m);
}
function car() {
 const group=new T.Group(), coat=paint(),
 dark=material(0x131b20,.76), rubber=material(0x161a1d,1), glass=material(0x202f38,.29,.25),
 metal=material(0xbfc9cb,.48,.46), head=material(0xf5edcf,.38,.1), amber=material(0xec9130,.46),
 red=material(0x9c262e,.42), tail=material(0x67171d,.43);
 glass.side=T.DoubleSide;
 shell(group,coat,[[-1.82,.68,.34,.77,.33],[-1.76,.77,.32,.86,.28],[-1.6,.81,.34,.88,.28],[-.96,.82,.37,.91,.24],[-.7,.82,.36,.94,.24],[.42,.82,.35,.94,.24],[1.41,.81,.33,.92,.27],[1.64,.78,.32,.91,.29],[1.72,.72,.35,.87,.36]]);
 // Cabin, in profile: steep windshield, a relatively flat roof, and short hatch.
 box(group,1.378,.082,1.62,.037,coat,0,1.453,.43);
 const pillar=(from,to,r=.029)=>{
  const a=v(...from),b=v(...to),span=b.clone().sub(a),m=mesh(group,new T.CylinderGeometry(r,r,span.length(),7),coat);
  m.position.copy(a).addScaledVector(span,.5);m.quaternion.setFromUnitVectors(v(0,1,0),span.normalize());
 };
 patch(group,glass,[[-.690,.925,-.861],[.690,.925,-.861],[.659,1.422,-.357],[-.659,1.422,-.357]]);
 patch(group,glass,[[-.703,.908,1.579],[.703,.908,1.579],[.660,1.423,1.181],[-.660,1.423,1.181]]);
 for(const side of [-1,1]){
  const x=side,row=(off,z,y)=>[x*off,y,z];
  const a=row(.690,-.861,.925),b=row(.659,-.357,1.422),c=row(.660,1.181,1.423),d=row(.703,1.579,.908);
  patch(group,glass,[a,b,row(.681,.175,1.425),row(.760,.175,.925)]);
  patch(group,glass,[row(.760,.209,.925),row(.681,.209,1.425),row(.673,.925,1.422),row(.749,.925,.919)]);
  patch(group,glass,[row(.749,.955,.919),row(.673,.955,1.422),c,d]);
  pillar(a,b,.029);pillar(c,d,.039);pillar(row(.759,.190,.913),row(.682,.190,1.425),.026);
  pillar(row(.749,.937,.914),row(.674,.937,1.422),.024);
  box(group,.02,.064,2.55,.009,dark,x*.824,.581,-.025);
  for(const zz of [.04,.86]) box(group,.029,.045,.17,.013,dark,x*.823,.833,zz);
  box(group,.23,.101,.139,.035,dark,x*.8,1.032,-.61);
  box(group,.23,.145,.041,.02,red,x*.59,.757,1.721);
  box(group,.087,.05,.044,.008,amber,x*.661,.783,1.722);
  box(group,.234,.15,.053,.02,head,x*.54,.747,-1.805);
  box(group,.118,.149,.065,.021,amber,x*.707,.745,-1.764);
 }
 box(group,1.55,.167,.19,.041,dark,0,.431,-1.747);
 box(group,1.54,.168,.19,.04,dark,0,.425,1.641);
 for(const y of [.722,.774]) box(group,.77,.031,.037,.009,dark,0,y,-1.823);
 box(group,.105,.047,.044,.02,material(0x1c5481,.4),0,.775,-1.842);
 box(group,.39,.13,.026,.018,tail,0,.73,1.727);
 const wheels=[];
 for(const x of [-.805,.805]) for(const z of [-1.04,1.1]){
  const steer=new T.Group(),roll=new T.Group();steer.position.set(x,.296,z); steer.add(roll);group.add(steer);
  const tire=mesh(roll,new T.CylinderGeometry(.298,.298,.146,24),rubber);tire.rotation.z=Math.PI/2;
  const hub=mesh(roll,new T.CylinderGeometry(.186,.186,.15,24),metal);hub.rotation.z=Math.PI/2;
  const center=mesh(roll,new T.CylinderGeometry(.053,.053,.157,14),dark);center.rotation.z=Math.PI/2;
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3, lug=mesh(roll,new T.CylinderGeometry(.023,.023,.154,8),dark,0,.13*Math.sin(a),.13*Math.cos(a));lug.rotation.z=Math.PI/2;
  }
  wheels.push({steer,roll,front:z<0});
 }
 return {group,coat,wheels};
}
const courses=[
 [-62,111],[-118,73],[-137,15],[-114,-57],[-52,-81],[17,-63],[59,-121],[121,-87],[132,-24],[95,17],[102,81],[65,121],[1,134]
];
const ROAD=6.6, STEP=440;
// Eight ordered checkpoints count a completed forward lap, not a start-line bounce.
const START_GATE=Math.round(STEP*.035);
const LAP_GATES=Object.freeze(Array.from({length:8},(_,k)=>(START_GATE+Math.round((k+1)*STEP/8))%STEP));
export function advanceLapGate(next,previous,current,forward,onRoad) {
 const step=(current-previous+STEP)%STEP, distance=(LAP_GATES[next]-previous+STEP)%STEP;
 if(forward&&onRoad&&step>0&&step<=9&&distance>0&&distance<=step){
  return next===LAP_GATES.length-1?{next:0,complete:true}:{next:next+1,complete:false};
 }
 return {next,complete:false};
}
const curve=()=>new T.CatmullRomCurve3(courses.map(([x,z])=>v(x,0,z)),true,'centripetal');
function ribbon(scene,pts,width,y,mat) {
 const n=pts.length, p=[],id=[];
 for(let i=0;i<n;i++){
  const q=pts[i], a=pts[(i+n-1)%n], b=pts[(i+1)%n], dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1;
  p.push(q.x-dz*width/len,y,q.z+dx*width/len,q.x+dz*width/len,y,q.z-dx*width/len);
  const k=2*i,j=2*((i+1)%n);id.push(k,k+1,j,k+1,j+1,j);
 }
 const g=new T.BufferGeometry();g.setIndex(id);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();mat.side=T.DoubleSide;mesh(scene,g,mat);
}
function rng(seed=22){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function details(scene,path){
 const mat=material(0x405457,1);
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'), key=rng();
 const data=c.createImageData(128,128);
 for(let i=0;i<data.data.length;i+=4) {
   const n=140+Math.floor(key()*60);data.data[i]=n;data.data[i+1]=n;data.data[i+2]=n;data.data[i+3]=255;
 } c.putImageData(data,0,0); // world-space sampling gives continuous asphalt around bends
 mat.onBeforeCompile=s=>{
  s.uniforms.roadTex={value:noise};
  s.vertexShader='varying vec2 rawXZ;\n'+s.vertexShader;
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrawXZ = position.xz;');
  s.fragmentShader='uniform sampler2D roadTex;\nvarying vec2 rawXZ;\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0,texture2D(roadTex,rawXZ*.8).r,.52);');
 };
 const noise=new T.CanvasTexture(cv);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.SRGBColorSpace;noise.anisotropy=2;
 const roadPts=path.getSpacedPoints(STEP).slice(0,-1);
 const sunDisk=mesh(scene,new T.SphereGeometry(8,20,14),new T.MeshBasicMaterial({color:0xf5c88d,fog:false,toneMapped:false}),-181,52,-311);
 const mist=mesh(scene,new T.SphereGeometry(10.3,16,10),new T.MeshBasicMaterial({color:0xffddaa,fog:false,transparent:true,opacity:.18,depthWrite:false}),-181,52,-311);
 mist.renderOrder=-1;
 ribbon(scene,roadPts,ROAD+.6,.011,material(0xb5a07a));
 ribbon(scene,roadPts,ROAD,.022,mat);
 // Two road edges and a broken center line, instanced to keep draw calls low.
 const shift=(k,p,n)=>p.clone().addScaledVector(v(n.z,0,-n.x),k);
 for(const d of [-ROAD+.25, ROAD-.25]){
  const p=roadPts.map((u,i)=>shift(d,u,path.getTangentAt(i/STEP)));ribbon(scene,p,.064,.031,material(0xeee3bf));
 }
 const points=120, marks=new T.InstancedMesh(new T.BoxGeometry(.105,.015,2.25),material(0xf3c371),points);
 const ghost=new T.Object3D();
 for(let i=0;i<points;i++){
  const p=path.getPointAt(i/points),t=path.getTangentAt(i/points);
  ghost.position.set(p.x,.04,p.z);ghost.rotation.y=Math.atan2(t.x,t.z);ghost.updateMatrix();marks.setMatrixAt(i,ghost.matrix);
 }
 scene.add(marks);
 // Start line with clean black/cream checker, no texture to request.
 const start=new T.Group(),trackStart=path.getPointAt(.035),ta=path.getTangentAt(.035);
 start.position.copy(trackStart);start.rotation.y=Math.atan2(ta.x,ta.z);scene.add(start);
 const white=material(0xe9ddc3),dark=material(0x25373c),sq=.65;
 for(let row=0;row<2;row++) for(let i=0;i<19;i++)mesh(start,new T.BoxGeometry(sq,.02,sq),(i+row)%2?dark:white,(i-9)*sq,.05,row*sq);
 const dirt=new T.Mesh(new T.PlaneGeometry(920,920),material(0xb99b66));dirt.rotation.x=-Math.PI/2;scene.add(dirt);
 const water=mesh(scene,new T.PlaneGeometry(620,270),material(0x42a6a6,.58,.08),0,.004,-243);
 water.rotation.x=-Math.PI/2;
 const rand=rng(97), hillMat=material(0x81907c);
 for(let i=0;i<11;i++){
  const hill=mesh(scene,new T.IcosahedronGeometry(1,1),hillMat,-255+i*51,-12,-300-rand()*40);
  hill.scale.set(40+rand()*36,32+rand()*44,28+rand()*38);
 }
 const near=(p)=>roadPts.reduce((d,q)=>Math.min(d,p.distanceToSquared(q)),Infinity);
 const obstacles=[]; 
 const palmNum=88,trunk=new T.InstancedMesh(new T.CylinderGeometry(.14,.27,1,6),material(0x776348),palmNum),
  leaf=new T.InstancedMesh(new T.ConeGeometry(1,1,5),material(0x526b43),palmNum*5);
 const rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material(0x948365),palmNum);
 for(let i=0;i<palmNum;i++){
  let p,side;for(let j=0;j<30;j++){
   const k=rand(),q=path.getPointAt(k),a=path.getTangentAt(k);side=rand()<.5?-1:1;p=shift(side*(10+rand()*37),q,a);
   if(near(p)>108&&p.z>-126)break;
  }
  if(near(p)<=108||p.z < -126){p.set(500,0,500);}
  const h=3.7+rand()*4;ghost.position.set(p.x,h/2,p.z);ghost.rotation.set(0,0,side*.06);ghost.scale.set(1,h,1);ghost.updateMatrix();trunk.setMatrixAt(i,ghost.matrix);
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5+rand()*.35;ghost.position.set(p.x+Math.cos(a)*.65,h+.04,p.z+Math.sin(a)*.65);ghost.rotation.set(0,0,0);ghost.quaternion.setFromUnitVectors(v(0,1,0),v(Math.cos(a),-.165,Math.sin(a)).normalize());ghost.scale.set(.5,2.3,.5);ghost.updateMatrix();leaf.setMatrixAt(i*5+j,ghost.matrix);}
  ghost.position.set(p.x+1.3,.25,p.z+.8);ghost.rotation.set(.22,0,.22);ghost.scale.set(.9,.58,1.15);ghost.updateMatrix();rock.setMatrixAt(i,ghost.matrix);
  obstacles.push(p.clone());
 }
 scene.add(trunk,leaf,rock);
 const count=35, lampMat=material(0x626b64), lampShade=material(0x263d41), lampGlass=new T.MeshBasicMaterial({color:0xf6daa5}),
  pole=new T.InstancedMesh(new T.CylinderGeometry(.073,.105,1,7),lampMat,count),
  arm=new T.InstancedMesh(new T.BoxGeometry(.11,.12,1),lampMat,count),
  shade=new T.InstancedMesh(new T.BoxGeometry(.39,.13,.75),lampShade,count),
  lit=new T.InstancedMesh(new T.BoxGeometry(.26,.027,.52),lampGlass,count);
 for(let i=0;i<count;i++){
  const t=(.022+i/count)%1,p=path.getPointAt(t),a=path.getTangentAt(t),side=(i%2)?1:-1,base=shift(side*8.7,p,a),light=shift(side*6.55,p,a),h=5.65,a2=Math.atan2(light.x-base.x,light.z-base.z);
  ghost.rotation.set(0,0,0);ghost.position.set(base.x,h*.5,base.z);ghost.scale.set(1,h,1);ghost.updateMatrix();pole.setMatrixAt(i,ghost.matrix);
  ghost.rotation.y=a2;ghost.scale.set(1,1,2.24);ghost.position.set((base.x+light.x)/2,h,(base.z+light.z)/2);ghost.updateMatrix();arm.setMatrixAt(i,ghost.matrix);
  ghost.scale.set(1,1,1);ghost.position.set(light.x,h,light.z);ghost.updateMatrix();shade.setMatrixAt(i,ghost.matrix);
  ghost.position.y-=.083;ghost.updateMatrix();lit.setMatrixAt(i,ghost.matrix);
  obstacles.push(base);
 }
 scene.add(pole,arm,shade,lit);
 const towers=17,architecture=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material(0xffffff),towers),beacon=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material(0x817f74),towers),palette=[0xb0a99a,0x7e9a96,0xc0a78a,0x829095,0xaeb1aa];
 for(let i=0;i<towers;i++){
  const x=-234+i*24,z=197+rand()*59,h=7+Math.pow(rand(),1.9)*37,w=9+rand()*10,d=10+rand()*12;
  ghost.rotation.set(0,0,0);ghost.position.set(x,h*.5,z);ghost.scale.set(w,h,d);ghost.updateMatrix();architecture.setMatrixAt(i,ghost.matrix);architecture.setColorAt(i,new T.Color(palette[i%palette.length]));
  ghost.position.y=h+.435;ghost.scale.set(w*.68,.87,d*.69);ghost.updateMatrix();beacon.setMatrixAt(i,ghost.matrix);
 }
 scene.add(architecture,beacon);
 return {roadPts,obstacles,noise,asphalt:mat};
}
const stageCss=`
.fs-stage{position:relative;isolation:isolate;overflow:hidden;border-radius:18px;background:#12242c;color:#faf9ef;min-width:0;font-family:system-ui,sans-serif}
.fs-stage canvas{display:block;width:100%;height:100%;touch-action:none;outline:none}
.fs-stage .fs-viewport{height:min(70vh,640px);height:min(70svh,640px);min-height:315px;position:relative}
.fs-stage .fs-hud{position:absolute;inset:0;pointer-events:none}
.fs-stage button,.fs-stage label.fs-pick{pointer-events:auto;font:inherit;color:#fff9e8;background:#13242eea;border:1px solid #ffffff56;border-radius:9px;min-width:44px;min-height:44px;padding:.55rem .7rem;cursor:pointer}
.fs-stage button:is(:hover,:focus-visible),.fs-stage label.fs-pick:focus-within{outline:2px solid #ffd19c;outline-offset:3px}
.fs-stage button:active,.fs-stage button.fs-held{background:#eeb375;color:#17242b}
.fs-stage :is(.fs-top,.fs-keys,.fs-footer){display:flex;align-items:center;gap:.55rem}
.fs-stage .fs-top{position:absolute;inset:12px 12px auto;align-items:flex-start;justify-content:space-between}
.fs-stage .fs-top>div:first-child{background:#13242eea;border-radius:8px;padding:.52rem .65rem}
.fs-stage .fs-speed{font-variant-numeric:tabular-nums;font-size:clamp(1.5rem,5vw,2.2rem);line-height:1;display:inline-block;margin-right:4px}
.fs-stage .fs-caption{display:block;font-size:.73rem;letter-spacing:.06em;margin-top:.28rem}
.fs-stage .fs-tools{display:flex;gap:.4rem;align-items:center}
.fs-stage .fs-keys{position:absolute;inset:auto 12px 12px;justify-content:space-between;touch-action:none}
.fs-stage .fs-keys>span{display:flex;gap:.45rem}
.fs-stage .fs-keys button{min-width:48px;min-height:52px;font-weight:750;touch-action:none;user-select:none;-webkit-user-select:none}
.fs-stage .fs-footer{flex-wrap:wrap;padding:.62rem .72rem;background:#15282e;font-size:.86rem}
.fs-stage .fs-footer span{flex:1;min-width:145px;color:#deeced}
.fs-stage .fs-footer input[type=color]{padding:0;width:40px;height:40px;border:0;vertical-align:middle;background:none}
.fs-stage .fs-footer label.fs-pick{display:inline-flex;align-items:center;position:relative;min-height:40px}
.fs-stage .fs-footer input[type=file]{position:absolute;inset:0;max-width:100%;opacity:0;cursor:pointer}
@media(max-width:680px){.fs-stage .fs-top{inset:8px 8px auto}.fs-stage .fs-keys{inset:auto 9px 9px}.fs-stage .fs-viewport{height:min(60svh,530px);min-height:335px}}
@media(max-height:510px) and (orientation:landscape){.fs-stage .fs-viewport{height:68svh;min-height:220px}.fs-stage .fs-keys button{min-height:42px}}

.fs-stage .fs-hud{z-index:1}
.fs-stage svg{width:1.18rem;height:1.18rem;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}
.fs-stage .fs-viewport{overflow:hidden}
.fs-stage.fs-hero{background:transparent;border-radius:0}
.fs-stage.fs-hero .fs-viewport{height:clamp(250px,41vw,480px);min-height:0}
.fs-stage .fs-hero-tools{position:absolute;bottom:.65rem;right:.65rem}
.fs-stage .fs-hero-tools button{background:#12242aae;border-color:#bad7d65c}
.fs-stage .fs-eyebrow{font-size:.87rem;font-weight:650;letter-spacing:.05em}
.fs-stage .fs-top{gap:.4rem}
.fs-stage .fs-top > .fs-meter{min-width:min(49%,195px);background:#0b171cea;border:1px solid #c4dfde36;border-radius:14px;padding:.62rem .73rem;box-shadow:0 .5rem 1.65rem #0b171c30}
.fs-stage .fs-speed{font-size:clamp(2rem,7vw,3rem);letter-spacing:-.06em;font-weight:820}
.fs-stage .fs-unit{font-size:.75rem;color:#c2d6d6;margin-left:.25rem}
.fs-stage .fs-gear{float:right;background:#344f56;padding:.22rem .4rem;border-radius:5px;color:#ecf2ec;line-height:1}
.fs-stage .fs-tach{height:3px;border-radius:99px;background:#d6ece82d;overflow:hidden;margin-top:.36rem}
.fs-stage .fs-tach i{display:block;width:100%;height:100%;transform:scaleX(0);transform-origin:left;background:linear-gradient(90deg,#82e5d6,#fdac78)}
.fs-stage .fs-clock{display:flex;flex-wrap:wrap;gap:.2rem .53rem;font-size:.625rem;font-variant-numeric:tabular-nums;color:#c2d6d6;margin-top:.26rem}.fs-stage .fs-clock b{color:#fff9e8;font-weight:690}.fs-stage .fs-caption{font-size:.66rem;letter-spacing:.095em;line-height:1.2;color:#dbdfd1}
.fs-stage .fs-tools button{display:flex;align-items:center;justify-content:center;gap:.35rem;background:#0b171ce7;border-radius:12px;border:1px solid #c4dfde55;white-space:nowrap}
.fs-stage .fs-tools button span{font-size:.75rem}
.fs-stage .fs-options{position:absolute;right:12px;top:65px;max-width:calc(100% - 24px);width:235px;padding:.9rem;display:grid;gap:.65rem;background:#0c1b21fa;border:1px solid #9edcda5c;border-radius:14px;pointer-events:auto;box-shadow:0 1rem 2rem #07151965}
.fs-stage .fs-options input{accent-color:#74dbc7}
.fs-stage .fs-choice{display:grid;grid-template-columns:1fr 1fr;gap:.35rem}
.fs-stage .fs-choice [aria-pressed=true]{background:#79dece;color:#14252b;font-weight:800}
.fs-stage .fs-cam-copy{font-size:.79rem;color:#b6c8c6}
.fs-stage .fs-options{z-index:3;max-height:calc(100% - 75px);overflow-y:auto;overscroll-behavior:contain}
.fs-stage[data-settings-open] .fs-keys{visibility:hidden}
.fs-stage .fs-options strong{color:#d4f0e8}
.fs-stage .fs-pedals [data-key=gas].fs-held{background:#f5b994;color:#122427;border-color:#ffe1c8}
.fs-stage .fs-options select{display:block;margin-top:.27rem;width:100%;min-height:38px;font:inherit;color:#edf1e8;background:#1d3035;border:1px solid #a1c8c67a;border-radius:8px;padding:.4rem .5rem}
.fs-stage .fs-view{position:absolute;left:50%;top:9px;transform:translateX(-50%);background:#10201fd9;color:#edf1e8;padding:.25rem .45rem;border-radius:5px;font-size:.6rem;font-weight:680;letter-spacing:.075em;white-space:nowrap}
@media(max-width:720px){.fs-stage .fs-view{top:4.65rem}}
.fs-stage .fs-keys{bottom:14px}
.fs-stage .fs-keys .fs-wheel{display:grid;place-items:center;background:radial-gradient(circle,#112329e8 30%,#112329af);border:1px solid #b9d8d666;border-radius:50%;width:clamp(85px,22vw,105px);height:clamp(85px,22vw,105px);padding:.34rem;box-shadow:0 .45rem 1.3rem #07151990;position:relative}
.fs-stage .fs-wheel svg{height:100%;width:100%;transform:rotate(var(--fs-rotation,0deg));stroke:none;pointer-events:none}
.fs-stage .fs-wheel svg circle,.fs-stage .fs-wheel svg path{stroke-linecap:round}
.fs-stage .fs-wheel span{position:absolute;bottom:-.18rem;font-size:.62rem;color:#e6f0e8;font-weight:750;letter-spacing:.06em;background:#0e1b1e;padding:.14rem .39rem;border-radius:8px;pointer-events:none}
.fs-stage .fs-arrows,.fs-stage .fs-pedals{display:flex;gap:.4rem}
.fs-stage .fs-arrows button{font-size:1.42rem}
.fs-stage .fs-pedals button{min-height:60px;font-size:.8rem;border-radius:12px;border-color:#c2dfd76b;box-shadow:0 .3rem 1rem #07151972}
.fs-stage .fs-pedals [data-key=gas]{background:#b6e4d7ed;color:#0f2727;border-color:#ededdf}
.fs-stage .fs-pedals .fs-held{background:#fdac78;color:#122427}
.fs-stage [hidden]{display:none!important}
@media(max-width:630px){
 .fs-stage .fs-tools{gap:.25rem}
 .fs-stage .fs-tools button{padding:.25rem;min-width:42px;min-height:42px}
 .fs-stage .fs-tools button span{display:none}
 .fs-stage .fs-keys .fs-wheel{margin-left:.2rem}
 .fs-stage .fs-hero-tools button{min-width:39px;min-height:39px}
}
@media(max-height:510px) and (orientation:landscape){.fs-stage .fs-keys .fs-wheel{height:74px;width:74px}.fs-stage .fs-pedals button{min-height:45px}}
`;
const preferredModel=()=>import('./festiva-model.mjs').then(mod=>typeof mod.buildFestiva==='function'?mod.buildFestiva:null).catch(()=>null);
function releaseScene(scene) {
 const used=new Set(); for(const o of scene.children.slice()) o.traverse(obj=>{
  for(const part of [obj.geometry,...(Array.isArray(obj.material)?obj.material:[obj.material])]){
   if(!part||used.has(part))continue;used.add(part);for(const value of Object.values(part)) if(value?.isTexture&&!used.has(value)){used.add(value);value.dispose()} part.dispose?.();
  }
 });
}
export async function mountStage(root,mode,options={}){

 const hero=mode==='hero', garage=mode==='garage'||hero, controller=new AbortController(), signal=controller.signal;
 const host=document.createElement('section');host.className='fs-stage'+(hero?' fs-hero':'')+(garage?'':' fs-drive');
 host.innerHTML=`<style>${stageCss}</style><div class="fs-viewport"><div class="fs-hud">${hero?`<div class="fs-hero-tools"><button data-action="reset" type="button" aria-label="Centrar vista 3D" title="Centrar vista 3D"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 11a10 10 0 1 1-3.1-7.2M22 3v8h-8"/></svg></button></div>`:garage?`<div class="fs-top"><div><span class="fs-eyebrow">Garaje digital</span><span class="fs-caption">MODELO ILUSTRATIVO</span></div><button data-action="reset" type="button">Centrar</button></div>`:`<div class="fs-top"><div class="fs-meter"><div><strong class="fs-speed">0</strong><span class="fs-unit">km/h</span><b class="fs-gear" title="Marcha">D</b></div><div class="fs-tach"><i></i></div><span class="fs-caption">PASEO POR LA COSTA · VUELTA 1</span><div class="fs-clock"><b data-timer aria-label="Tiempo de vuelta">00:00.00</b><span>Mejor <b data-best>—</b></span></div></div><div class="fs-tools"><button data-action="camera" type="button" aria-label="Cambiar cámara" title="Cambiar cámara"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.5"/></svg><span>Cámara</span></button><button data-action="reset" type="button" aria-label="Volver a la salida" title="Volver a la salida"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V3m0 1h12l-2 4 2 4H5"/></svg><span>Salida</span></button><button data-action="settings" type="button" aria-expanded="false" aria-label="Ajustes de conducción" title="Ajustes de conducción"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h16"/><path d="M9 3v4m6 3v4m-6 3v4"/></svg><span>Ajustes</span></button></div></div><div class="fs-view" hidden>ASIENTO DEL CONDUCTOR</div><div class="fs-options" hidden><strong>Ajustes de pista</strong><div class="fs-choice" role="group" aria-label="Dirección táctil"><button type="button" data-control="wheel" aria-pressed="true">Volante</button><button type="button" data-control="buttons" aria-pressed="false">Flechas</button></div><label><input type="checkbox" data-sound> Sonido del motor</label><label class="fs-cam-copy">Perspectiva<select data-view aria-label="Perspectiva de conducción"></select></label><label class="fs-cam-copy">Condición de pista<select data-weather aria-label="Condición de pista"><option value="dry">Seca</option><option value="wet">Mojada · menos agarre</option></select></label><button type="button" data-action="close-settings">Volver a conducir</button></div><div class="fs-keys"><div class="fs-steering"><button class="fs-wheel" type="button" data-wheel aria-label="Volante táctil: arrastra hacia la izquierda o derecha"><svg viewBox="0 0 76 76" aria-hidden="true"><defs><linearGradient id="fs-wheel-col"><stop offset="0%" stop-color="#617b83"/><stop offset="46%" stop-color="#d1e1e3"/><stop offset="100%" stop-color="#374b52"/></linearGradient></defs><circle cx="38" cy="38" r="32" fill="none" stroke="url(#fs-wheel-col)" stroke-width="6.5"/><path d="M8 35h18m24 0h18m-30 14v22" stroke-width="6.5" stroke="#8aadb2" fill="none" stroke-linecap="round"/><circle cx="38" cy="38" r="13" fill="#203039" stroke="#a1babc" stroke-width="2"/><path d="M38 5v7" stroke="#f0a775" stroke-width="4" stroke-linecap="round"/></svg><span>Gira</span></button><span class="fs-arrows" hidden><button data-key="left" type="button" aria-label="Izquierda">←</button><button data-key="right" type="button" aria-label="Derecha">→</button></span></div><span class="fs-pedals"><button data-key="brake" type="button">Freno</button><button data-key="gas" type="button">Acelera</button></span></div>`}</div></div>${hero?'':`<div class="fs-footer">${garage?`<span role="status">Arrastra para girar en cualquier dirección. Pellizca o usa la rueda para acercar.</span><label>Pintura <input type="color" value="#109cad"></label><label class="fs-pick">Abrir modelo GLB<input type="file" accept=".glb,model/gltf-binary" aria-label="Abrir un modelo GLB local"></label>`:`<span>Arrastra el volante o cambia a flechas en Ajustes. En computadora: flechas o WASD. C cambia la cámara y R vuelve a la salida. Mantén el freno brevemente después de parar para retroceder. La pista mojada reduce el agarre y tiene su propio récord.</span>`}</div>`}`;
 const [modelFactory,interiorFactory]=await Promise.all([preferredModel(),garage?null:import('./festiva-interior.mjs').then(m=>m.buildFestivaInterior).catch(()=>null)]);
 root.append(host);
 let renderer;try{ renderer=new T.WebGLRenderer({antialias:garage||devicePixelRatio<=1,powerPreference:'low-power',alpha:hero}); }
 catch {host.remove();throw new Error('Este navegador no pudo abrir WebGL. Prueba con Safari o Chrome con aceleración gráfica.');}
 const viewport=$(host,'.fs-viewport');viewport.prepend(renderer.domElement);
 renderer.domElement.setAttribute('aria-label',garage?'Vista del automóvil en tres dimensiones':'Circuito de conducción en tres dimensiones');
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,garage?1.65:1.4));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 const camera=new T.PerspectiveCamera(garage?40:60,1,.05,620), scene=new T.Scene();
 scene.background=hero?null:new T.Color(garage?0x24373d:0x9ed6d8);
 if(!garage)scene.fog=new T.FogExp2(0xb8ddd1,.006);
 scene.add(new T.HemisphereLight(garage?0xe4fbff:0xc4eeff,garage?0x5b6073:0xe9b98d,2.75));
 const sun=new T.DirectionalLight(garage?0xe1faff:0xffe1b0,garage?3:2.2);sun.position.set(-12,18,-13);scene.add(sun);
 let auto,isNewModel=false;try{auto=modelFactory?.();isNewModel=Boolean(auto);}catch{}if(!auto)auto=car();scene.add(auto.group);
 if(isNewModel&&garage&&!hero) $(host,'.fs-caption').textContent='RECONSTRUCCIÓN 3D';
 let cockpit=null;
 if(typeof interiorFactory==='function'){
  try{const c=interiorFactory();if(c?.group?.isObject3D){cockpit=c;cockpit.group.visible=false;scene.add(cockpit.group);}}catch{}
 }
 let frame=0, closed=false, dirty=true, controls, loaded, texture, last=0, stopAudio, visibleObserver;
 const resize=new ResizeObserver(()=>{const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);controls?.handleResize();dirty=true;});
 resize.observe(viewport);
 const initial=hero?v(-2.72,1.58,-4.15):v(-4.7,2.5,-5.2), camCenter=v(0,.68,0);
 const on=(x,event,fn)=>x?.addEventListener(event,fn,{signal});
 // Work in camera mode: free pitch, yaw, and roll, including beneath the car.
 if(garage){
  camera.position.copy(initial);controls=new TrackballControls(camera,renderer.domElement);controls.target.copy(camCenter);controls.dynamicDampingFactor=.14;controls.rotateSpeed=2.15;controls.minDistance=.8;controls.maxDistance=19;
  controls.addEventListener('change',()=>dirty=true);
  const rim=new T.DirectionalLight(0x83dcec,1.75);rim.position.set(6,3,7);scene.add(rim);
  if(hero){
   const decal=document.createElement('canvas');decal.width=decal.height=96;
   const g=decal.getContext('2d'), gradient=g.createRadialGradient(48,48,4,48,48,47);
   gradient.addColorStop(0,'rgba(7,20,22,.50)');gradient.addColorStop(.58,'rgba(7,20,22,.22)');gradient.addColorStop(1,'rgba(7,20,22,0)');
   g.fillStyle=gradient;g.fillRect(0,0,96,96);
   const shadow=mesh(scene,new T.PlaneGeometry(2.66,4.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(decal),transparent:true,depthWrite:false,color:0xf8ffff}),0,-.025,0);
   shadow.rotation.x=-Math.PI/2;
  }
  if(!hero){const ring=mesh(scene,new T.RingGeometry(2.58,2.594,96),new T.MeshBasicMaterial({color:0x90b3ba,transparent:true,opacity:.55,side:T.DoubleSide}),0,-.073,0);ring.rotation.x=-Math.PI/2;}
  on($(host,'[data-action=reset]'),'click',()=>{controls.reset();camera.position.copy(initial);controls.target.copy(camCenter);controls.update();dirty=true});
  on($(host,'input[type=color]'),'input',e=>{auto.coat.color.set(e.target.value);dirty=true});
  const note=$(host,'[role=status]');
  let loadId=0;
  on($(host,'input[type=file]'),'change',async e=>{
   const file=e.target.files?.[0], id=++loadId;
   if(!file)return;if(!/\.glb$/i.test(file.name)||file.size>15*1024*1024){note.textContent='Escoge un archivo GLB de hasta 15 MB.';return}
   note.textContent='Abriendo el modelo en este dispositivo…';
   try {
    const manager=new T.LoadingManager();
    manager.setURLModifier(url=>{if(/^(data|blob):/i.test(url))return url;throw new Error('Recurso externo rechazado');});
    const pack=await new GLTFLoader(manager).parseAsync(await file.arrayBuffer(),'');
    if(closed||id!==loadId){releaseScene(new T.Group().add(pack.scene));return}
    const m=pack.scene, bounds=new T.Box3().setFromObject(m);
    const size=bounds.getSize(v(0,0,0)),extent=Math.max(size.x,size.y,size.z);
    if(!isFinite(extent)||extent<=0)throw new Error('Modelo sin geometría visible');
    if(loaded){releaseScene(new T.Group().add(loaded));}
    const fit=3.65/extent;m.scale.multiplyScalar(fit);const full=new T.Box3().setFromObject(m), middle=full.getCenter(v(0,0,0));
    m.position.sub(v(middle.x,full.min.y,middle.z));scene.add(m);loaded=m;auto.group.visible=false;dirty=true;
    $(host,'.fs-caption').textContent='ARCHIVO LOCAL';
    note.textContent='Archivo abierto solo en este dispositivo. La pintura del prototipo no modifica este archivo.';
   }catch{if(!closed&&id===loadId)note.textContent='No pude abrirlo. Usa un GLB completo con texturas incorporadas.';}
  });
  let viewVisible=true;
  visibleObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>{viewVisible=entries[0]?.isIntersecting??true;dirty=true;}):null;
  visibleObserver?.observe(viewport);
  const loop=()=>{if(closed)return;frame=requestAnimationFrame(loop);if(document.hidden||!viewVisible)return;controls.update();if(dirty){renderer.render(scene,camera);dirty=false;}};
  if(hero&&!(matchMedia('(prefers-reduced-motion: reduce)').matches)){
   const start=performance.now(), initialYaw=auto.group.rotation.y;let touched=false;
   on(renderer.domElement,'pointerdown',()=>{touched=true;});
   on(renderer.domElement,'wheel',()=>{touched=true;});
   function welcome(now){
    if(closed||touched)return;
    const f=clamp((now-start)/sendTime,0,1);
    auto.group.rotation.y=initialYaw+.165*(1-Math.pow(1-f,3));dirty=true;if(f<1)requestAnimationFrame(welcome);
   }
   const sendTime=1150;requestAnimationFrame(welcome);
  }
  frame=requestAnimationFrame(loop);
 } else {
  const route=curve(), world=details(scene,route);texture=world.noise;
  const keys=new Set(), held=new Map(), buttons=[...host.querySelectorAll('[data-key]')], speed=$(host,'.fs-speed'), info=$(host,'.fs-caption');

  const weatherSelect=$(host,'[data-weather]');
  const wheel=$(host,'[data-wheel]'), arrowZone=$(host,'.fs-arrows'), opts=$(host,'.fs-options'), optsButton=$(host,'[data-action=settings]'), optsClose=$(host,'[data-action=close-settings]'), gauge=$(host,'.fs-tach i'), gear=$(host,'.fs-gear'), cameraSelect=$(host,'[data-view]'), viewTag=$(host,'.fs-view'), soundCheck=$(host,'[data-sound]');
  let wheelInput=0, wheelPointer=null, wheelOrigin=0, audio=null, muted=true;
  const settleWheel=()=>{wheelInput=0;wheelPointer=null};
  function showOpts(show){
   opts.hidden=!show;host.toggleAttribute('data-settings-open',show);optsButton.setAttribute('aria-expanded',String(show));
   if(show){clear();opts.querySelector('[aria-pressed=true]')?.focus();}
   else optsButton.focus();
  }
  function setDriveControl(kind) {
   const buttonMode=kind==='buttons';wheel.hidden=buttonMode;arrowZone.hidden=!buttonMode;settleWheel();
   host.querySelectorAll('[data-control]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.control===(buttonMode?'buttons':'wheel'))));
   try{localStorage.setItem('festiva-steering',buttonMode?'buttons':'wheel');}catch{}
  }
  try{setDriveControl(localStorage.getItem('festiva-steering'));}catch{setDriveControl('wheel');}
  const readWheel=e=>{
   const x=(e.clientX-wheelOrigin)/Math.max(wheel.clientWidth*.51,34), band=.055;
   wheelInput=Math.abs(x)<band?0:-Math.sign(x)*Math.min(1,(Math.abs(x)-band)/(1-band));
  };
  on(wheel,'pointerdown',e=>{
   if(wheelPointer!==null)return;
   if(e.pointerType==='mouse'&&e.button!==0)return;
   e.preventDefault();wheelPointer=e.pointerId;wheelOrigin=e.clientX;wheel.classList.add('fs-held');try{wheel.setPointerCapture(e.pointerId);}catch{}
  });
  on(wheel,'pointermove',e=>{if(e.pointerId===wheelPointer){e.preventDefault();readWheel(e);}});
  const releaseWheel=e=>{if(!e||e.pointerId===wheelPointer){settleWheel();wheel.classList.remove('fs-held');}};
  for(const n of ['pointerup','pointercancel','lostpointercapture']) on(wheel,n,releaseWheel);
  on(window,'pointerup',releaseWheel);
  on(optsButton,'click',()=>showOpts(opts.hidden));
  on(optsClose,'click',()=>showOpts(false));
  host.querySelectorAll('[data-control]').forEach(b=>on(b,'click',()=>setDriveControl(b.dataset.control)));
  on(window,'keydown',e=>{if(e.key==='Escape'&&!opts.hidden){e.preventDefault();showOpts(false);}});
  function stopMotor(){if(audio&&audio.ctx.state!=='closed'){audio.ctx.close().catch(()=>{});audio=null;}}
  stopAudio=stopMotor;
  on(soundCheck,'change',async ()=>{
   muted=!soundCheck.checked;
   if(muted){stopMotor();return;}
   try {
    const MotorContext=window.AudioContext||window.webkitAudioContext;
    if(!MotorContext)throw new Error();
    const ctx=new MotorContext(), level=ctx.createGain(), low=ctx.createBiquadFilter(), pulse=ctx.createOscillator(), hum=ctx.createOscillator(), lowGain=ctx.createGain();
    low.type='lowpass';low.frequency.value=155;low.Q.value=.35;
    pulse.type='triangle';hum.type='sine';hum.frequency.value=30;
    lowGain.gain.value=.42;level.gain.value=0;
    pulse.connect(low);hum.connect(lowGain);lowGain.connect(low);low.connect(level);level.connect(ctx.destination);pulse.start();hum.start();
    const mine={ctx,level,low,pulse,hum};audio=mine;await ctx.resume();
    if(closed&&audio===mine)stopMotor();
   } catch {stopMotor();muted=true;soundCheck.checked=false;soundCheck.disabled=true;soundCheck.title='Sonido no disponible en este navegador.';}
  });
  on(document,'visibilitychange',()=>{
   if(!audio)return;
   audio.level.gain.setTargetAtTime(0,audio.ctx.currentTime,.04);
  });
  const map=new Map([['ArrowUp','gas'],['w','gas'],['W','gas'],['ArrowDown','brake'],['s','brake'],['S','brake'],['ArrowLeft','left'],['a','left'],['A','left'],['ArrowRight','right'],['d','right'],['D','right']]);
  const isDown=k=>keys.has(k)||[...held.values()].includes(k);
  const vehicle=newHandling();let bank=0,simClock=0,wet=false;
  const near=(p)=>{let near=Infinity,i=0;for(let j=0;j<world.roadPts.length;j++){const d=p.distanceToSquared(world.roadPts[j]);if(d<near){near=d;i=j}}return [Math.sqrt(near),i];};
  let yaw=0, kph=0, steering=0, lap=1, nextGate=0, lapStart=0, bestLap=Infinity, prevRadio=0, display=0, camMode=0, snapCamera=true;
  const chronometer=$(host,'[data-timer]'), bestText=$(host,'[data-best]');
  const formatLap=ms=>{
   const n=Math.max(0,Math.floor(ms/10)), clock=k=>String(k).padStart(2,'0');
   return clock(Math.floor(n/6000))+':'+clock(Math.floor(n/100)%60)+'.'+clock(n%100);
  };
  const lapKey=()=>`festiva-best-lap-2-${wet?'wet':'dry'}`;
  const loadBest=()=>{
   bestLap=Infinity;
   try{const saved=Number(localStorage.getItem(lapKey()));if(saved>0&&saved<3_600_000)bestLap=saved;}catch{}
   bestText.textContent=Number.isFinite(bestLap)?formatLap(bestLap):'—';
  };
  const updateLapInfo=()=>{info.textContent=`${wet?'PISTA MOJADA':'PASEO POR LA COSTA'} · VUELTA ${lap}`;};
  function updateWeather(value){
   wet=value==='wet';weatherSelect.value=wet?'wet':'dry';
   world.asphalt.roughness=wet?.43:1;
   world.asphalt.color.setHex(wet?0x283e48:0x405457);
   scene.background.setHex(wet?0x8aa4ad:0x9ed6d8);
   scene.fog.color.setHex(wet?0x8aa4ad:0xb8ddd1);scene.fog.density=wet?.010:.006;
   sun.color.setHex(wet?0xc5dce8:0xffe1b0);sun.intensity=wet?1.47:2.2;
   loadBest();reset();
  }
  const views=['Cámara de seguimiento','Cámara elevada','Cámara de capó'];
  if(cockpit)views.push('Interior · conductor');
  const cameraControl=$(host,'[data-action=camera]');
  for(const [index,label] of views.entries()) cameraSelect.add(new Option(label,index));
  const setCamera=index=>{
   camMode=(Number(index)+views.length)%views.length;
   cameraSelect.value=String(camMode); cameraControl.title=views[camMode];
   viewTag.hidden=camMode!==3; host.dataset.camera=['follow','high','hood','interior'][camMode]; snapCamera=true;
  };
  setCamera(options.camera==='interior'&&cockpit?3:0);
  const pos=auto.group.position, old=v(0,0,0), aim=v(0,0,0), target=v(0,0,0), chase=v(0,0,0);
  function reset(){
   pos.copy(route.getPointAt(.038));const t=route.getTangentAt(.038);yaw=Math.atan2(-t.x,-t.z);kph=0;steering=0;lap=1;nextGate=0;lapStart=0;chronometer.textContent=formatLap(0);
   Object.assign(vehicle,newHandling(yaw));bank=simClock=last=0;
   prevRadio=near(pos)[1];snapCamera=true;camera.position.copy(pos).add(v(Math.sin(yaw)*6,3.1,Math.cos(yaw)*6));speed.textContent='0';gear.textContent='D';gauge.style.transform='scaleX(0)';updateLapInfo();
  }
  updateWeather('dry');
  on(weatherSelect,'change',()=>updateWeather(weatherSelect.value));
  on($(host,'[data-action=reset]'),'click',reset);
  on(cameraControl,'click',()=>setCamera(camMode+1));
  on(cameraSelect,'change',()=>setCamera(cameraSelect.value));
  on(window,'keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!opts.hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;const k=e.key.toLowerCase();if(k==='c')setCamera(camMode+1);if(k==='r')reset();});
  on(window,'keydown',e=>{if(!opts.hidden||!map.has(e.key)||e.altKey||e.metaKey||e.ctrlKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;e.preventDefault();keys.add(map.get(e.key));});
  on(window,'keyup',e=>{keys.delete(map.get(e.key));});
  const clear=()=>{keys.clear();held.clear();releaseWheel();buttons.forEach(b=>b.classList.remove('fs-held'))};
  on(window,'blur',clear);on(document,'visibilitychange',clear);
  for(const b of buttons){
   const k=b.dataset.key,down=e=>{e.preventDefault();held.set(e.pointerId,k);b.classList.add('fs-held');try{b.setPointerCapture(e.pointerId)}catch{}};
   const up=e=>{held.delete(e.pointerId);if(![...held.values()].includes(k))b.classList.remove('fs-held')};
   on(b,'pointerdown',down);on(b,'pointerup',up);on(b,'pointercancel',up);on(b,'lostpointercapture',up);
   on(b,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();keys.add(k);b.classList.add('fs-held');}});on(b,'keyup',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();keys.delete(k);b.classList.remove('fs-held');}});on(b,'blur',()=>{keys.delete(k);b.classList.remove('fs-held')});
  }
  function releasePedal(e){const k=held.get(e.pointerId);held.delete(e.pointerId);if(k&&!isDown(k))buttons.find(b=>b.dataset.key===k)?.classList.remove('fs-held');}
  for(const ev of ['pointerup','pointercancel'])on(window,ev,releasePedal);
  const rubberSmoke=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x24313b,transparent:true,opacity:.2,depthWrite:false}));
  rubberSmoke.rotation.x=-Math.PI/2;rubberSmoke.scale.set(.8,1.48,1);rubberSmoke.position.y=.065;scene.add(rubberSmoke);
  function loop(t){
   if(closed)return;frame=requestAnimationFrame(loop);
   if(document.hidden){last=0;return;}
   const dt=last?Math.min((t-last)*.001,.035):1/60;last=t;
   let [dist,section]=near(pos),offroad=dist>ROAD;
   const active=opts.hidden, gas=active&&isDown('gas'), brake=active&&isDown('brake');
   const input=active?clamp(wheelInput+Number(isDown('left'))-Number(isDown('right')),-1,1):0;
   if(active)bank=Math.min(bank+dt,FRAME_STEP*5);
   else bank=0;
   let rolled=0,updated=false;
   while(bank+1e-9>=FRAME_STEP){
    bank-=FRAME_STEP;simClock+=FRAME_STEP*1000;
    const motion=stepHandling(vehicle,{gas,brake,steer:input,wet,offroad});
    old.copy(pos);pos.x+=motion.dx;pos.z+=motion.dz;
    if(Math.abs(pos.x)>190||pos.z<-131||pos.z>170||world.obstacles.some(p=>p.distanceToSquared(pos)<.82)){
     pos.copy(old);vehicle.speed*=.48;vehicle.slip*=.30;
    }else rolled+=Math.hypot(motion.dx,motion.dz)*Math.sign(vehicle.speed);
    updated=true;
   }
   yaw=vehicle.yaw;kph=vehicle.speed*3.6;steering=vehicle.steer;
   wheel.style.setProperty('--fs-rotation',(-steering*116).toFixed(0)+'deg');
   auto.group.rotation.set(Math.sin(simClock*.009)*(offroad?Math.min(Math.abs(kph)*.0005,.032):.001),yaw,-steering*Math.min(Math.abs(kph)*.00065,.07),'YXZ');
   auto.wheels.forEach(w=>{w.roll.rotation.x-=rolled/.295;if(w.front)w.steer.rotation.y=steering*.43;});
   rubberSmoke.position.x=pos.x;rubberSmoke.position.z=pos.z;rubberSmoke.rotation.z=-yaw;
   if(updated){
    [dist,section]=near(pos);offroad=dist>ROAD;
    if(!lapStart&&kph>=1)lapStart=simClock;
    const checkpoint=advanceLapGate(nextGate,prevRadio,section,kph>0,!offroad);
    nextGate=checkpoint.next;prevRadio=section;
    if(checkpoint.complete&&lapStart){
     const elapsed=simClock-lapStart;
     if(elapsed<bestLap){bestLap=elapsed;bestText.textContent=formatLap(elapsed);try{localStorage.setItem(lapKey(),String(Math.round(elapsed)));}catch{}}
     lapStart=simClock;lap++;updateLapInfo();
    }
   }
   const inCabin=camMode===3&&cockpit;
   auto.group.visible=!inCabin;
   if(cockpit)cockpit.group.visible=Boolean(inCabin);
   let fov;
   if(inCabin){
    cockpit.group.position.copy(pos);cockpit.group.quaternion.copy(auto.group.quaternion);
    cockpit.update?.({speed:kph,steering,gear:kph<-.5?'R':'D'});
    // Camera and instruments share the chassis transform, so the dashboard stays pinned.
    const seat=cockpit.eye || {x:-.42,y:1.225,z:.28};
    camera.position.set(seat.x,seat.y,seat.z).applyQuaternion(cockpit.group.quaternion).add(pos);
    target.set(seat.x+.025+vehicle.yawRate*.27,seat.y-.55,seat.z-9).applyQuaternion(cockpit.group.quaternion).add(pos);
    camera.up.set(0,1,0).applyQuaternion(cockpit.group.quaternion);
    camera.lookAt(target);camera.near=.026;
    fov=(camera.aspect<.9?77:67)+Math.max(0,kph)*.026;
   }else{
    const d=camMode===0?7.05+kph*.017:camMode===1?11:-.78, h=camMode===0?3.25:camMode===1?5.8:1.26;
    const desired=chase.set(pos.x+Math.sin(yaw)*d,h,pos.z+Math.cos(yaw)*d);
    target.set(pos.x-Math.sin(yaw)*3.5,camMode===2?1.06:.93,pos.z-Math.cos(yaw)*3.5);
    camera.up.set(0,1,0);camera.near=.05;
    if(snapCamera){camera.position.copy(desired);aim.copy(target);}
    else{camera.position.lerp(desired,1-Math.pow(.00022,dt));aim.lerp(target,1-Math.pow(.00018,dt));}
    camera.lookAt(aim);
    fov=(camMode===2?69:59)+clamp(kph,0,DRY_LIMIT_KPH)*.095;
   }
   camera.fov=snapCamera?fov:lerp(camera.fov,fov,.09);snapCamera=false;camera.updateProjectionMatrix();
   if(t-display>95){
    speed.textContent=String(Math.round(Math.abs(kph)));chronometer.textContent=formatLap(lapStart?simClock-lapStart:0);gauge.style.transform='scaleX('+Math.min(1,Math.abs(kph)/DRY_LIMIT_KPH)+')';gear.textContent=kph<-.5?'R':'D';display=t;
    if(audio&&!muted){const a=audio,at=a.ctx.currentTime,rpm=44+Math.abs(kph)*.54+(gas?4:0);a.pulse.frequency.setTargetAtTime(rpm,at,.08);a.hum.frequency.setTargetAtTime(rpm*.5,at,.08);a.low.frequency.setTargetAtTime(130+Math.abs(kph)*2.7,at,.1);a.level.gain.setTargetAtTime(!active?0:gas?.10:.034,at,.11);}
   }
   renderer.render(scene,camera);
  }
  frame=requestAnimationFrame(loop);
 }
 return ()=>{
  if(closed)return;closed=true;stopAudio?.();controller.abort();cancelAnimationFrame(frame);resize.disconnect();visibleObserver?.disconnect();controls?.dispose();releaseScene(scene);texture?.dispose();renderer.dispose();renderer.forceContextLoss();host.remove();
 };
}


