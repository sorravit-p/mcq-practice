// Shared by the browser tests. Started by run.py, which gives the address and the folder of a site built from examples/.
const fs = require("fs"), vm = require("vm"), assert = require("assert"), { chromium } = require("playwright");
const U = process.env.TEST_URL, SITE = process.env.TEST_SITE, O = process.env.TEST_SHOTS + "/", X = "https://script.google.com/macros/s/TEST/exec";
const readQuiz = name => JSON.parse(fs.readFileSync(`${SITE}/quizzes/sample/${name}.json`));
// A simulated Google Sheet that runs recording/Code.gs
const sheets={};const mk=n=>sheets[n]={rows:[],appendRow(r){this.rows.push(r)},setFrozenRows(){},setColumnWidth(){},max:1000,getMaxRows(){return this.max},insertRowsAfter(at,n){this.max+=n},getLastRow(){return this.rows.length},clear(){this.rows=[]},getDataRange(){return{getValues:()=>this.rows}},getRange(a,_,n){const s=this;if(typeof a!=="string"&&n>s.max)throw Error("outside the dimensions of the sheet");if(typeof a==='string'){s.cells??={};const c={getValue:()=>s.cells[a]??'',setValue(v){s.cells[a]=v;return c},setNumberFormat(){return c},setBackground(){return c},setDataValidation(){return c}};return c}const c={setValues(v){s.rows=v;return c},setVerticalAlignment(){return c},setFontWeight(){return c}};return c}};
const book={getSheetByName:n=>sheets[n]||null,insertSheet:mk};
const g=vm.createContext({SpreadsheetApp:{newDataValidation:()=>{const o={requireDate:()=>o,setHelpText:()=>o,build:()=>0};return o},getActiveSpreadsheet:()=>book},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},ContentService:{createTextOutput:t=>t},UrlFetchApp:{fetch:u=>{const p='/'+u.split('mcq-practice/')[1];const ok=fs.existsSync(SITE+p);return{getResponseCode:()=>ok?200:404,getContentText:()=>fs.readFileSync(SITE+p,'utf8')}}},Date,console});
vm.runInContext(fs.readFileSync(__dirname+'/../recording/Code.gs','utf8'),g);
const post=b=>g.doPost({postData:{contents:b}});
module.exports = { fs, assert, chromium, U, SITE, O, X, readQuiz, sheets, g, post };
