'use strict';
// Run with node --test bookmark.test.js. No browser dependencies.
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const engine=require('./scenario.js');
const game=new Script(readFileSync(require.resolve('./game.js'),'utf8'),{filename:'game.js'});
const key='kusotool.v2';

function storage(raw=null){
 return {
  raw,
  getItem(k){assert.equal(k,key);return this.raw},
  setItem(k,v){assert.equal(k,key);this.raw=String(v)},
  read(){return JSON.parse(this.raw)}
 };
}

// Start a fresh game for each reload. Only the serialized storage survives.
function boot(localStorage){
 const nodes=new Map();
 function element(){
  return {
   value:'',children:[],style:{},classList:{toggle(){}},firstElementChild:{},lastElementChild:{},
   append(child){this.children.push(child)},
   replaceChildren(){this.children=[]},
   setAttribute(){},addEventListener(type,fn){this[type]=fn}
  };
 }
 function get(id){
  if(!nodes.has(id))nodes.set(id,element());
  return nodes.get(id);
 }
 game.runInNewContext({
  window:{KusoEngine:engine},localStorage,setInterval(){},
  document:{getElementById:get,createElement:element}
 });
 return {
  run(...commands){
   for(const command of commands){
    get('command').value=command;
    get('command-form').submit({preventDefault(){}});
   }
   return get('log').children.map(node=>node.textContent).join('\n');
  },
  route:()=>get('route-code').textContent,
  collected:()=>get('collected').textContent
 };
}

test('special names survive listing, JSON and reload',()=>{
 const db=storage(),g=boot(db);
 g.run('bookmark start','choose 0','choose 9','choose 2');
 for(const name of ['__proto__','constructor','toString','hasOwnProperty','valueOf','toJSON','a-B_9']){
  g.run('bookmark '+name);
  assert.ok(Object.hasOwn(db.read().slots,name));
  assert.deepEqual(db.read().slots[name],[0,9,2]);
  const fresh=boot(db);
  assert.ok(fresh.run('slots').includes(name+' : 092·'));
  fresh.run('restore '+name);
  assert.equal(fresh.route(),'092·');
  fresh.run('load start');
  assert.equal(fresh.route(),'····');
 }
});

test('name boundaries and closed routes',()=>{
 const db=storage(),g=boot(db),max='A'.repeat(20);
 g.run('save x','bookmark '+max,'bookmark '+max+'A','bookmark','bookmark a.b','bookmark 名前',
       'choose 1','choose 2','choose 3','choose 4','save x','bookmark closed');
 assert.deepEqual(db.read().slots,{x:[],[max]:[]});
});

test('30 slots block new names including inherited names, allow overwrite',()=>{
 const db=storage(),g=boot(db);
 for(let i=0;i<30;i++)g.run('save s'+i);
 assert.equal(Object.keys(db.read().slots).length,30);
 const before=db.raw;
 const fresh=boot(db);
 for(const name of ['extra','constructor','__proto__','toString']){
  assert.match(fresh.run('clear','save '+name),/30個まで/);
  assert.equal(db.raw,before);
 }
 fresh.run('choose 7','save s0');
 assert.equal(Object.keys(db.read().slots).length,30);
 const next=boot(db);
 next.run('restore s0');
 assert.equal(next.route(),'7···');
});

test('reject broken entries without losing valid slots or collection metadata',()=>{
 const collection={'0123':{at:12345,visits:7},'9999':{at:23456,visits:2}};
 const slots={bad:null,str:'12',neg:[-1],big:[10],float:[1.5],num:['2'],obj:{},
  closed:[0,1,2,3],long:[1,2,3,4,5],'invalid!':[1],good:[0,1,2]};
 const db=storage(JSON.stringify({collection,slots})),g=boot(db);
 assert.match(g.run('slots'),/good : 012·/);
 g.run('restore good','restore bad','load closed','restore long','save copy');
 assert.equal(g.route(),'012·');
 assert.deepEqual(db.read(),{collection,slots:{good:[0,1,2],copy:[0,1,2]}});
 const fresh=boot(db);
 assert.equal(fresh.collected(),'2 / 10,000');
 fresh.run('load copy','choose 3');
 assert.deepEqual(db.read().collection,{...collection,'0123':{at:12345,visits:8}});
 assert.deepEqual(db.read().slots.copy,[0,1,2]);
});

test('wrong slot containers do not affect collected endings',()=>{
 const collection={'0000':{at:1,visits:1}};
 for(const slots of [null,[],[[1]],'bad',123]){
  const db=storage(JSON.stringify({collection,slots}));
  boot(db).run('slots','save __proto__');
  assert.deepEqual(db.read(),{collection,slots:{['__proto__']:[]}});
 }
});

test('only the first 30 valid stored slots are loaded',()=>{
 const slots={broken:null};
 for(let i=0;i<31;i++)slots['s'+i]=[1];
 const db=storage(JSON.stringify({slots})),g=boot(db);
 g.run('load s30');
 assert.equal(g.route(),'····');
 g.run('load s29','save s0');
 assert.equal(g.route(),'1···');
 assert.equal(Object.keys(db.read().slots).length,30);
});

test('unreadable storage remains intact and session restores still work',()=>{
 for(const raw of ['{','null','[]','42','']){
  const db=storage(raw),g=boot(db);
  assert.match(g.run('choose 8','save a'),/このセッション/);
  g.run('reboot','restore a','choose 0','choose 1','choose 2');
  assert.equal(g.route(),'8012');
  assert.equal(db.raw,raw);
 }
});

test('read or write exceptions do not destroy saved data',()=>{
 for(const method of ['getItem','setItem']){
  const db=storage('{"collection":{"1234":{"at":1,"visits":2}}}'),before=db.raw;
  db[method]=()=>{throw Error('storage unavailable')};
  const g=boot(db);
  assert.match(g.run('choose 3','save __proto__'),/このセッション/);
  g.run('reboot','load __proto__');
  assert.equal(g.route(),'3···');
  assert.equal(db.raw,before);
 }
});
