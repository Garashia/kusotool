'use strict';
const assert=require('node:assert/strict');
const E=require('./scenario.js');
assert.equal(E.stages.length,4);
for(const s of E.stages){assert.equal(s.choices.length,10);assert.equal(new Set(s.choices.map(c=>c.key)).size,10)}
const ids=new Set(),texts=new Set(),tones={};
for(let i=0;i<10000;i++){
 const id=String(i).padStart(4,'0'),digits=id.split('').map(Number);
 let state=E.empty();
 for(const n of digits){const chosen=E.pick(state,n);assert.ok(chosen);assert.equal(chosen.choices.length,state.choices.length+1);state=chosen;assert.ok(state.metrics.every(v=>v>=0&&v<=100))}
 const end=E.ending(state);assert.equal(end.id,id);assert.deepEqual(E.ending(E.replay(digits)),end);assert.equal(E.pick(state,0),null);ids.add(end.id);texts.add(end.paragraphs.join('\n'));tones[end.tone]=(tones[end.tone]||0)+1;
}
assert.equal(ids.size,10000);assert.equal(texts.size,10000);
for(const tone of E.toneNames)assert.ok(tones[tone]>0);
assert.equal(E.pick(E.empty(),'not-a-command'),null);
assert.ok(E.ls('/evidence',0).includes('self.txt'));
assert.ok(E.file('self.txt',0).includes('昨日の自分'));
console.log('PASS: 10,000 reachable IDs and unique ending texts',tones);
