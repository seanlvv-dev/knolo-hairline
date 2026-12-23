// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import calc from './colors.js';const {measure,lum}=calc;
const grey=n=>'#'+n.toString(16).padStart(2,'0').repeat(3);
const l=Array.from({length:256},(_,i)=>i<11?i/(255*12.92):((i+255*.055)/(255*1.055))**2.4);
for(const [c,x] of Object.entries({'#ff0000':.2126,'#00ff00':.7152,'#0000ff':.0722,'#000000':0,'#ffffff':1}))assert.ok(Math.abs(lum(c)-x)<1e-14);
for(const c of ['#9999','#ffffff33','gradient','','#FFFFFG',null,true,{}])assert.equal(measure(c,'#ffffff').decision,'REVIEW');
const miss=measure('#777777','#ffffff');
assert.equal(miss.contrast.toFixed(1),'4.5');assert.equal(miss.decision,'MISS');
assert.equal(miss.suggestion.ink,'#767676');assert.equal(measure('#777777','#ffffff',true).decision,'PASS');
assert.ok(!measure('#ce6843','#fffbec').suggestion.neutral);
let n=0,m=0;
for(let j=0;j<256;j++){
 const ratio=i=>(l[Math.max(i,j)]+.05)/(l[Math.min(i,j)]+.05);
 for(const min of [4.5,3]){
  const valid=l.map((_,i)=>i).filter(i=>ratio(i)>=min);
  for(let i=0;i<256;i++){
   const r=measure(grey(i),grey(j),min===3);
   assert.ok(Math.abs(r.contrast-ratio(i))<1e-12);
   if(ratio(i)>=min)assert.equal(r.decision,'PASS');
   else {
    assert.equal(r.decision,'MISS');
    const v=valid.reduce((x,y)=>Math.abs(x-i)<=Math.abs(y-i)?x:y);
    assert.equal(r.suggestion.ink,grey(v));assert.equal(measure(grey(v),grey(j),min===3).decision,'PASS');m++;
   }
   n++;
  }
 }
}
console.log(n+' grey-pair and size decisions, '+m+' minimum changes; all pass');
if(!process.argv.includes('--colors-only')){
 const pin=JSON.parse(readFileSync('pack/pin.json'));
 const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
 assert.equal(pin.sha256,hash('pack/skills.v5'));
 for(const name of ['surface','threshold','remedy']){
  const file='proof/'+name+'.receipt.json';
  for(const cmd of ['verify','cite']){
   const actual=JSON.parse(execFileSync(process.execPath,['node_modules/@knolo/cli/bin/knolo.mjs','receipt',cmd,file,'--pack','pack/skills.v5'],{encoding:'utf8',timeout:10000}));
   assert.deepEqual(actual,JSON.parse(readFileSync('proof/'+name+'.'+cmd+'.txt')));
   if(cmd==='verify')assert(actual.ok && actual.decision==='allow' && actual.integrity==='record-and-replay');
   else assert.equal(actual.bundleSha256,'sha256-'+hash(file));
  }
  console.log(name+' • verify and cite agree with recorded outputs');
 }
}
