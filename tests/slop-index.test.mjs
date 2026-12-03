import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
function fixture(t, content, name='sample.md') {
  const dir=mkdtempSync(join(tmpdir(),'antislop-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,name);writeFileSync(file,content);return {file,dir};
}
function run(...args){return spawnSync(process.execPath,['tools/slop-index.mjs',...args],{encoding:'utf8'});}
function report(...args){const r=run(...args,'--json');assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);}
test('score and flags a stock word',t=>{const {file}=fixture(t,'We delve into the old mine.');const d=report(file,'--min-words','1').documents[0];assert.equal(d.counts.words,1);assert.ok(d.score>15);assert.equal(d.verdict,'revise');assert.equal(d.findings.find(f=>f.cat==='words').line,1);});
test('ordinary concrete prose scores zero',t=>{const {file}=fixture(t,'The door stuck. Sam fetched a hammer.');assert.equal(report(file,'--min-words','1').documents[0].score,0);});
test('gate rejects high score',t=>{const {file}=fixture(t,'Delve into a tapestry.');assert.equal(run(file,'--min-words','1','--check','--max-score','5').status,1);});
test('empty eligibility fails closed',t=>{const {file}=fixture(t,'A short note.');assert.equal(run(file,'--check').status,2);});
test('headings scored, fenced code masked',t=>{const {file}=fixture(t,'# Evidence Ledger\n\nThe door stuck.\n\n```js\ndelve\n```\n');const d=report(file,'--min-words','1').documents[0];assert.equal(d.counts.heading_slop,1);assert.equal(d.counts.words??0,0);});
test('waiver explicit and reported',t=>{const {file,dir}=fixture(t,'The beacon lit the shore.');const allow=join(dir,'allow.json');writeFileSync(allow,JSON.stringify({allow:[{cat:'words',label:'beacon',reason:'Actual lighthouse signal'}]}));const d=report(file,'--min-words','1','--allow',allow).documents[0];assert.equal(d.score,0);assert.equal(d.waived[0].hits,1);});
test('overlapping targets count once',t=>{const {file,dir}=fixture(t,'The door stuck.');assert.equal(report(file,dir,'--min-words','1').corpus.files,1);});
test('no default targets',()=>{assert.notEqual(run().status,0);});
test('--- dividers are not front matter',t=>{const {file}=fixture(t,'The door stuck.\n\n---\n\nWe delve into the old mine.\n\n---\n\nSam fetched a hammer.\n');assert.equal(report(file,'--min-words','1').documents[0].counts.words,1);});
test('real front matter is still masked',t=>{const {file}=fixture(t,'---\ntitle: delve\n---\nThe door stuck. Sam fetched a hammer.\n');assert.equal(report(file,'--min-words','1').documents[0].counts.words??0,0);});
