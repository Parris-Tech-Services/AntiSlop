#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {readFileSync,statSync,realpathSync,existsSync,mkdtempSync,writeFileSync,rmSync,openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {resolve,extname,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import os from 'node:os';
import {macDiagnostics} from './mac-diagnostics.mjs';
import {get} from 'node:http';
import {forgeGridStatus,readForgeGridLogin} from './forgegrid-read.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export const catalogue=JSON.parse(readFileSync(new URL('../integrations/catalogue.json',import.meta.url),'utf8'));
const file=p=>resolve(root,p);
const now=()=>new Date().toISOString();
const env=()=>Object.fromEntries(Object.entries(process.env).filter(([k])=>['PATH','PATHEXT','SYSTEMROOT','WINDIR','HOME','USERPROFILE','TEMP','TMP','TMPDIR','LANG','LC_ALL'].includes(k.toUpperCase())));
function invoke(cmd,args,{cwd=root,accepted=[0],timeout=60000,extraEnv={}}={}){
  const r=spawnSync(cmd,args,{cwd,env:{...env(),...extraEnv},encoding:'utf8',timeout,maxBuffer:16*1024*1024,windowsHide:true,shell:false});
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
  results.skein=prose?invoke(process.execPath,[file('tools/skein.mjs'),p],{accepted:[0]}):skip('Select a single Markdown or text file');
  const python=process.platform==='win32'?'python':'python3';
  // Upstream display_path uses os.path.relpath; Windows cannot relativise across drives.
  // Run from the selected target's own volume, retaining upstream source byte-for-byte.
  const designBase=st.isDirectory()?p:dirname(p);
  results['design-antislop']=invoke(python,['-I','-X','utf8',file('vendor/design-antislop/slopcheck'),p,'--json'],{accepted:[0,1,2],cwd:designBase});
  if(results['design-antislop'].status==='observed')results['design-antislop'].reportBase=designBase;
  if(results['design-antislop'].report?.scanned===0)results['design-antislop']={status:'skipped',reason:'No eligible design/code/copy files'};
  for(const id of optional){
    if(id==='vale')results.vale=invoke('vale',['--output=JSON',p],{accepted:[0,1]});
    else if(id==='dislop'){
      if(!st.isFile()||!/\.(md|txt|html?|svg)$/i.test(p))results.dislop=skip('Select one supported text or web file');
      else{
        const temp=mkdtempSync(join(os.tmpdir(),'antislop-dislop-'));
        try{
          if(st.size>2*1024*1024)throw Error('Dislop input exceeds 2 MiB');
          const draft=join(temp,'draft'+extname(p));writeFileSync(draft,readFileSync(p));
          const entry=process.env.ANTISLOP_DISLOP_ENTRY;
          const cmd=entry?process.execPath:'dislop';
          const args=[...(entry?[resolve(entry)]:[]),'check',draft,'--no-llm','--engine','off','--format','json'];
          results.dislop=invoke(cmd,args,{cwd:temp,accepted:[0,1],extraEnv:{HOME:temp,USERPROFILE:temp,DISLOP_CONFIG_DIR:temp,DISLOP_WORKLOG:'0'}});
          if(results.dislop.status==='observed'){
            const raw=results.dislop.report;
            const docs=Array.isArray(raw)?raw:raw&&typeof raw==='object'?[raw]:[];
            if(!docs.length)results.dislop={status:'skipped',reason:'No reportable documents'};
            else if(!docs.every(d=>d&&typeof d==='object'&&d.summary&&typeof d.summary==='object'))results.dislop={status:'error',reason:'Unexpected Dislop report schema'};
            else results.dislop.report=docs;
          }
        }finally{rmSync(temp,{recursive:true,force:true});}
      }
    }
    else if(id==='defluff')results.defluff=prose?invoke('defluff',['lint',p,'--json','--no-project-overlay'],{accepted:[0,1]}):skip('Select a single prose file');
    else if(id==='ruff')results.ruff=invoke('ruff',['check','--output-format=json',p],{accepted:[0,1]});
    else throw Error('Unsupported optional CLI: '+id);
  }
  return {schema_version:1,kind:'quality-suite',generated:now(),results,limitations:['Independent scores; no aggregate grade. Advisory only. Raw findings may contain excerpts; keep report private. Run only on trusted local files. Optional tools use project configuration.']};
}
export function localDoctor({full=false}={}){
  const platform=os.platform();const results={system:{status:'observed',platform,release:os.release(),architecture:os.arch(),logicalCpus:os.cpus().length,totalMemoryBytes:os.totalmem(),freeMemoryBytes:os.freemem(),uptimeSeconds:os.uptime()}};
  if(platform==='darwin'){
    for(const [id,cmd,args] of [['version','/usr/bin/sw_vers',[]],['filevault','/usr/bin/fdesetup',['status']],['sip','/usr/bin/csrutil',['status']]]){
      const r=spawnSync(cmd,args,{encoding:'utf8',env:env(),timeout:5000,maxBuffer:32768,shell:false});
      results[id]=r.status===0?{status:'observed',output:r.stdout.trim()}:{status:'unknown',reason:r.error?.code??'not readable'};
    }
  }
  if(platform==='darwin')Object.assign(results,macDiagnostics({full}));
  return {schema_version:1,kind:'local-doctor',generated:now(),results,limitations:['Observed diagnostics are not a full health verdict. No elevation, updates, repairs or remote execution. Raw results are private. macOS probes need validation on real hardware.']};
}
export function importReport(id,data){
  const entry=catalogue.tools.find(t=>t.id===id);if(!entry||!['report-import','handoff','built-in-basic'].includes(entry.status))throw Error('Unknown report provider');
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Expected JSON object');
  let summary={status:'unverified-import',keys:Object.keys(data).length};
  if(id==='fedora-doctor'){
    if(data.schema_version!==1||!data.metadata||!Array.isArray(data.findings)||!data.counts||!data.checks||!['quick','full','deep'].includes(data.metadata.mode))throw Error('Unsupported Fedora Doctor report shape');
    const counts={};for(const k of ['critical','warning','info']){const n=data.counts[k];if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid count');counts[k]=n;}
    const timestamp=typeof data.metadata.generated==='string'?Date.parse(data.metadata.generated):NaN;
    summary={...summary,mode:data.metadata.mode,counts,findings:data.findings.length,checkCount:Object.keys(data.checks).length,sourceGenerated:Number.isFinite(timestamp)?new Date(timestamp).toISOString():null};
  }
  if(id==='windows-doctor'){
    const getField=(obj,key)=>obj?.[key]??obj?.[key[0].toLowerCase()+key.slice(1)];
    const schema=getField(data,'SchemaVersion'),findings=getField(data,'Findings'),coverage=getField(data,'Coverage');
    if(!['1.0','2.0'].includes(schema)||!Array.isArray(findings)||!coverage||typeof coverage!=='object')throw Error('Unsupported Windows Doctor full report');
    const counts={critical:0,high:0,medium:0,low:0,info:0,unknown:0};
    for(const f of findings){const level=String(getField(f,'Severity')??'').toLowerCase();counts[Object.hasOwn(counts,level)?level:'unknown']++;}
    const pct=getField(coverage,'Percent');
    summary={...summary,sourceSchema:schema,counts,findings:findings.length,coveragePercent:typeof pct==='number'&&Number.isFinite(pct)&&pct>=0&&pct<=100?pct:null};
  }
  if(id==='autopatch'){
    const classes=['windows','macos','linux','android','ios'],states=['pass','fail','unknown'],severities=['critical','high','medium','low','info'];
    if(data.schema_version!==1||!classes.includes(data.device?.class)||!Array.isArray(data.checks)||!data.updates||typeof data.updates!=='object')throw Error('Unsupported AutoPatch status');
    const counts={pass:0,fail:0,unknown:0};let total=0,earned=0,measured=0;const weights={critical:5,high:3,medium:2,low:1,info:0};
    const seen=new Set();
    for(const c of data.checks){if(!c||typeof c.id!=='string'||!c.id||seen.has(c.id)||!states.includes(c.state)||!severities.includes(c.severity))throw Error('Invalid or duplicate AutoPatch check');seen.add(c.id);counts[c.state]++;const w=weights[c.severity];total+=w;if(c.state==='pass')earned+=w;if(c.state!=='unknown')measured+=w;}
    const intOrNull=n=>Number.isSafeInteger(n)&&n>=0?n:null;
    summary={...summary,deviceClass:data.device.class,counts,postureScore:total&&measured?Math.round(100*earned/total):null,pendingSecurity:intOrNull(data.updates.pending_security),pendingTotal:intOrNull(data.updates.pending_total),rebootRequired:typeof data.updates.reboot_required==='boolean'?data.updates.reboot_required:null,patchAuthority:'not granted'};
  }
  return {schema_version:1,kind:'provider-import',generated:now(),provider:id,summary,limitations:['Local user-supplied report; authenticity, freshness and completeness not verified. Raw logs and device identifiers not copied. Providers without typed parsers expose only a generic receipt, not parsed diagnostics.']};
}
// Fixed-path loopback GET only. No redirects, remote hosts, POST, cookies or credentials.
export function readAutoPatch(endpoint='http://127.0.0.1:8765/status.json'){
  const url=new URL(endpoint);
  if(url.protocol!=='http:'||url.hostname!=='127.0.0.1'||url.username||url.password||url.pathname!=='/status.json'||url.search||url.hash)throw Error('AutoPatch endpoint must be the loopback status URL');
  return new Promise((resolve,reject)=>{
    const request=get(url,{headers:{Accept:'application/json'},agent:false},res=>{
      if(res.statusCode!==200){res.resume();reject(Error('AutoPatch status not available'));return;}
      const chunks=[];let size=0;res.on('data',chunk=>{size+=chunk.length;if(size>2*1024*1024){request.destroy(Error('AutoPatch status too large'));return;}chunks.push(chunk);});
      res.on('error',reject);res.on('end',()=>{try{resolve(importReport('autopatch',JSON.parse(Buffer.concat(chunks).toString('utf8'))));}catch(e){reject(e);}});
    });
    const deadline=setTimeout(()=>request.destroy(Error('AutoPatch loopback request timed out')),5000);request.on('close',()=>clearTimeout(deadline));request.on('error',reject);
  });
}
// Bounded local file read; raw evidence never leaves this process.
export function importReportFile(id,path){
  const max=(id==='fedora-doctor'?64:16)*1024*1024;
  const fd=openSync(path,constants.O_RDONLY | (constants.O_NONBLOCK??0));
  try{
    const stat=fstatSync(fd);
    if(!stat.isFile()||stat.size>max)throw Error('Report must be a regular file within the provider size limit');
    const buffer=Buffer.alloc(stat.size+1);let offset=0;
    while(offset<buffer.length){const n=readSync(fd,buffer,offset,buffer.length-offset,null);if(!n)break;offset+=n;}
    if(offset!==stat.size||fstatSync(fd).mtimeMs!==stat.mtimeMs)throw Error('Report changed while reading; retry with a completed export');
    let data;
    try{data=JSON.parse(buffer.subarray(0,offset).toString('utf8').replace(/^\uFEFF/,''));}catch{throw Error('Invalid report JSON');}
    return importReport(id,data);
  }finally{closeSync(fd);}
}
async function main(argv){
  const [action,arg,...rest]=argv;
  if(action==='catalogue'&&!arg)return catalogue;
  if(action==='scan'&&arg)return scan(arg,rest);
  if(action==='doctor'&&(!arg||arg==='--full')&&!rest.length)return localDoctor({full:arg==='--full'});
  if(action==='autopatch'&&!arg)return readAutoPatch();
  if(action==='forgegrid'&&arg&&[2,3].includes(rest.length))return forgeGridStatus(arg,rest[0],rest[1],rest[2]?readForgeGridLogin(rest[2]):undefined);
  if(action==='import'&&arg&&rest.length===1)return importReportFile(arg,rest[0]);
  throw Error('Usage: suite catalogue | scan <trusted-path> [vale] [ruff] [defluff] [dislop] | doctor [--full] | autopatch | forgegrid <https-origin> <cert.pem> <sha256> [private-login-file] | import <provider-id> <report.json>');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{const r=await main(process.argv.slice(2));console.log(JSON.stringify(r,null,2));if(r.results&&Object.values(r.results).some(v=>v.status==='error'))process.exitCode=2;}catch(e){console.error(e.message);process.exitCode=2;}}
