#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {readFileSync,statSync,realpathSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import os from 'node:os';
const root=fileURLToPath(new URL('../',import.meta.url));
export const catalogue=JSON.parse(readFileSync(new URL('../integrations/catalogue.json',import.meta.url),'utf8'));
const file=p=>resolve(root,p);
const now=()=>new Date().toISOString();
const env=()=>Object.fromEntries(Object.entries(process.env).filter(([k])=>['PATH','Path','PATHEXT','SYSTEMROOT','SystemRoot','WINDIR','HOME','USERPROFILE','TEMP','TMP','TMPDIR','LANG','LC_ALL'].includes(k)));
function invoke(cmd,args,{cwd=root,accepted=[0],timeout=60000}={}){
  const r=spawnSync(cmd,args,{cwd,env:env(),encoding:'utf8',timeout,maxBuffer:16*1024*1024,windowsHide:true,shell:false});
  if(r.error) return {status:r.error.code==='ENOENT'?'unavailable':'error',exit:r.status??null,reason:r.error.code??'execution-error'};
  if(!accepted.includes(r.status))return {status:'error',exit:r.status,reason:'unexpected exit; inspect tool separately'};
  try {return {status:'observed',exit:r.status,report:JSON.parse(r.stdout)};}catch{return {status:'error',exit:r.status,reason:'invalid JSON output'};}
}
export function scan(target,optional=[]){
  const p=realpathSync(target);const st=statSync(p);if(!st.isFile()&&!st.isDirectory())throw Error('Select a regular file or directory');
  const results={};
  const skip=reason=>({status:'skipped',reason});
  const prose=st.isFile()&&/\.(md|txt)$/i.test(p);
  results['slop-index']=st.isDirectory()||prose||extname(p)==='.json'?invoke(process.execPath,[file('tools/slop-index.mjs'),p,'--json'],{accepted:[0,2]}):skip('Unsupported input');
  if(results['slop-index'].exit===2)results['slop-index']={status:'skipped',reason:'No eligible prose or input error; run CLI separately to distinguish'};
  results.bdouble=prose||st.isFile()&&/\.html?$/i.test(p)?invoke(process.execPath,[file('vendor/bdouble/slop-lint.mjs'),p,'--json'],{accepted:[0,1]}):skip('Select one Markdown, text or HTML file for this engine');
  const python=process.platform==='win32'?'python':'python3';
  results['design-antislop']=invoke(python,[file('vendor/design-antislop/slopcheck'),p,'--json'],{accepted:[0,1,2]});
  if(results['design-antislop'].report?.scanned===0)results['design-antislop']={status:'skipped',reason:'No eligible design/code/copy files'};
  for(const id of optional){
    if(id==='vale')results.vale=invoke('vale',['--output=JSON',p],{accepted:[0,1]});
    else if(id==='ruff')results.ruff=invoke('ruff',['check','--output-format=json',p],{accepted:[0,1]});
    else throw Error('Unsupported optional CLI: '+id);
  }
  return {schema_version:1,kind:'quality-suite',generated:now(),results,limitations:['Independent scores; no aggregate grade. Advisory only. Raw findings may contain excerpts; keep report private. Run only on trusted local files. Optional tools use project configuration.']};
}
export function localDoctor(){
  const platform=os.platform();const results={system:{status:'observed',platform,release:os.release(),architecture:os.arch(),logicalCpus:os.cpus().length,totalMemoryBytes:os.totalmem(),freeMemoryBytes:os.freemem(),uptimeSeconds:os.uptime()}};
  if(platform==='darwin'){
    for(const [id,cmd,args] of [['version','/usr/bin/sw_vers',[]],['filevault','/usr/bin/fdesetup',['status']],['sip','/usr/bin/csrutil',['status']]]){
      const r=spawnSync(cmd,args,{encoding:'utf8',env:env(),timeout:5000,maxBuffer:32768,shell:false});
      results[id]=r.status===0?{status:'observed',output:r.stdout.trim()}:{status:'unknown',reason:r.error?.code??'not readable'};
    }
  }
  return {schema_version:1,kind:'local-doctor',generated:now(),results,limitations:['Basic host baseline only; not a full health verdict. No elevation, updates, repairs or remote execution. Use the platform doctor for deeper diagnosis. macOS probes need validation on real hardware.']};
}
export function importReport(id,data){
  const entry=catalogue.tools.find(t=>t.id===id);if(!entry||!['report-import','handoff','built-in-basic'].includes(entry.status))throw Error('Unknown report provider');
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Expected JSON object');
  let summary={status:'unverified-import',keys:Object.keys(data).length};
  if(id==='fedora-doctor'){
    if(data.schema_version!==1||!data.metadata||!Array.isArray(data.findings)||!data.counts||!data.checks||!['quick','full','deep'].includes(data.metadata.mode))throw Error('Unsupported Fedora Doctor report shape');
    const counts={};for(const k of ['critical','warning','info']){const n=data.counts[k];if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid count');counts[k]=n;}
    summary={...summary,mode:data.metadata.mode,counts,findings:data.findings.length,checkCount:Object.keys(data.checks).length};
  }
  return {schema_version:1,kind:'provider-import',generated:now(),provider:id,summary,limitations:['Local user-supplied report; authenticity, freshness and completeness not verified. Raw logs and device identifiers not copied. Other providers currently expose only a generic receipt, not parsed diagnostics.']};
}
function main(argv){
  const [action,arg,...rest]=argv;
  if(action==='catalogue'&&!arg)return catalogue;
  if(action==='scan'&&arg)return scan(arg,rest);
  if(action==='doctor'&&!arg)return localDoctor();
  if(action==='import'&&arg&&rest.length===1){const p=rest[0];if(statSync(p).size>16*1024*1024)throw Error('Report too large');return importReport(arg,JSON.parse(readFileSync(p,'utf8')));}
  throw Error('Usage: suite catalogue | scan <trusted-path> [vale] [ruff] | doctor | import <provider-id> <report.json>');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{const r=main(process.argv.slice(2));console.log(JSON.stringify(r,null,2));if(r.results&&Object.values(r.results).some(v=>v.status==='error'))process.exitCode=2;}catch(e){console.error(e.message);process.exitCode=2;}}
