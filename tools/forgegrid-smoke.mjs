import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {scan} from './suite.mjs';
const temp=mkdtempSync(join(tmpdir(),'antislop-fg-'));
try{
  const p=join(temp,'synthetic.md');writeFileSync(p,('We delve into the tapestry of innovation. The door stuck and Sam fetched a hammer. ').repeat(14));
  const report=scan(p);
  if(!['slop-index','bdouble','design-antislop'].every(k=>report.results[k]?.status==='observed'))throw Error('Required engines did not run');
  mkdirSync('artifacts',{recursive:true});writeFileSync('artifacts/quality-smoke.json',JSON.stringify({kind:'synthetic-fixture',report},null,2));
  console.log('Synthetic fixture scanned; not real project or host evidence.');
}finally{rmSync(temp,{recursive:true,force:true});}
