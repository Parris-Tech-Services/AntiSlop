import test from 'node:test';
import assert from 'node:assert/strict';
import {macDiagnostics,probe} from '../tools/mac-diagnostics.mjs';
test('quick probes are read-only, bounded, and skip optional tools',()=>{
  const calls=[];const r=macDiagnostics({run:(cmd,args,opt)=>{calls.push({cmd,args,opt});return {status:0,stdout:'fixture\n'};}});
  assert.equal(r.memoryPressure.status,'observed');
  assert.equal(r.machineDoctor.status,'skipped');
  assert.equal(calls.length,10);
  assert.ok(calls.every(c=>c.opt.timeout===5000&&c.opt.shell===false));
  assert.ok(calls.every(c=>!c.args.includes('sudo')&&!c.args.includes('clean')));
});
test('full uses check only, handles absent SMART access and avoids shell injection',()=>{
  const calls=[];const r=macDiagnostics({full:true,run:(cmd,args)=>{calls.push([cmd,args]);if(cmd==='mdoctor')return {status:1,stdout:'{"score":42}'};
    if(cmd==='smartctl'&&args[0]==='--scan')return {status:0,stdout:'/dev/disk2 -d sat\n/dev/disk2 -d sat\n/dev/evil ; touch /tmp/x\n'};
    if(cmd==='smartctl')return {status:2,stdout:'{"messages":[]}'};
    return {status:0,stdout:'fixture'};
  }});
  assert.equal(r.machineDoctor.report.score,42);
  assert.equal(r['smart-disk2'].status,'unknown');
  assert.deepEqual(calls.filter(c=>c[0]==='smartctl').map(c=>c[1]),[['--scan'],['-a','-j','-d','sat','/dev/disk2']]);
  assert.deepEqual(calls.find(c=>c[0]==='mdoctor')[1],['check','--json']);
});
test('missing, timeout and invalid JSON are not healthy',()=>{
  assert.equal(probe('x',[],{run:()=>({error:{code:'ENOENT'}})}).status,'unavailable');
  assert.equal(probe('x',[],{run:()=>({error:{code:'ETIMEDOUT'}})}).status,'unknown');
  assert.equal(probe('x',[],{json:true,run:()=>({status:0,stdout:'oops'})}).status,'unknown');
});

test('Intel macOS IOService paths use the smartctl scan device type',()=>{
 const calls=[];
 const r=macDiagnostics({full:true,run:(cmd,args)=>{
  calls.push([cmd,args]);
  if(cmd==='smartctl'&&args[0]==='--scan')return {status:0,stdout:'IOService:/AppleACPIPlatformExpert/PCI0@0/SSD0@0 -d ata # ATA device\nIOService:/AppleACPIPlatformExpert/PCI0@0/IONVMeBlockStorageDevice@1 -d nvme # NVMe device'};
  if(cmd==='smartctl')return {status:0,stdout:'{"smart_status":{"passed":true}}'};
  if(cmd==='mdoctor')return {error:{code:'ENOENT'}};
  return {status:0,stdout:'fixture'};
 }});
 assert.equal(r['smart-io-1'].report.smart_status.passed,true);
 assert.equal(r['smart-io-2'].report.smart_status.passed,true);
 assert.deepEqual(calls.filter(c=>c[0]==='smartctl').slice(1).map(c=>c[1]),[
 ['-a','-j','-d','ata','IOService:/AppleACPIPlatformExpert/PCI0@0/SSD0@0'],
 ['-a','-j','-d','nvme','IOService:/AppleACPIPlatformExpert/PCI0@0/IONVMeBlockStorageDevice@1']]);
});
