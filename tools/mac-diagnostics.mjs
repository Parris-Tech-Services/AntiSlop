// Read-only, bounded macOS probes. Reports are private; never upload raw output.
import {spawnSync} from 'node:child_process';
import os from 'node:os';
export function probe(cmd,args,{timeout=5000,json=false,run=spawnSync,accepted=[0]}={}){
  const r=run(cmd,args,{encoding:'utf8',timeout,maxBuffer:1024*1024,shell:false,windowsHide:true,env:{PATH:'/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin',HOME:os.homedir(),LC_ALL:'C',NO_COLOR:'1'}});
  if(r.error)return {status:r.error.code==='ENOENT'?'unavailable':'unknown',reason:r.error.code??'execution failed'};
  if(!accepted.includes(r.status))return {status:'unknown',reason:'probe returned nonzero',exit:r.status};
  if(!json)return {status:'observed',output:String(r.stdout??'').trim()};
  try{const report=JSON.parse(r.stdout);if(!report||typeof report!=='object'||Array.isArray(report))throw Error();return {status:'observed',report,exit:r.status};}
  catch{return {status:'unknown',reason:'invalid JSON'};}
}
export function macDiagnostics({full=false,run=spawnSync}={}){
  const results={};
  const probes=[
    ['model','/usr/sbin/sysctl',['-n','hw.model']],
    ['memoryPressure','/usr/bin/memory_pressure',['-Q']],
    ['swap','/usr/sbin/sysctl',['vm.swapusage']],
    ['vmStats','/usr/bin/vm_stat',[]],
    ['diskUsage','/bin/df',['-h','/','/System/Volumes/Data']],
    ['bootDisk','/usr/sbin/diskutil',['info','/']],
    ['physicalDisks','/usr/sbin/diskutil',['list','physical']],
    ['diskActivity','/usr/sbin/iostat',['-d','-w','1','-c','2']],
    ['thermal','/usr/bin/pmset',['-g','therm']],
    ['processes','/bin/ps',['-A','-o','pid,pcpu,rss,comm','-r']],
  ];
  for(const [id,cmd,args] of probes)results[id]=probe(cmd,args,{run});
  if(results.processes.status==='observed')results.processes.output=results.processes.output.split('\n').slice(0,16).join('\n');
  if(full){
    // Opt-in upstream health check only. No clean, fix, benchmark, sudo or installation.
    results.machineDoctor=probe('mdoctor',['check','--json'],{run,timeout:90000,json:true,accepted:[0,1,2]});
    results.smartDevices=probe('smartctl',['--scan'],{run,timeout:10000});
    if(results.smartDevices.status==='observed'){
      const devices=new Map();
      for(const line of results.smartDevices.output.split('\n')){
        const match=line.match(/^(\/dev\/disk\d+|IOService:\/[A-Za-z0-9_@,./:+-]+)(?:\s+-d\s+([A-Za-z0-9_,+-]+))?(?=\s|$)/);
        if(match&&!devices.has(match[1]))devices.set(match[1],match[2]);
      }
      let index=0;
      for(const [device,type] of [...devices].slice(0,4)){
        const p=probe('smartctl',['-a','-j',...(type?['-d',type]:[]),device],{run,timeout:10000,json:true,accepted:Array.from({length:256},(_,i)=>i)});
        if(p.status==='observed'&&!p.report.smart_status)p.status='unknown';
        results['smart-'+(device.startsWith('/dev/')?device.split('/').pop():'io-'+(++index))]=p;
      }
      if(!devices.size)results.smartDevices={...results.smartDevices,status:'unknown',reason:'No supported device identifiers found'};
    }
  }else{
    results.machineDoctor={status:'skipped',reason:'Explicit doctor --full only'};
    results.smartDevices={status:'skipped',reason:'Explicit doctor --full only'};
  }
  return results;
}
