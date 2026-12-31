import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync } from "node:fs";
const moduleName = readdirSync(new URL(".",import.meta.url)).filter(x=>/^live\.[0-9a-f]{16}\.mjs$/.test(x)).sort();
const html=await (await import("node:fs/promises")).readFile(new URL("index.html",import.meta.url),"utf8");
const filename=moduleName.find(x=>html.includes('src="'+x+'"'));
assert.ok(filename);
const path="./"+filename;
const {parseObservation}=await import(path);
const now=1700000000000;
const sample = () => ({schema_version:1,observed_at_ms:now-80,completed_at_ms:now,observations:["A","B","C","D"].map(node=>({node,reachable:true,network_id:"testnet",shard_id:"/testnet",latest_block:1464,finalized_block:1460,finalized_hash:"a".repeat(64),error:null}))});
test("full reported identity agreement",()=>{const r=parseObservation(sample(),now);assert.equal(r.reachable,4);assert.equal(r.comparable,4);assert.equal(r.allAgree,true);assert.equal(r.fresh,true);});
test("sample expiry",()=>assert.equal(parseObservation(sample(),now+31000).fresh,false));
for(const [name,fn] of [["duplicate",x=>x.observations[0].node="B"],["future",x=>x.completed_at_ms=now+10000],["reversed timestamps",x=>x.completed_at_ms=now-100]])test(name+" rejected",()=>{let x=sample();fn(x);assert.throws(()=>parseObservation(x,now));});
for(const [name,fn] of [["unreachable",x=>x.observations[0].reachable=false],["hash mismatch",x=>x.observations[0].finalized_hash="b".repeat(64)],["invalid hash",x=>x.observations[0].finalized_hash=null],["network mismatch",x=>x.observations[0].network_id="other"],["shard mismatch",x=>x.observations[0].shard_id="/other"],["height mismatch",x=>x.observations[0].finalized_block=1459]])test(name+" not unanimous",()=>{let x=sample();fn(x);assert.equal(parseObservation(x,now).allAgree,false);});
test("live controller renders current, unavailable, and recovered report; pause when hidden",async()=>{
 const realFetch=global.fetch, realInterval=global.setInterval;
 class Element {
  constructor(){this.textContent="";this.dataset={};this.children=[];this.listeners={};}
  addEventListener(type,fn){this.listeners[type]=fn;}
  replaceChildren(){this.children=[];}
  append(x){this.children.push(x);}
  get lastElementChild(){return this.children.at(-1);}
  removeAttribute(name){delete this[name];}
 }
 const ids=new Map(),id=k=>ids.get(k)??(ids.set(k,new Element()),ids.get(k));
 const docListeners={},timers=new Map();let fetches=0,fail=false,old=false;
 global.document={getElementById:id,createElement:()=>new Element(),visibilityState:"visible",addEventListener:(type,fn)=>docListeners[type]=fn};
 global.setInterval=(fn,ms)=>{timers.set(ms,fn);return 1};
 global.fetch=async(url,opt)=>{fetches++;assert.equal(url,"https://testnet.rhobot.net/observer/v1/observation");assert.equal(opt.method,"GET");assert.equal(opt.credentials,"omit");let x=sample();x.observed_at_ms=Date.now()-(old?40000:80);x.completed_at_ms=Date.now();return {ok:!fail,status:fail?503:200,json:async()=>x}};
 const settled=()=>new Promise(r=>setImmediate(r));
 try {
  await import(path+"?controller-test");await settled();
  assert.equal(id("live-tag").textContent,"LIVE REPORT");assert.equal(id("live-rows").children.length,4);assert.equal(id("live-coverage").textContent,"4 / 4");
  fail=true;await id("live-refresh").listeners.click();assert.equal(id("live-tag").textContent,"UNAVAILABLE");assert.equal(id("live-rows").children.length,0);
  fail=false;await id("live-refresh").listeners.click();assert.equal(id("live-tag").textContent,"LIVE REPORT");
  old=true;await id("live-refresh").listeners.click();assert.equal(id("live-tag").textContent,"OLD REPORT");
  old=false;global.document.visibilityState="hidden";let before=fetches;timers.get(15000)();await settled();assert.equal(fetches,before);
  global.document.visibilityState="visible";docListeners.visibilitychange();await settled();assert.equal(id("live-tag").textContent,"LIVE REPORT");
 }finally{global.fetch=realFetch;global.setInterval=realInterval;delete global.document;}
});
