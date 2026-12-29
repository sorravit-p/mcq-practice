// Anonymous recording from the page to the summary in the Sheet; opt-out; garbage; start date; a file on the page for teachers.
const { fs, assert, chromium, U, SITE, O, X, readQuiz, sheets, g, post } = require("./common.js");
(async()=>{const b=await chromium.launch();const errs=[],bodies=[];let offline=false;
const ctx=async o=>{const c=await b.newContext({viewport:{width:1000,height:900},locale:'en-US',...o});
 await c.route('**/config.mjs',r=>r.fulfill({contentType:'text/javascript',body:`export const RECORD_URL="${X}"`}));
 await c.route(X,r=>{if(offline)return r.abort();bodies.push(r.request().postData());assert.equal(post(r.request().postData()),'ok');r.fulfill({body:'ok'})});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));return p};
const p=await ctx();await p.goto(U);await p.waitForSelector('.quiz');assert.equal(await p.getAttribute('html','lang'),'th');assert((await p.textContent('h1')).includes('ฝึก'));
await p.goto(U+'#sample/calculus');await p.waitForSelector('#share');assert((await p.textContent('#p'))==='เริ่มฝึก');await p.screenshot({path:O+'rstart.png'});
const pick=async(pg,k)=>{await pg.click(`.opt >> nth=${k}`);if(await pg.isVisible('#check'))await pg.click('#check')};
await p.click('#p');await pick(p,0);await pick(p,2);await p.screenshot({path:O+'rq.png'});
await p.click('#leave');await p.waitForTimeout(100);assert.equal(bodies.length,1);assert.equal(JSON.parse(bodies[0]).done,false);
await p.click('#resume');await p.click('#next');await p.click('#show');await p.click('#next');await pick(p,0);await p.click('#next');await pick(p,3);await p.click('#next');
offline=true;await pick(p,2);await p.click('#fin');await p.waitForSelector('.score');await p.waitForTimeout(100);assert.equal(bodies.length,1);
offline=false;await p.reload();await p.waitForTimeout(300);assert.equal(bodies.length,2,'outbox resent');
const d=JSON.parse(bodies[1]);assert.equal(d.seq,2);assert.equal(d.done,true);assert.deepEqual(d.answers[0],['q1',3,[1,3],0]);assert.deepEqual(d.answers[1],['q2',2,[],1]);console.log(bodies[1]);
await p.reload();await p.waitForTimeout(200);assert.equal(bodies.length,2,'sent once');
// second browser: exam, English toggle, hide event
const q=await ctx();await q.goto(U+'#sample/calculus');await q.click('#e');await pick(q,0);
await q.evaluate(()=>dispatchEvent(new Event('pagehide')));await q.waitForTimeout(100);assert.equal(bodies.length,3);
// opt-out and file preview send nothing
const n=await ctx();await n.goto(U+'#sample/calculus');await n.uncheck('#share');await n.click('#p');await pick(n,0);await n.click('#leave');await n.waitForTimeout(100);assert.equal(bodies.length,3);
await n.goto(U+'#');await n.waitForSelector('.quiz');assert(!await n.$('#file'));await n.goto(U+'#teacher');await n.setInputFiles('#file',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await n.waitForFunction(()=>document.querySelector('.err')?.textContent);await n.setInputFiles('#file',SITE+'/quizzes/sample/calculus.json');await n.click('#try');await n.waitForSelector('#p');assert(!await n.isVisible('#share'));await n.click('#home');await n.waitForSelector('.whole');await n.click('#home');await n.waitForSelector('#file');await n.click('#home');await n.waitForSelector('.quiz');
// garbage
const ok=JSON.parse(bodies[1]);for(const bad of['','x','{}','null',{quiz:'=cmd/x'},{who:'=1+1'},{answers:[['=A1',1,[1],0]]},{answers:[['q1',1,['=A1'],0]]},{revision:'zz'},{seq:1.5},{done:'yes'},{answers:[['q1',1,[1],0],['q1',1,[1],0]]}])assert.equal(post(typeof bad==='string'?bad:JSON.stringify({...ok,...bad})),'ignored',JSON.stringify(bad));
assert.equal(post('x'.repeat(40000)),'ignored');assert(g.doGet().includes('3'));
g.setup();const Q=()=>sheets.Questions.rows[1],St=sheets.Settings;
assert.equal(sheets.Quizzes.rows[0][0],'course');assert.equal(sheets.Quizzes.rows[1][0],'Calculus (sample)');
assert.deepEqual([Q()[5],Q()[6],Q()[8],Q()[10]],[2,'0%','50%','100%']);assert.equal(St.cells.B3,3);
// an old semester: moved back, then excluded by the start date
sheets.Log.rows[1][0]=new Date('2026-01-05');sheets.Log.rows[2][0]=new Date('2026-01-05');St.cells.B1=new Date('2026-06-01');g.updateSummary();
assert.equal(St.cells.B3,1);assert.equal(sheets.Quizzes.rows[1][3],1);assert.equal(Q()[5],1);
for(const x of ['1 June',new Date('2569-06-01'),new Date(Date.now()+864e5)]){St.cells.B1=x;assert.throws(()=>g.updateSummary(),/Settings, B1/)}
St.cells.B1='';g.updateSummary();assert.equal(St.cells.B3,3);console.log(sheets.Quizzes.rows.map(r=>r.join(' | ')).join('\n'));
console.log('errors',errs);assert(!errs.length);await b.close();console.log('OK')})().catch(e=>{console.error(e);process.exit(1)})
