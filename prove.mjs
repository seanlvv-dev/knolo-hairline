import {execFileSync,spawn} from "node:child_process";
import {createInterface} from "node:readline";
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync,mkdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {resolve,join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const target=resolve(process.argv[2]||'replayed'),pkg=resolve(process.argv[3]||'pack');
assert(!existsSync(target),'Use a new output directory');
const packed=join(pkg,'skills.v5'),pin=JSON.parse(readFileSync(join(pkg,'pin.json')));
assert.equal(createHash('sha256').update(readFileSync(packed)).digest('hex'),pin.sha256);
const env={PATH:process.env.PATH,SystemRoot:process.env.SystemRoot};
const tmp=mkdtempSync(join(tmpdir(),'hairline-'));
Object.assign(env,{HOME:tmp,USERPROFILE:tmp});
const cfg=join(tmp,'mount.json'),audit=join(tmp,'audit');
const tool=(...args)=>execFileSync(process.execPath,[resolve('node_modules/@knolo/cli/bin/knolo.mjs'),...args],{cwd:tmp,env,encoding:'utf8',timeout:16000});
let server;
try {
  mkdirSync(target,{recursive:true});mkdirSync(audit);
  writeFileSync(cfg,JSON.stringify({agentId:'reader',auditDir:audit,mounts:[{id:'hairline',path:packed,...pin,policyPath:join(pkg,'policy.json'),agents:['reader'],principal:'box:reader'}]}));
  server=spawn(process.execPath,[resolve('node_modules/@knolo/mcp/bin/knolo-mcp.mjs'),'--config',cfg],{cwd:tmp,env,stdio:['pipe','pipe','inherit']});
  const lines=createInterface({input:server.stdout})[Symbol.asyncIterator]();
  let id=0;
  async function request(method,params,notification=false){
    server.stdin.write(JSON.stringify({jsonrpc:'2.0',...(!notification&&{id:++id}),method,params})+'\n');
    if(notification)return;
    const timer=setTimeout(()=>server.kill(),14000);
    try{for(;;){
      const out=await lines.next();assert(!out.done,'Unexpected end of MCP stream');
      const msg=JSON.parse(out.value);if(msg.id!==id)continue;
      if(msg.error||msg.result?.isError)throw Error(JSON.stringify(msg));return msg.result;
    }} finally {clearTimeout(timer)}
  }
  await request('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'hairline-lab',version:'1.0.0'}});
  await request('notifications/initialized',{},true);
  const byTopic={threshold:'threshold rounding',surface:'surface linearize',remedy:'remedy neutral'};
  for (const [topic,query] of Object.entries(byTopic)) {
   const ask=await request('tools/call',{name:'knolo_search',arguments:{query,limit:2}});
   const reply=ask.structuredContent??JSON.parse(ask.content[0].text);
   const rid=JSON.stringify(reply).match(/qr_[0-9a-f]+/)?.[0];
   assert.ok(rid);const receipt=JSON.parse(readFileSync(join(audit,rid+'.json')));
   assert.equal(receipt.hitCount,1);assert.match(JSON.stringify(reply),new RegExp(topic+'/SKILL|'+topic+' •','i'));
   const f=join(target,topic+'.receipt.json');
   tool('receipt','export',rid,'--config',cfg,'--out',f);
   for (const cmd of ['verify','cite']){
    const text=tool('receipt',cmd,f,'--pack',packed);
    assert.ok(text.includes('sha256')||text.includes('verified')||text.includes('Verified')||text.includes('OK'),text);
    writeFileSync(join(target,topic+'.'+cmd+'.txt'),text);
   }
   console.log(topic,rid,receipt.hitCount,'hit; export/verify/cite OK');
  }
} finally {
  if(server&&server.exitCode===null){
    const exited=new Promise(r=>server.once('exit',r));
    server.kill();
    await exited;
  }
  rmSync(tmp,{recursive:true,force:true,maxRetries:20,retryDelay:100});
}
