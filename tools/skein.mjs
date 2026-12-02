// Build the pinned TypeScript sources into a disposable ESM directory; never modify vendor.
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {stripTypeScriptTypes} from 'node:module';
export async function runSkein(text){
  const source=fileURLToPath(new URL('../vendor/skein/src/',import.meta.url));
  const dir=mkdtempSync(join(tmpdir(),'antislop-skein-'));
  try{
    writeFileSync(join(dir,'package.json'),'{"type":"module"}');
    for(const sub of ['engine','rules']){
      mkdirSync(join(dir,sub));for(const name of readdirSync(join(source,sub)).filter(n=>n.endsWith('.ts'))){
        writeFileSync(join(dir,sub,name.replace(/\.ts$/,'.js')),stripTypeScriptTypes(readFileSync(join(source,sub,name),'utf8'),{mode:'transform'}));
      }
    }
    const {lint}=await import(pathToFileURL(join(dir,'engine/engine.js')).href);
    const {resolveConfig}=await import(pathToFileURL(join(dir,'engine/config.js')).href);
    return lint(text,resolveConfig({preset:'default'}),{maxIssues:500});
  }finally{rmSync(dir,{recursive:true,force:true});}
}
if(process.argv[2])console.log(JSON.stringify(await runSkein(readFileSync(process.argv[2],'utf8'))));
