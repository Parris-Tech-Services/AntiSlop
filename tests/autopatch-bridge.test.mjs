import {test} from 'node:test';import assert from 'node:assert/strict';import {createServer} from 'node:http';import {readAutoPatch} from '../tools/suite.mjs';
test('actual loopback AutoPatch GET and fail-closed redirects using synthetic server',async t=>{
 const calls=[];let redirect=false;
 const server=createServer((req,res)=>{calls.push([req.method,req.url]);if(redirect){res.writeHead(302,{Location:`http://127.0.0.1:${server.address().port}/never`});res.end();return;}res.setHeader('Content-Type','application/json');res.end(JSON.stringify({schema_version:1,device:{class:'windows',id:'PRIVATE'},checks:[{id:'a',severity:'high',state:'pass'}],updates:{pending_security:0},gate:{decision:'ALLOW'}}));});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});t.after(()=>server.close());
 const endpoint=`http://127.0.0.1:${server.address().port}/status.json`;
 const r=await readAutoPatch(endpoint);assert.equal(r.summary.postureScore,100);assert.equal(r.summary.patchAuthority,'not granted');assert.ok(!JSON.stringify(r).includes('PRIVATE'));
 redirect=true;await assert.rejects(readAutoPatch(endpoint),/not available/);assert.deepEqual(calls,[['GET','/status.json'],['GET','/status.json']]);
});

test('AutoPatch endpoint override rejects non-loopback hosts and paths',async()=>{
 assert.throws(()=>readAutoPatch('http://example.com/status.json'),/loopback status URL/);
 assert.throws(()=>readAutoPatch('http://127.0.0.1:8765/other'),/loopback status URL/);
});
