import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';import {createServer} from 'node:https';import {X509Certificate} from 'node:crypto';
import {forgeGridStatus,validateForgeGridConfig} from '../tools/forgegrid-read.mjs';
test('pinned HTTPS ForgeGrid bridge accepts matching fixture and rejects mismatches', {skip:process.platform==='win32'},async t=>{
 const dir=mkdtempSync(join(tmpdir(),'antislop-tls-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const key=join(dir,'key.pem'),cert=join(dir,'cert.pem');
 const gen=spawnSync('openssl',['req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=ForgeGrid synthetic fixture'],{encoding:'utf8'});
 assert.equal(gen.status,0,gen.stderr);
 const pem=readFileSync(cert);const fingerprint=new X509Certificate(pem).fingerprint256.replaceAll(':','').toLowerCase();
 const requests=[];let wrong=false;
 const s=createServer({key:readFileSync(key),cert:pem},(req,res)=>{
  requests.push([req.method,req.url]);res.setHeader('Content-Type','application/json');
  if(req.url==='/api/coordinator/status')res.end(JSON.stringify({fingerprint:wrong?'0'.repeat(64):fingerprint,ip:'PRIVATE'}));
  else if(req.url==='/api/workers')res.end(JSON.stringify([{status:'online',node_name:'PRIVATE'},{status:'offline'},{status:'other'}]));
  else{res.statusCode=404;res.end('{}');}
 });
 await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>s.close());
 const url='https://127.0.0.1:'+s.address().port;
 const report=await forgeGridStatus(url,cert,fingerprint);
 assert.deepEqual(report.summary.counts,{online:1,offline:1,unknown:1});
 assert.ok(!JSON.stringify(report).includes('PRIVATE'));
 assert.deepEqual(requests,[['GET','/api/coordinator/status'],['GET','/api/workers']]);
 await assert.rejects(forgeGridStatus(url,cert,'0'.repeat(64)),/fingerprint mismatch/);
 assert.equal(requests.length,2);
 wrong=true;await assert.rejects(forgeGridStatus(url,cert,fingerprint),/status fingerprint mismatch/);
 assert.equal(requests.length,3);
 assert.throws(()=>validateForgeGridConfig('http://127.0.0.1',pem,fingerprint));
});
