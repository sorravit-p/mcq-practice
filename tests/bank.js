// Item bank: choice of topics, difficulty and number; missed items; exam time; game; summary.
const { fs, assert, chromium, U, SITE, O, X, readQuiz, sheets, g, post } = require("./common.js");
const Q=readQuiz('bank-th');
(async()=>{const b=await chromium.launch();const errs=[],bodies=[];
const open=async o=>{const c=await b.newContext({viewport:{width:1000,height:900},reducedMotion:'reduce',...o});await c.route('**/config.mjs',r=>r.fulfill({contentType:'text/javascript',body:`export const RECORD_URL="${X}"`}));await c.route(X,r=>{bodies.push(JSON.parse(r.request().postData()));assert.equal(post(r.request().postData()),'ok');r.fulfill({body:'ok'})});const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));await p.goto(U+'#sample/bank-th');await p.waitForSelector('#found');await p.evaluate(()=>document.fonts.ready);return p};
const wide=async(p,n)=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>0)console.log('OVER',n,w)};
const tick=(p,v)=>p.locator(`.chip:has(input[value="${v}"])`).click();
const sizes=p=>p.$$eval('[name=size]',e=>e.map(x=>+x.value));const dis=(p,s)=>p.isDisabled(s);
const p=await open();await p.screenshot({path:O+'c1.png',fullPage:true});assert.deepEqual(await sizes(p),[5,10,20]);assert.equal(await p.inputValue('[name=size]:checked'),'10');
// nothing chosen
for(const x of Q.topics)await tick(p,x);assert(await dis(p,'#p')&&await dis(p,'#e')&&await dis(p,'#g'));assert((await p.textContent('#found')).includes('อย่างน้อย'));await p.screenshot({path:O+'c2.png'});
await tick(p,'อนุพันธ์');assert(await dis(p,'[value=hard]'),'no hard items in derivatives');assert.deepEqual(await sizes(p),[4]);assert(!await dis(p,'#p'));
await tick(p,'ปริพันธ์');assert.deepEqual(await sizes(p),[5,10]);await tick(p,'easy');assert.deepEqual(await sizes(p),[5,6]);await tick(p,'5');
// remembered after reload; exam has the summed time
await p.reload();await p.waitForSelector('#found');assert.equal(await p.inputValue('[name=size]:checked'),'5');assert(!await p.isChecked('[value=easy]'));
const say=+(await p.textContent('#limit')).match(/\d+/)[0];await p.click('#e');const c=await p.textContent('.clock');assert(+c.split(':')[0]===say||+c.split(':')[0]===say-1,c+' '+say);assert.equal(await p.locator('.nav button').count(),5);
await p.click('.opt >> nth=0');await p.click('#leave');await p.click('#resume');for(let i=0;i<4;i++)await p.click('#next');await p.click('#fin');await p.click('dialog button[value=y]');await p.waitForTimeout(100);
const d=bodies.at(-1),info=id=>Q.items.find(i=>i.id===id);assert.equal(d.of,5);assert.equal(d.answers.length,1);assert(info(d.answers[0][0]).difficulty!=='easy');
const run=await p.evaluate(()=>JSON.parse(localStorage['mcqp:run:sample/bank-th']));assert(run.order.every(i=>['อนุพันธ์','ปริพันธ์'].includes(Q.items[i].topic)&&Q.items[i].difficulty!=='easy'));assert.equal(run.redo,false);await p.screenshot({path:O+'c3.png'});
await p.click('#redo');assert.equal(await p.evaluate(()=>JSON.parse(localStorage['mcqp:run:sample/bank-th']).redo),true);await p.click('#leave');
assert((await p.textContent('#found')).includes('ยังไม่เคยทำ 1 ข้อ'),await p.textContent('#found'));
// practice: the one new item is in the next set
await p.click('#p');const r2=await p.evaluate(()=>JSON.parse(localStorage['mcqp:run:sample/bank-th']));const fresh=Q.items.findIndex((it,i)=>['อนุพันธ์','ปริพันธ์'].includes(it.topic)&&it.difficulty!=='easy'&&!run.order.includes(i));assert(r2.order.includes(fresh));
// game on a phone, dark, with a difficulty; play again draws a new set
const m=await open({viewport:{width:360,height:740},colorScheme:'dark'});await wide(m,'start');await m.screenshot({path:O+'c4.png',fullPage:true});await tick(m,'easy');await tick(m,'moderate');await m.click('#g');assert(!await m.$('#five'));assert((await m.textContent('#all')).includes('3'));await m.click('#all');
let n=0;while(await m.$('.opt')&&n++<9){const i=await m.evaluate(()=>JSON.parse(localStorage['mcqp:game:sample/bank-th']).queue[0]);assert.equal(Q.items[i].difficulty,'hard');await m.click(`.opt[data-k="${Q.items[i].options.findIndex(o=>o.correct)}"]`);await m.click('#next')}
assert.equal(await m.textContent('.big'),'3/3');await m.click('#more');await m.waitForSelector('.opt');await m.click('#quit');await m.waitForSelector('#found');await m.goto(U+'#');await m.waitForSelector('.quiz');assert((await m.textContent('#app')).includes('มี 20 ข้อให้เลือก'));
// missed items: right after the exam and the redo, nothing but a right first answer in a new set clears a miss
const z=await open();const K='sample/bank-th',ls=(k)=>z.evaluate(k=>JSON.parse(localStorage['mcqp:'+k]||'null'),k),key=i=>Q.items[i].options.findIndex(o=>o.correct);assert(!await z.$('#missed'));
await tick(z,'5');await z.click('#p');let s=await ls('run:'+K);const lost=s.order.slice(0,2);
for(let n=0;n<5;n++){const i=s.order[n],k=lost.includes(i)?(key(i)+1)%4:key(i);await z.locator(`.opt:has(input[value="${k}"])`).click();await z.click('#check');if(n===2){await z.click('#leave');assert((await z.textContent('.wrap')).includes('ตอบแล้ว 3 จาก 5 ข้อ'));await z.click('#resume')}if(n<4)await z.click('#next')}
await z.click('#end');if(await z.$('dialog'))await z.click('dialog button[value=y]');assert.equal(await z.textContent('.score strong'),'3/5');
await z.click('#redo');await z.locator(`.opt:has(input[value="${key((await ls('run:'+K)).order[0])}"])`).click();await z.click('#check');await z.click('#leave');
assert((await z.textContent('.chip:has(#missed)')).includes('2 ข้อ'));assert((await z.textContent('.mine summary')).includes('ทำแล้ว 5 จาก 20'));await z.click('.mine summary');await z.screenshot({path:O+'missed.png',fullPage:true});
await z.locator('.chip:has(#missed)').click();assert.deepEqual(await sizes(z),[2]);await z.click('#e');s=await ls('run:'+K);assert.deepEqual([...s.order].sort(),[...lost].sort());
await z.locator(`.opt:has(input[value="${key(s.order[0])}"])`).click();assert.equal((await ls('first:'+K))[Q.items[s.order[0]].id],0,'an exam tells nothing before it is submitted');await z.click('#next');await z.click('#fin');await z.click('dialog button[value=y]');await z.click('#again');
assert((await z.textContent('.chip:has(#missed)')).includes('1 ข้อ'));assert(await z.isChecked('#missed'));await z.click('#p');s=await ls('run:'+K);assert.equal(s.order.length,1);await z.locator(`.opt:has(input[value="${key(s.order[0])}"])`).click();await z.click('#check');await z.click('#leave');
assert(!await z.$('#missed'));assert.deepEqual(await sizes(z),[5,10,20]);await z.context().close();
// summary: two versions of the bank count together, 20 students give a measured difficulty
for(let i=0;i<19;i++)assert.equal(post(JSON.stringify({...d,who:'student'+String(i).padStart(5,'a').replace(/\d/g,x=>'bcdefghijk'[x]),attempt:'attempt'+String(i).padStart(5,'0'),revision:'abcdef0123',seq:1,answers:[['app-inflection-01',1,[i<14?1:2],0]]})),'ok');
g.setup();const T=sheets.Quizzes.rows.filter(r=>r[1]==='sample/bank-th');assert.equal(T.length,1);assert.equal(T[0][2],'all');assert.equal(T[0][3],22);const row=sheets.Questions.rows.find(r=>r[3]==='app-inflection-01');console.log(T[0].join(' | '));console.log(row.join(' | '));assert.equal(row[5],20);assert.equal(row[6],'75%');assert.equal(row[13],'hard');assert.equal(row[14],'easy');
console.log('errors',errs);assert(!errs.length);await b.close();console.log('CHOOSE OK')})().catch(e=>{console.error(e);process.exit(1)})
