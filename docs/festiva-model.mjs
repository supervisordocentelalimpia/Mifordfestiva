import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original web mesh. Dimensions are visually fitted to the photographed five-door body;
// unknown rear/undercarriage details are illustrative. No photo textures or plate data.
const V=(x,y,z)=>new T.Vector3(x,y,z), mix=T.MathUtils.lerp, clamp=T.MathUtils.clamp;
const mat=(color,roughness=.68,metalness=0,extras={})=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...extras});
const TAU=Math.PI*2;
function add(part,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);part.add(o);return o;
}
function box(part,m,w,h,d,r,x,y,z){
  return add(part,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.47,h*.47,d*.47)),m,x,y,z);
}
function grid(part,material,w,h,xyz,flip=false){
  const positions=[],uv=[],idx=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    positions.push(...xyz(i/w,j/h));uv.push(i/w,j/h);
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;
    if(flip)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();return add(part,g,material);
}
function tube(part,m,points,r=.008,linear=false){
  const points3=points.map(p=>V(...p));
  const spline=linear?new T.LineCurve3(points3[0],points3[1]):new T.CatmullRomCurve3(points3);
  return add(part,new T.TubeGeometry(spline,linear?1:Math.max(8,points3.length*4),r,5),m);
}
function gather(part){
  // Merge all static pieces by material, keeping four wheel steering/roll nodes separate.
  const groups=new Map();
  part.updateMatrixWorld(true);
  for(const child of [...part.children]){
    if(!child.isMesh)continue;
    const list=groups.get(child.material)||[], g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
    g.applyMatrix4(child.matrix);list.push(g);groups.set(child.material,list);part.remove(child);child.geometry.dispose();
  }
  for(const [m,geoms] of groups){
    const merged=mergeGeometries(geoms,false);
    geoms.forEach(g=>g.dispose());if(merged)add(part,merged,m);
  }
}
const front=-1.82,rear=1.71;
const yz=[
  // z, shoulder height, full half-width, rocker height
  [-1.82,.799,.692,.347],[-1.73,.818,.768,.312],[-1.54,.832,.798,.287],[-1.18,.862,.821,.271],
  [-.78,.897,.820,.261],[-.42,.900,.811,.255],[.10,.895,.807,.253],[.47,.904,.808,.253],
  [.81,.920,.814,.260],[1.16,.931,.815,.266],[1.48,.906,.794,.282],[1.63,.888,.762,.309],[1.71,.861,.700,.353]
];
function profile(z,k){
  for(let j=1;j<yz.length;j++)if(z<=yz[j][0]){
    const a=yz[j-1],b=yz[j];return mix(a[k],b[k],clamp((z-a[0])/(b[0]-a[0]),0,1));
  }
  return yz[yz.length-1][k];
}
function arch(z){
  const d=Math.min(Math.abs(z+1.048),Math.abs(z-1.106)),base=profile(z,3),R=.329;
  if(d>=R)return base;
  const b=Math.sqrt(Math.max(0,R*R-d*d));
  return Math.max(base,.316+b);
}
const sideX=(z,y)=>{
  const top=profile(z,1),half=profile(z,2),q=clamp((top-y)/.65,0,1);
  const d=Math.min(Math.abs(z+1.048),Math.abs(z-1.106));
  return half-.012*(1-q)**5-.075*q*q+.013*Math.exp(-((d-.34)**2)/.003)*Math.exp(-((y-.49)**2)/.021);
};
function wheel(part,side,z,mats){
  const {tire,groove,gun,hub,alloy,badge}=mats;
  const steer=new T.Group(),roll=new T.Group();
  steer.position.set(side*.772,.295,z);steer.add(roll);part.add(steer);
  const lathe=(material,points,n=32)=>{
    const o=add(roll,new T.LatheGeometry(points.map(([r,x])=>new T.Vector2(r,x)),n),material);
    o.rotation.z=-side*Math.PI/2;return o;
  };
  lathe(tire,[[.163,-.084],[.205,-.088],[.257,-.084],[.283,-.068],[.295,-.042],[.299,-.024],[.299,.029],[.295,.048],[.284,.071],[.265,.084],[.225,.091],[.184,.087],[.165,.076]]);
  for(const x of [-.032,.001,.033]){
    const o=add(roll,new T.TorusGeometry(.298,.0025,4,32),groove,side*x,0,0);o.rotation.y=Math.PI/2;
  }
  lathe(gun,[[.025,-.047],[.154,-.045],[.173,-.016],[.177,.035],[.170,.048],[.03,.051]]);
  lathe(hub,[[.001,.075],[.045,.083],[.078,.081],[.124,.073],[.148,.072],[.155,.076],[.169,.084],[.173,.081],[.177,.071],[.17,.064],[.14,.065]]);
  // Five slightly swept recessed teardrops, matching the silver hubcap.
  const hole=new T.Shape();
  hole.moveTo(-.013,.071);hole.quadraticCurveTo(-.028,.135,-.010,.151);
  hole.quadraticCurveTo(.022,.146,.035,.117);hole.quadraticCurveTo(.038,.09,-.013,.071);
  const geo=new T.ShapeGeometry(hole,8);
  for(let k=0;k<5;k++){
    const cut=add(roll,geo.clone(),gun,side*.087,0,0);
    cut.rotation.set(0,side*Math.PI/2,k*TAU/5,'YXZ');
  }
  geo.dispose();
  lathe(alloy,[[.001,.088],[.026,.089],[.036,.087],[.04,.077]],24);
  lathe(badge,[[.001,.090],[.019,.090],[.019,.088]],20);
  gather(roll);
  return {steer,roll,front:z<0};
}
export function buildFestiva(){
  const group=new T.Group(),shell=new T.Group();group.add(shell);
  const coat=new T.MeshPhysicalMaterial({color:0x0baabd,roughness:.36,metalness:.13,clearcoat:.69,clearcoatRoughness:.29,side:T.DoubleSide});
  const dark=mat(0x101719,.66), seam=mat(0x103c40,.95), bumper=mat(0x272b2c,.82), trim=mat(0x3d4444,.61),
    black=mat(0x101518,.92), under=mat(0x202422,.96);
  const glass=new T.MeshPhysicalMaterial({color:0x34434b,roughness:.32,metalness:.11,clearcoat:.70,clearcoatRoughness:.18,side:T.DoubleSide});
  const glassSheen=mat(0x8ba7b2,.48,.05,{transparent:true,opacity:.11,depthWrite:false});
  const head=mat(0xdbddd2,.27,.15,{emissive:0x65625a,emissiveIntensity:.19}), optic=mat(0xa2abac,.36,.24),
    amber=mat(0xd07b16,.35,.1,{emissive:0x783b08,emissiveIntensity:.19}), red=mat(0x8b2430,.38,.1), reverse=mat(0xb9b6a3,.43,.09), badge=mat(0x1f4d72,.37,.16),
    alloy=mat(0xdbdad0,.56,.26), hub=mat(0xb5b9b7,.53,.32), gun=mat(0x2b3133,.9,.04);
  const tire=mat(0x161719,.94), groove=mat(0x272729,1);
  // Continuous hood/shoulders, following the long low wedge rather than stacking boxes.
  grid(shell,coat,18,44,(u,v)=>{
    const z=mix(front,rear,v),s=u*2-1,w=profile(z,2)-.011,
      dip=.028*Math.pow(Math.abs(s),4),hood=.02*Math.sin(Math.PI*v);
    return [s*w,profile(z,1)+hood*(1-s*s)-dip,z];
  },true);
  for(const side of [-1,1]){
    grid(shell,coat,48,10,(u,v)=>{
      const z=mix(front,rear,u), crown=profile(z,1)-.028, y=mix(arch(z),crown,v);
      return [side*sideX(z,y),y,z];
    },side<0);
    grid(shell,under,48,2,(u,v)=>{
      const z=mix(front,rear,u);return [side*mix(.61,sideX(z,arch(z)),v),mix(.275,arch(z),v)-.005,z];
    },side>0);
    for(const center of [-1.048,1.106]){
      const pts=Array.from({length:19},(_,i)=>{
        const a=Math.PI*i/18,z=center+.333*Math.cos(a),y=.317+.333*Math.sin(a);
        return [side*(sideX(z,y)+.003),y,z];
      });
      tube(shell,seam,pts,.006);
    }
    const sp=(z,y,lift=.005)=>[side*(sideX(z,y)+lift),y,z];
    const strips=[[-.67,.065],[.081,.778],[.803,1.405]];
    for(const [a,b] of strips){
      grid(shell,trim,10,2,(u,v)=>{
        const z=mix(a,b,u);return sp(z,.459+v*.052+.013*z,.011);
      },side<0);
    }
    for(const [topZ,botZ] of [[-.69,-.58],[.07,.081],[.827,.754]]){
      const endY=topZ>.75?.50:.271;
      tube(shell,seam,[sp(topZ,profile(topZ,1)-.036),sp(mix(topZ,botZ,.47),.75),sp(botZ,.53),sp(botZ,endY)],.0032);
    }
    for(const z of [-.095,.668]){
      box(shell,dark,.028,.045,.125,.014,side*(sideX(z,.818)+.018),.818,z);
      box(shell,trim,.014,.011,.085,.005,side*(sideX(z,.824)+.033),.824,z+.004);
    }
    const mirror=box(shell,black,.181,.111,.171,.045,side*.842,.955,-.638);mirror.rotation.y=side*.18;
    box(shell,optic,.127,.074,.018,.007,side*.860,.956,-.551).rotation.y=side*.18;
    if(side>0){
      const q=[[1.395,.725],[1.536,.725],[1.542,.832],[1.400,.834],[1.395,.725]].map(([z,y])=>sp(z,y,.007));
      tube(shell,seam,q,.0034);
    }
  }
  box(shell,under,1.19,.093,3.18,.034,0,.266,-.05);
  box(shell,gun,.17,.084,1.37,.033,-.16,.208,.58);
  box(shell,alloy,.21,.101,.318,.034,.18,.216,1.283);
  // Roof and glazing. Edges meet exactly at the four corner pillars.
  const upperZ=v=>mix(-.275,1.204,v), lowerZ=v=>mix(-.736,1.580,v);
  const roofW=v=>.627+.015*Math.sin(Math.PI*v)-.028*v;
  const roofEdge=v=>1.432+.018*Math.sin(Math.PI*v)-.026*v;
  const sillW=v=>.764+.010*Math.sin(Math.PI*v)-.026*v;
  const sillY=v=>.891+.027*v;
  const edge=(side,t,v,bias=0)=>[side*(mix(sillW(v),roofW(v),t)+bias),mix(sillY(v),roofEdge(v),t),mix(lowerZ(v),upperZ(v),t)];
  grid(shell,coat,18,24,(u,v)=>{
    const s=u*2-1;return [s*roofW(v),roofEdge(v)+.031*(1-s*s),upperZ(v)];
  },true);
  // Painted lip closes the space between the curved roof crown and each glass header.
  for(const at of [0,1]){
    grid(shell,coat,16,3,(u,t)=>{
      const x=(u*2-1),z=upperZ(at),w=roofW(at),rise=1-x*x;
      return [x*w,roofEdge(at)+mix(.008,.031,t)*rise,z+(at===0?-1:1)*mix(.025*rise,.0,t)];
    },at===1);
  }
  for(const side of [-1,1]){
    grid(shell,dark,22,15,(u,v)=>edge(side,v,u,.004),side<0);
    for(const [a,b,t0,t1] of [[.023,.34,.056,.925],[.371,.755,.056,.925],[.785,.967,.071,.917]]){
      grid(shell,glass,9,5,(u,v)=>edge(side,mix(t0,t1,v),mix(a,b,u),.009+.007*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)),side<0);
      grid(shell,glassSheen,5,3,(u,v)=>edge(side,.60+.25*v+.056*Math.sin(Math.PI*u),mix(a+.005,b-.005,u),.019),side<0);
    }
    tube(shell,coat,[edge(side,0,0,.008),edge(side,.24,0,.008),edge(side,.73,0,.008),edge(side,1,0,.004)],.026);
    tube(shell,coat,[edge(side,0,1,.009),edge(side,.50,1,.010),edge(side,1,1,.006)],.033);
    tube(shell,coat,[edge(side,1,0,.009),edge(side,1,.25,.009),edge(side,1,.67,.009),edge(side,1,1,.005)],.021);
    tube(shell,coat,[edge(side,.025,0,.003),edge(side,.025,.5,.003),edge(side,.025,1,.003)],.013);
  }
  function glassEnd(wind,inner,x,t){
    const v=wind?0:1, s=x*2-1,
      l=s*(inner?mix(.730,.604,t):mix(sillW(v),roofW(v),t));
    return [l,mix(sillY(v),roofEdge(v),t)+(1-s*s)*.008,mix(lowerZ(v),upperZ(v),t)+(wind?-1:1)*((1-s*s)*.032+(inner?.006:0))];
  }
  for(const isFront of [true,false]){
    grid(shell,dark,18,8,(u,v)=>glassEnd(isFront,false,u,v),!isFront);
    grid(shell,glass,18,9,(u,v)=>glassEnd(isFront,true,u,mix(.055,.947,v)),!isFront);
    grid(shell,glassSheen,18,7,(u,v)=>{const p=glassEnd(isFront,true,u,.63+.24*v+.06*Math.sin(Math.PI*u));p[2]+=isFront?-.008:.008;return p},!isFront);
  }
  for(const s of [-1,1]){
    tube(shell,black,[[s*.30,.918,-.776],[s*.27,.966,-.739],[s*.17,.975,-.730]],.008);
    tube(shell,black,[[s*.47,.975,-.735],[s*.28,.969,-.744],[s*.066,.96,-.753]],.009);
  }
  tube(shell,black,[[.31,.985,1.541],[.14,.996,1.530],[-.095,.981,1.546]],.009);
  // Actual frontal details: body-colour two slot grille, rectangular lamps, orange corners,
  // deep black wraparound bumper and low rectangular bumper lamps. No plate.
  const nose=(x)=>-1.833+.100*Math.pow(Math.abs(x)/.81,2.3);
  grid(shell,coat,20,6,(u,v)=>{
    const x=(u-.5)*1.55;return [x,mix(.495,.785-.015*Math.abs(x),v),nose(x)+.010];
  });
  for(const side of [-1,1]){
    const x=.518*side,gx=.211*side;
    const lens=(material,w,h,x0,y,z)=>{const o=box(shell,material,w,h,.028,.010,x0,y,z);o.rotation.y=-side*.11;return o};
    lens(black,.321,.175,x,.694,nose(x)-.007);
    lens(head,.250,.136,x-.021*side,.694,nose(x)-.025);
    for(let k=0;k<4;k++)lens(optic,.004,.115,x+side*(k*.036-.072),.695,nose(x)-.040);
    for(let k=0;k<2;k++)lens(optic,.230,.004,x-side*.018,.664+k*.063,nose(x)-.040);
    lens(amber,.132,.147,side*.694,.695,nose(side*.694)-.024);
    for(const y of [.681,.731]){
      box(shell,black,.350,.032,.029,.012,gx,y,nose(gx)-.016);
      box(shell,seam,.333,.004,.020,.002,gx,y+.017,nose(gx)-.015);
    }
  }
  const oval=add(shell,new T.SphereGeometry(1,20,10),alloy,0,.721,-1.863);oval.scale.set(.071,.029,.011);
  const logo=add(shell,new T.SphereGeometry(1,20,10),badge,0,.722,-1.873);logo.scale.set(.055,.020,.009);
  // Wrap front and rear mouldings around the corners (they are not flat floating blocks).
  for(const end of [-1,1]){
    const edgeX=.827;
    const faceZ=(x)=>end*(1.899-.105*Math.pow(Math.abs(x)/edgeX,2.9))-(end>0?.013:0);
    grid(shell,bumper,28,10,(u,v)=>{
      const x=(u*2-1)*edgeX,edge=Math.abs(x)/edgeX;
      return [x,mix(.292,.538,v)+edge*.021,faceZ(x)+end*.015*Math.sin(Math.PI*v)];
    },end<0);
    for(const side of [-1,1]){
      grid(shell,bumper,12,8,(u,v)=>{
        const x=side*(edgeX-.048*u-.040*u*u), y=mix(.311,.559,v)+u*.035;
        return [x,y,mix(faceZ(side*edgeX),end*(end>0?1.472:1.532),u)+end*.008*Math.sin(Math.PI*v)*(1-u)];
      },end===side);
    }
    for(const y of [.349,.403,.509]){
      tube(shell,trim,Array.from({length:17},(_,i)=>{
        const x=(i/8-1)*edgeX;
        return [x,y+Math.abs(x)/edgeX*.021,faceZ(x)+end*.016];
      }),.004);
    }
  }
  for(const side of [-1,1]){
    const x=side*.538, z=-1.899+.105*Math.pow(Math.abs(x)/.827,2.9)-.018;
    box(shell,black,.194,.062,.023,.010,x,.427,z);
    box(shell,amber,.153,.025,.019,.008,x,.427,z-.014);
  }
  const tailZ=x=>1.731-.060*Math.pow(Math.abs(x)/.78,2);
  grid(shell,coat,18,8,(u,v)=>{
    const x=mix(-.744,.744,u);return [x,mix(.469,.865,v),tailZ(x)];
  },true);
  for(const side of [-1,1]){
    const x=side*.559,z=tailZ(x);
    box(shell,black,.363,.165,.043,.018,x,.742,z);
    box(shell,red,.327,.136,.034,.017,x,.750,z+.023);
    box(shell,amber,.133,.038,.043,.009,x+side*.076,.780,z+.027);
    box(shell,reverse,.105,.034,.039,.008,x-side*.102,.723,z+.028);
  }
  box(shell,dark,.214,.032,.033,.012,0,.800,1.746);
  gather(shell);
  const wheels=[];
  for(const s of [-1,1])for(const z of [-1.048,1.106])wheels.push(wheel(group,s,z,{tire,groove,gun,hub,alloy,badge}));
  return {group,coat,wheels};
}

