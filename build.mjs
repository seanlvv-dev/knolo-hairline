import {mkdtempSync,mkdirSync,copyFileSync,readFileSync,rmSync,writeFileSync,existsSync} from "node:fs";
import {join,resolve} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const home = mkdtempSync(join(tmpdir(),'hairline-'));
const dest = resolve(process.argv[2]||'rebuilt');
assert(!existsSync(dest),'Choose a new output directory');
const box=(...args)=>execFileSync(process.execPath,[resolve('node_modules/@knolo/box/bin/knolo-box.mjs'),...args,'--config',join(home,'box.config.json')],{cwd:home,env:{HOME:home,USERPROFILE:home,GROK_HOME:join(home,'empty'),PATH:process.env.PATH,SystemRoot:process.env.SystemRoot},encoding:'utf8'});
try {
 const notes=join(home,'notes');
 for(const id of ['threshold','surface','remedy']){
  mkdirSync(join(notes,id),{recursive:true});
  copyFileSync(join('notes',id,'SKILL.md'),join(notes,id,'SKILL.md'));
 }
 mkdirSync(join(home,'empty'));
 box('init','--skills',notes,'--managed-skills',join(home,'empty'),'--agent','publisher');
 box('build');
 box('export','--out',join(home,'export'),'--license','Apache-2.0');
 const bx=join(home,'.knolo','box');
 const pins=JSON.parse(readFileSync(join(bx,'pins.json'),'utf8'));
 const sha256=createHash('sha256').update(readFileSync(join(home,'export','skills.v5'))).digest('hex');
 const k=JSON.stringify(pins).match(/"stateRoot":"(sha256-[0-9a-f]{64})"/g);
 assert.equal(k.length,1);assert.ok(JSON.stringify(pins).includes(sha256));
 const stateRoot=k[0].split('"')[3];
 mkdirSync(dest,{recursive:true});
 copyFileSync(join(home,'export','skills.v5'),join(dest,'skills.v5'));
 copyFileSync(join(bx,'policy.json'),join(dest,'policy.json'));
 writeFileSync(join(dest,'pin.json'),JSON.stringify({sha256,stateRoot},null,2)+'\n');
 console.log({sha256,stateRoot});
} finally {rmSync(home,{recursive:true,force:true});}
