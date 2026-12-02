import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,truncateSync,chmodSync} from 'node:fs';import {join} from 'node:path';import {tmpdir} from 'node:os';
import {importReportFile} from '../tools/suite.mjs';import {readForgeGridLogin} from '../tools/forgegrid-read.mjs';
test('20 MiB Fedora fixture reduces to a compact private-safe receipt; other limits unchanged',t=>{
 const dir=mkdtempSync(join(tmpdir(),'doctor-size-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const p=join(dir,'report.json');
 const data={schema_version:1,metadata:{mode:'quick',generated:'2026-12-02T02:00:00Z',hostname:'PRIVATE_HOST'},counts:{critical:1,warning:4,info:5},checks:{x:{output:'PRIVATE_EVIDENCE'.repeat(1400000)}},findings:[{}]};
 writeFileSync(p,JSON.stringify(data));const r=importReportFile('fedora-doctor',p);assert.deepEqual(r.summary.counts,data.counts);assert.equal(r.summary.sourceGenerated,'2026-12-02T02:00:00.000Z');assert.ok(JSON.stringify(r).length<2048);assert.ok(!JSON.stringify(r).includes('PRIVATE'));
 assert.throws(()=>importReportFile('windows-doctor',p),/size limit/);truncateSync(p,65*1024*1024);assert.throws(()=>importReportFile('fedora-doctor',p),/size limit/);
 writeFileSync(p,'{"private":"PRIVATE_EVIDENCE",invalid}');assert.throws(()=>importReportFile('fedora-doctor',p),e=>e.message==='Invalid report JSON');assert.throws(()=>importReportFile('fedora-doctor',dir),/regular file/);
});
test('login file parser keeps token out of CLI arguments and rejects invalid/overbroad files',t=>{
 const dir=mkdtempSync(join(tmpdir(),'fg-login-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const p=join(dir,'login.txt');
 writeFileSync(p,'Username: admin\nPassword: disposable-test-token\n',{mode:0o600});assert.equal(readForgeGridLogin(p),'disposable-test-token');
 if(process.platform!=='win32'){chmodSync(p,0o644);assert.throws(()=>readForgeGridLogin(p),/private/);chmodSync(p,0o600);}
 writeFileSync(p,'not a login');assert.throws(()=>readForgeGridLogin(p),/valid password/);
});
