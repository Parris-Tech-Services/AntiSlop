import {test} from 'node:test';import assert from 'node:assert/strict';
import {createDashboard} from '../tools/serve.mjs';
test('loopback server guards and local read-only adapters',async t=>{
 const fixture={schema_version:1,kind:'provider-import',provider:'autopatch',summary:{status:'unverified-import',counts:{pass:1}}};
 const s=createDashboard({doctor:()=>({kind:'local-doctor'}),autopatch:async()=>fixture});await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>s.close());
 const base='http://127.0.0.1:'+s.address().port;
 assert.equal((await fetch(base+'/')).status,200);
 assert.equal((await fetch(base+'/api/autopatch')).status,403);
 assert.equal((await fetch(base+'/api/autopatch',{method:'POST'})).status,405);
 assert.equal((await fetch(base+'/api/autopatch',{headers:{Origin:'https://example.com','X-AntiSlop-Local':'1'}})).status,403);
 assert.deepEqual(await(await fetch(base+'/api/autopatch',{headers:{'X-AntiSlop-Local':'1'}})).json(),fixture);
 assert.equal((await fetch(base+'/arbitrary')).status,404);
});
