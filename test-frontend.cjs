const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/docs/index.html','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
assert.equal((html.match(/docs\.google\.com\/forms/g)||[]).length,1);
assert.ok(!html.includes('recordForm'));
assert.ok(Buffer.byteLength(html)<34000);
function testPhone(coarse){
 const ctx=new Proxy({createLinearGradient(){return {addColorStop(){}}}},{get:(o,k)=>o[k]??(()=>{})});
 const el=id=>({id,hidden:false,value:id==='orbit'?'145':id==='modelPaint'?'#12b7cb':'',listeners:{},href:id==='registerFallback'?'https://docs.google.com/forms/d/e/form/viewform':'',getAttribute(k){return this[k]??null},getContext:()=>ctx,addEventListener(k,fn){this.listeners[k]=fn},click(){this.listeners.click?.({})},setPointerCapture(){throw Error('capture unavailable')}});
 const nodes=new Map(ids.map(id=>[id,el(id)])), get=id=>nodes.get(id);
 const local=new Map(),win={},doc={},raf=new Map();let clock=0,seq=0;
 const env={URL,document:{hidden:false,getElementById:get,addEventListener:(k,v)=>doc[k]=v},window:{addEventListener:(k,v)=>win[k]=v},location:{hash:''},performance:{now:()=>clock},matchMedia:q=>({matches:coarse&&q.includes('pointer')}),requestAnimationFrame:f=>{raf.set(++seq,f);return seq;},cancelAnimationFrame:i=>raf.delete(i),localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)}};
 const v=vm.createContext(env);vm.runInContext(html.split('<script>')[1].split('</script>')[0],v);
 const read=x=>vm.runInContext(x,v);
 const step=(ms=42)=>{clock+=ms;const batch=[...raf.values()];raf.clear();batch.forEach(f=>f(clock));};
 function route(x){env.location.hash='#'+x;win.hashchange();}
 assert.equal(get('game').hidden,true);

 route('garaje');assert.equal(get('garage').hidden,false);
 get('model').listeners.pointerdown({pointerId:1,clientX:12});get('model').listeners.pointermove({pointerId:1,clientX:77});assert.notEqual(Number(get('orbit').value),145);
 get('modelPaint').value='#842a37';get('modelPaint').listeners.input({});assert.equal(read('paint'),'#842a37');
 route('simulador');assert.equal(get('game').hidden,false);
 get('play').click();assert.equal(get('play').textContent,'Pausa');
 for(let n=0;n<26;n++)step();
 assert.ok(read('speed')>55);assert.ok(read('distance')>0);
 get('left').click();assert.equal(read('lane'),-1);
 get('left').click();assert.equal(read('lane'),-1);
 get('right').click();assert.equal(read('lane'),0);
 get('play').click();assert.equal(read('running'),false);
 const at=read('distance');step(500);assert.equal(read('distance'),at);
 get('play').click();assert.equal(read('running'),true);
 env.document.hidden=true;doc.visibilitychange();assert.equal(read('running'),false);assert.equal(raf.size,0);
 env.document.hidden=false;get('play').click();
 for(let i=0;i<1500&&read('running');i++)step();
 assert.equal(read('finished'),true);assert.equal(read('distance'),1000);assert.ok(Number(local.get('mi-festiva-simple-best'))>0);
 get('resetDriving').click();assert.equal(read('distance'),0);assert.equal(raf.size,0);
 route('inicio');assert.equal(get('home').hidden,false);assert.equal(get('game').hidden,true);

}
testPhone(true);testPhone(false);
console.log('OK: compact landing, touch click controls with failed pointer capture, 3D color, full lap, pause, hidden-tab stop and reset.');
