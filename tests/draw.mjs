// Rules for drawing items from a bank, without a browser.
import * as B from '../site/bank.mjs';import assert from 'assert';
const items=[];for(const t of ['A','B','C'])for(const d of B.LEVELS)for(let k=0;k<7;k++)items.push({id:t+d+k,topic:t,difficulty:d,minutes:1.5,...(k<2?{group:t+d}:{})});
const q={items,topics:['A','B','C']},all=B.fits(q,[]);assert.equal(all.length,63);assert.equal(B.count(q,all),54);
for(let r=0;r<300;r++){const l=B.draw(q,all,9,{});assert.equal(new Set(l).size,9);const g=l.map(i=>items[i].group).filter(Boolean);assert.equal(new Set(g).size,g.length);
 for(const t of 'ABC')assert.equal(l.filter(i=>items[i].topic==t).length,3);for(const d of B.LEVELS)assert.equal(l.filter(i=>items[i].difficulty==d).length,3);
 const lv=l.map(i=>B.LEVELS.indexOf(items[i].difficulty));assert.deepEqual(lv,[...lv].sort())}
// new first until all were met; no item is out of reach
const seen={};let now=1;const met=new Set();for(let r=0;r<13;r++)for(const i of B.draw(q,all,5,seen)){seen[items[i].id]=now++;met.add(i)}assert.equal(met.size,63);
assert.deepEqual(B.sizes(0),[]);assert.deepEqual(B.sizes(3),[3]);assert.deepEqual(B.sizes(7),[5,7]);assert.deepEqual(B.sizes(20),[5,10,20]);assert.deepEqual(B.sizes(60),[5,10,20,40]);assert.equal(B.nearest([5,7],10),7);assert.equal(B.nearest([3],10),3);assert.equal(B.draw(q,all,54,{}).length,54);assert.deepEqual(B.draw(q,[],5,{}),[]);
// challenges: not in the normal set, own list by topic, last in the order; a boss has no twin in the set
const q2={items:[...items,{id:'x1',topic:'A',difficulty:'hard',challenge:true,group:'Ahard'},{id:'x2',topic:'B',difficulty:'hard',challenge:true}],topics:q.topics};
assert.equal(B.fits(q2,[]).length,63);assert.deepEqual(B.challenges(q2,[]),[63,64]);assert.deepEqual(B.challenges(q2,['A','hard']),[64]);const tw=items.findIndex(i=>i.group==='Ahard');assert.deepEqual(B.apart(q2,[63,64],[tw]),[64]);assert.deepEqual(B.apart(q2,[63,64],[5]),[63,64]);
assert.deepEqual(B.draw(q2,[...B.fits(q2,['B','C','hard']),64],15,{}).at(-1),64);console.log('DRAW OK')
