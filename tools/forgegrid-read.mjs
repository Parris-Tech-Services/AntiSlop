// Read-only, explicit coordinator URL and independently obtained public certificate.
import {get} from 'node:https';
import {X509Certificate} from 'node:crypto';
import {Buffer} from 'node:buffer';
import {readFileSync,statSync} from 'node:fs';
const fp=c=>c.fingerprint256.replaceAll(':','').toLowerCase();
export function validateForgeGridConfig(url,pem,expected){
  const u=new URL(url);
  if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Expected an HTTPS coordinator origin, no credentials or path');
  if(typeof expected!=='string'||!/^[0-9a-f]{64}$/i.test(expected))throw Error('Expected independently obtained SHA-256 fingerprint');
  const cert=new X509Certificate(pem);
  if(fp(cert)!==expected.toLowerCase())throw Error('Certificate fingerprint mismatch');
  return {origin:u.origin,cert,pem,expected:expected.toLowerCase()};
}
function read(config,path){
  return new Promise((resolve,reject)=>{
    const headers={Accept:'application/json'};
    if(config.adminToken)headers.Authorization='Basic '+Buffer.from('admin:'+config.adminToken).toString('base64');
    const r=get(config.origin+path,{ca:config.pem,rejectUnauthorized:true,checkServerIdentity:(_host,cert)=>{
      if(fp(new X509Certificate(cert.raw))!==config.expected)return Error('Coordinator certificate mismatch');
    },agent:false,headers},res=>{
      if(res.statusCode!==200){res.resume();reject(Error('Coordinator returned HTTP '+res.statusCode));return;}
      let size=0;const chunks=[];res.on('data',c=>{size+=c.length;if(size>2*1024*1024){r.destroy(Error('Coordinator response too large'));return;}chunks.push(c);});
      res.on('error',reject);res.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch{reject(Error('Invalid coordinator JSON'));}});
    });const deadline=setTimeout(()=>r.destroy(Error('Coordinator timeout')),5000);r.on('close',()=>clearTimeout(deadline));r.on('error',reject);
  });
}
export function readForgeGridLogin(path){
  const stat=statSync(path);
  if(!stat.isFile()||stat.size>8192)throw Error('Invalid ForgeGrid login file');
  if(process.platform!=='win32'&&((stat.mode&0o077)!==0||stat.uid!==process.getuid()))throw Error('ForgeGrid login file must be private and user-owned');
  const password=readFileSync(path,'utf8').match(/^Password:\s*([^\r\n]+)$/m)?.[1]?.trim();
  if(!password||password.length<16||password.length>512)throw Error('ForgeGrid login file has no valid password field');
  return password;
}
export async function forgeGridStatus(url,certFile,expected,adminToken){
  const config=validateForgeGridConfig(url,readFileSync(certFile),expected);
  if(adminToken!==undefined){if(typeof adminToken!=='string'||adminToken.length<16||adminToken.length>512)throw Error('Invalid local ForgeGrid admin token');config.adminToken=adminToken;}
  const status=await read(config,'/api/coordinator/status');
  if(status?.fingerprint?.toLowerCase()!==config.expected)throw Error('Coordinator status fingerprint mismatch');
  const workers=await read(config,'/api/workers');
  if(workers!==null&&!Array.isArray(workers))throw Error('Invalid worker list');
  const counts={online:0,offline:0,unknown:0};
  for(const w of workers??[]){if(!w||typeof w!=='object')throw Error('Invalid worker entry');const k=['online','offline'].includes(w.status)?w.status:'unknown';counts[k]++;}
  return {schema_version:1,kind:'provider-import',generated:new Date().toISOString(),provider:'forgegrid',summary:{status:'tls-pinned-observed',counts,totalWorkers:(workers??[]).length},limitations:['Coordinator-reported worker state, not independent proof of hardware or job execution. Only GET status/workers; no worker IDs, names, addresses or credentials retained.']};
}
