// Game mode: a whole hunt, a quick hunt, leaving and continuing, recording.
const { fs, assert, chromium, U, SITE, O, X, readQuiz, sheets, g, post } = require("./common.js");
const key=readQuiz('calculus-long-th').items.map(i=>i.options.findIndex(o=>o.correct));
(async()=>{const b=await chromium.launch();const errs=[],bodies=[];
const open=async o=>{const c=await b.newContext({viewport:{width:900,height:950},...o});await c.route('**/config.mjs',r=>r.fulfill({contentType:'text/javascript',body:`export const RECORD_URL="${X}"`}));await c.route(X,r=>{bodies.push(JSON.parse(r.request().postData()));assert.equal(post(r.request().postData()),'ok');r.fulfill({body:'ok'})});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));await p.goto(U+'#sample/calculus-long-th');await p.waitForSelector('#g');return p};
const fit=async(p,n)=>{const w=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelectorAll('.katex-error').length,/undefined|\$/.test(document.body.innerText)]);if(w[0]>0||w[1]||w[2])console.log('ISSUE',n,w)};
const now=p=>p.evaluate(()=>[...document.querySelectorAll('.trail>div')].findIndex(x=>x.classList.contains('now')));
const full=async()=>{const p=await open({reducedMotion:'reduce'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:O+'gstart.png'});await p.click('#g');await fit(p,'title');await p.screenshot({path:O+'gtitle.png'});await p.click('#all');
 const seen=new Set();let n=0;while(await p.$('.opt')){const i=await now(p);await fit(p,i);
  if(i===3&&!seen.has(3)){await p.click('#quit');await p.waitForSelector('#gg');await p.waitForTimeout(80);assert.equal(bodies.at(-1).mode,'game');assert.equal(bodies.at(-1).done,false);await p.reload();await p.click('#gg');assert.equal(await now(p),3)}
  if([2,6].includes(i)&&!seen.has(i)){seen.add(i);i===2?await p.click('#help'):await p.click(`.opt[data-k="${(key[i]+1)%4}"]`)}else{seen.add(i);await p.click(`.opt[data-k="${key[i]}"]`)}n++;await p.click('#next')}
 assert.equal(await p.textContent('.big'),'18/20');await p.waitForTimeout(100);const d=bodies.filter(x=>x.of===20).at(-1);assert.equal(d.done,true);assert.deepEqual(d.answers[2],['q3',4,[0,4],1]);assert.equal(d.answers[6][2].length,2);
 await p.click('#home');await p.waitForSelector('#p');assert(!await p.$('#gg'));await p.click('#home');await p.waitForSelector('.quiz');assert((await p.textContent('#app')).includes('18/20'));
 // practice still works after the game
 await p.goto(U+'#sample/calculus-long-th');await p.click('#p');await p.click('.opt >> nth=0');await p.click('#check');await p.screenshot({path:O+'gafter.png'});};
const quick=async()=>{const p=await open({viewport:{width:360,height:740},colorScheme:'dark'});await fit(p,'mstart');await p.screenshot({path:O+'gm.png',fullPage:true});await p.click('#g');await p.click('#five');assert.equal(await p.locator('.trail>div').count(),5);await p.waitForTimeout(700);
 await p.keyboard.press('1');await p.waitForTimeout(150);await p.goto(U+'#');await p.waitForSelector('.quiz');await p.waitForTimeout(1500);assert(await p.$('.quiz'),'animation did not bring the game back');assert.equal(await p.getAttribute('#css-game','media'),'not all');
 await p.goto(U+'#sample/calculus-long-th');await p.click('#gg');await p.waitForSelector('#next');await p.screenshot({path:O+'gm2.png'});};
await full();await quick();g.setup();const T=sheets.Quizzes.rows,row=T[1];console.log(T.map(r=>r.join(' | ')).join('\n'));assert.equal(row[4],2);assert.equal(row[5],2);assert.equal(row[9],'90%');const q3=sheets.Questions.rows.find(r=>r[3]==='q3');console.log(q3.join(' | '));assert.notEqual(q3[6],'100%');
console.log('errors',errs);assert(!errs.length);await b.close();console.log('GAME OK')})().catch(e=>{console.error(e);process.exit(1)})
