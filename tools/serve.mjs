import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {localDoctor,readAutoPatch} from './suite.mjs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const html=readFileSync(new URL('../dashboard/index.html',import.meta.url));
export function createDashboard({doctor=localDoctor,autopatch=readAutoPatch}={}){
  const server=createServer(async(req,res)=>{
    const host='127.0.0.1:'+server.address().port;
    const reply=(code,body,type='application/json; charset=utf-8')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"});res.end(type.startsWith('application/json')?JSON.stringify(body):body);};
    if(req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host||req.headers['sec-fetch-site']==='cross-site')return reply(403,{error:'Local origin required'});
    if(req.method!=='GET')return reply(405,{error:'Read-only server'});
    if(req.url==='/')return reply(200,html,'text/html; charset=utf-8');
    if(!['/api/doctor','/api/autopatch'].includes(req.url))return reply(404,{error:'Not found'});
    if(req.headers['x-antislop-local']!=='1')return reply(403,{error:'Explicit dashboard request required'});
    try{return reply(200,await(req.url==='/api/doctor'?doctor():autopatch()));}catch{return reply(503,{error:'Provider unavailable; run the local upstream app and retry'});}
  });return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const port=process.argv[2]===undefined?8787:Number(process.argv[2]);if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid port');
  const s=createDashboard();s.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+s.address().port));
}
