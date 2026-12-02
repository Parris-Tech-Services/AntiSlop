import {test} from 'node:test';import assert from 'node:assert/strict';import {createServer} from 'node:http';import {readAutoPatch} from '../tools/suite.mjs';
test('actual loopback AutoPatch GET and fail-closed redirects using synthetic server',async t=>{
 const calls=[];let redirect=false;
 const server=createServer((req,res)=>{calls.push([req.method,req.url]);if(redirect){res.writeHead(302,{Location:'http://127.0.0.1:8765/never'});res.end();return;}res.setHeader('Content-Type','application/json');res.end(JSON.stringify({schema_version:1,device:{class:'windows',id:'PRIVATE'},checks:[{id:'a',severity:'high',state:'pass'}],updates:{pending_security:0},gate:{decision:'ALLOW'}}));});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(8765,'127.0.0.1',resolve);});t.after(()=>server.close());
 const r=await readAutoPatch();assert.equal(r.summary.postureScore,100);assert.equal(r.summary.patchAuthority,'not granted');assert.ok(!JSON.stringify(r).includes('PRIVATE'));
 redirect=true;await assert.rejects(readAutoPatch(),/not available/);assert.deepEqual(calls,[['GET','/status.json'],['GET','/status.json']]);
});
