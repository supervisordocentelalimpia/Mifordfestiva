const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/docs/index.html','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
const seen={fills:0}, cv=new Proxy({fill(){seen.fills++;},createLinearGradient(){return {addColorStop(){}}}},{get:(o,k)=>o[k]??(()=>{})});
const el=()=>({hidden:false,dataset:{},children:[],append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},setAttribute(){},removeAttribute(){},getContext:()=>cv,reset(){},addEventListener(){},querySelectorAll:()=>[],classList:{toggle(){}},style:{},elements:{},matches:()=>false,width:900,height:500,value:''});
const elements=new Map(ids.map(id=>[id,el()]));
const get=id=>elements.get(id);
get('orbit').value=35;get('paint').value=get('modelPaint').value='#36c2af';
const local=new Map(), events=new Map(), requests=[];
const s={document:{getElementById:get,querySelector:()=>null,querySelectorAll:()=>[],createElement:el,addEventListener(){},createTextNode:s=>s},navigator:{},location:{hash:'',pathname:'/Mifordfestiva/',search:''},history:{replaceState(){seen.replace=true;}},URL,URLSearchParams,performance:{now:()=>0},requestAnimationFrame:()=>1,cancelAnimationFrame(){},localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v)},fetch:async (url,req)=>{requests.push([url,req]);return {ok:true,headers:new Map([['Content-Type','application/json']]),json:async()=>({ok:true,result:{role:'viewer',records:[{id:'x',title:'Ficticio'}],photos:[]}})}},setTimeout,crypto:require('node:crypto').webcrypto};
s.window={FESTIVA_API:'https://script.google.com/macros/s/fixture/exec',addEventListener:(k,v)=>events.set(k,v)};
const ctx=vm.createContext(s);
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
const run=x=>vm.runInContext(x,ctx);
async function test(){
  run("show('garage')");assert.ok(seen.fills>50);
  get('modelPaint').value='#38c45f';get('modelPaint').oninput();assert.equal(get('paint').value,'#38c45f');
  get('orbit').value=120;get('orbit').oninput();get('resetOrbit').onclick();assert.equal(get('orbit').value,35);
  run("show('game');held('gas',true);tick(45);tick(90);");assert.match(get('speed').textContent,/[1-9]/);
  get('resetDriving').onclick();assert.equal(get('speed').textContent,'0 km/h');
  await run("enter('fake-fixture-token')");
  assert.equal(run('state.role'),'viewer');assert.equal(run('state.records[0].title'),'Ficticio');
  const [url,opt]=requests[0];assert.match(url,/\/exec$/);assert.ok(!url.includes('token'));assert.equal(opt.credentials,'omit');
  assert.deepEqual(JSON.parse(opt.body),{action:'getData',args:['fake-fixture-token']});
  assert.equal(get('logout').hidden,false);get('logout').onclick();assert.equal(run('state.role'),'demo');
  console.log('OK: GitHub UI, 3D controls, shared paint, simulator, mock backend and logout.');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
