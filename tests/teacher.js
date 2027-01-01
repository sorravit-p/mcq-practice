// The page for teachers: list with hidden quizzes, every question with answers, filters, opening a file and the way to publish it.
const { fs, assert, chromium, U, SITE, O, readQuiz } = require("./common.js");
(async()=>{const b=await chromium.launch();const errs=[],Q=readQuiz('bank-th'),K='sample/bank-th';
const open=async(o={})=>{const c=await b.newContext({viewport:{width:900,height:900},permissions:['clipboard-read','clipboard-write'],...o});await c.route('**/config.mjs',r=>r.fulfill({contentType:'text/javascript',body:'export const RECORD_URL=""'}));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&!m.location().url.includes('no-such')&&errs.push(m.text()));return p};
const wide=async(p,n)=>{const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(w<=0,n+' is too wide by '+w)};
const p=await open();await p.goto(U);await p.waitForSelector('.quiz');assert(!(await p.content()).includes('#teacher'),'students are not sent there');assert((await p.textContent('#not-real')).includes('ไม่ใช่ข้อสอบจริง'),'the home page says that nothing is a real exam');
await p.goto(U+'#teacher');await p.waitForSelector('.banks');assert.equal(await p.locator('.banks a').count(),4);assert.equal(await p.locator('.banks li',{hasText:'ไม่แสดงในหน้าแรก'}).count(),1);await p.screenshot({path:O+'teacher.png',fullPage:true});
// every question, option, feedback, hint and solution
await p.click(`.banks a[href="#teacher/${K}"]`);await p.waitForSelector('.whole');const N=Q.items.length;
assert.equal(await p.locator('.item').count(),N);assert.equal(await p.locator('.item li').count(),Q.items.reduce((s,i)=>s+i.options.length,0));assert.equal(await p.locator('.publish').count(),0);
const keys=await p.$$eval('.item',e=>Object.fromEntries(e.map(x=>[x.querySelector('code').textContent,[...x.querySelectorAll('li')].findIndex(l=>l.querySelector('.tick'))])));for(const i of Q.items)assert.equal(keys[i.id],i.options.findIndex(o=>o.correct),i.id);
assert.equal(await p.locator('.why').count(),Q.items.flatMap(i=>i.options).filter(o=>o.feedback).length);assert.equal(await p.locator('.more').count(),N+Q.items.filter(i=>i.hint).length);assert.equal(await p.locator('.katex-error').count(),0);
// filters and hidden answers
const vis=()=>p.locator('.item:visible').count(),off=v=>p.click(`.filter .chip:has(input[value="${v}"])`);
await off(Q.topics[0]);assert.equal(await vis(),Q.items.filter(i=>i.topic!==Q.topics[0]).length);await off('challenge');const rest=Q.items.filter(i=>i.topic!==Q.topics[0]&&!i.challenge).length;assert.equal(await vis(),rest);assert.equal(await p.textContent('#shown'),`แสดง ${rest} จาก ${N} ข้อ`);
await p.uncheck('#answers');assert.equal(await p.locator('.ans:visible').count(),0);assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.item:not([hidden]) .key')).backgroundColor),'rgba(0, 0, 0, 0)');
await p.click('#try');await p.waitForSelector('#p');assert.equal(new URL(p.url()).hash,'#'+K);await p.goBack();await p.waitForSelector('.whole');await p.click('#home');await p.waitForSelector('.banks');
// a file: view, texts are never HTML, copy, place on GitHub
const evil=JSON.parse(JSON.stringify(Q)),X='<img src=x onerror=window.hit=1>"';evil.title+=X;evil.course=X;evil.topics[0]=X;evil.labels[0]=X;evil.items.forEach(i=>{if(i.topic===Q.topics[0])i.topic=X;i.id+=X;i.stem=X+i.stem});
const text=JSON.stringify(evil);await p.setInputFiles('#file',{name:'My File.json',mimeType:'application/json',buffer:Buffer.from(text)});await p.waitForSelector('.publish');assert.equal(await p.locator('.item').count(),N);assert.equal(await p.evaluate(()=>window.hit),undefined);assert.equal(await p.locator('img[src=x]').count(),0);
await p.click('.publish summary');assert.equal(await p.inputValue('#name'),'bank');await p.click('#copy');await p.waitForFunction(()=>document.querySelector('#copied').textContent==='คัดลอกแล้ว');assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),text);
assert.equal(await p.getAttribute('#github','href'),null,'no link outside github.io');
const r=await p.evaluate(async()=>{const T=await import('./teacher.mjs');const base=T.repo('some-one.github.io','/quiz.site/');const box=document.createElement('div');box.innerHTML=T.publish();
 const all=[{path:'calc/bank',title:'A',course:'C'}],get=()=>[box.querySelector('#folder').value,box.querySelector('#name').value,box.querySelector('#github').getAttribute('href'),box.querySelector('#place').textContent],put=(f,n)=>{box.querySelector('#folder').value=f;box.querySelector('#name').value=n;box.querySelector('#name').oninput();return get()};
 T.connect(box,{q:{title:'A',course:'C'},text:'',name:'x.json'},all,base);const same=get();return{base,none:[T.repo('127.0.0.1','/a/'),T.repo('a.github.io','/'),T.repo('a.github.io.evil.com','/b/')],same,fresh:put('new-1','quiz'),bad:put('../x','quiz'),upper:put('Calc','quiz')}});
assert.equal(r.base,'https://github.com/some-one/quiz.site');assert.deepEqual(r.none,['','','']);assert.deepEqual(r.same.slice(0,3),['calc','bank',r.base+'/edit/main/quizzes/calc/bank.json']);assert(r.same[3].includes('แทนที่'));
assert.equal(r.fresh[2],r.base+'/new/main?filename=quizzes%2Fnew-1%2Fquiz.json');assert.equal(r.bad[2],null);assert.equal(r.upper[2],null);
// try the file and come back; a fixed quiz without topics or levels; the retired #preview opens the home page; a wrong link
await p.click('#try');await p.waitForSelector('#p');await p.click('#home');await p.waitForSelector('.publish');await p.click('#home');await p.waitForSelector('#file');
await p.goto(U+'#teacher/sample/no-such');await p.waitForSelector('.banks');await p.goto(U+'#preview');await p.waitForSelector('.quiz');assert(!await p.$('#file'));
for(const n of ['calculus','matrices-th','calculus-long-th']){await p.goto(U+'#teacher/sample/'+n);await p.waitForFunction(k=>document.querySelectorAll('.item').length===k,readQuiz(n).items.length)}
// phone, dark
const m=await open({viewport:{width:360,height:740},colorScheme:'dark'});await m.goto(U+'#teacher');await m.waitForSelector('.banks');await wide(m,'list');await m.goto(U+'#teacher/'+K);await m.waitForSelector('.whole');await wide(m,'whole');await m.screenshot({path:O+'teacher-phone.png'});await m.setViewportSize({width:360,height:2200});await m.screenshot({path:O+'teacher-phone.png'});
await p.goto(U+'#teacher');await p.waitForSelector('#file');await p.setInputFiles('#file',SITE+'/quizzes/sample/bank-th.json');await p.click('.publish summary');await p.fill('#folder','calculus-1');await p.setViewportSize({width:900,height:1900});await p.screenshot({path:O+'teacher-file.png'});await p.emulateMedia({media:'print'});await p.pdf({path:O+'teacher.pdf',format:'A4'});
console.log('errors',errs);assert(!errs.length);await b.close();console.log('OK')})().catch(e=>{console.error(e);process.exit(1)})
