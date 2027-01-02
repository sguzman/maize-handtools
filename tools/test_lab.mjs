import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {simulate,sweep,grid,parameters} from "../web/lab/engine.mjs";
import {assembly} from "../web/lab/assemblies.mjs";
import {parseSTL} from "../web/lab/viewer.mjs";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const specs=JSON.parse(readFileSync(resolve(root,"web/lab/specs.json"),"utf8"));
const spec=id=>{const s=specs.find(x=>x.id===id);assert.ok(s,id);return s;};
const run=(id,p={})=>simulate(spec(id),p,1701).final;
const status=(id,p,want)=>assert.equal(run(id,p).status,want,id+" "+JSON.stringify(p));
function finite(x){
  if(typeof x==="number")assert.ok(Number.isFinite(x),String(x));
  else if(x&&typeof x==="object")for(const v of Object.values(x))finite(v);
}
assert.equal(specs.length,19);
assert.equal(new Set(specs.map(s=>s.id)).size,19);
let meshes=0,triangles=0,failures=0;
for(const s of specs){
  assert.ok(s.dt>0&&s.duration>0&&s.params.some(p=>p.key===s.sweep),s.id);
  for(const p of s.params){
    assert.ok(p.min<=p.value&&p.value<=p.max&&p.step>0,s.id+" "+p.key);
    assert.ok(Math.abs((p.value-p.min)/p.step-Math.round((p.value-p.min)/p.step))<1e-6,s.id+" slider "+p.key);
  }
  const a=simulate(s),b=simulate(s);
  assert.deepEqual(a,b,s.id+" deterministic");finite(a);
  if(s.id==="P04")assert.equal(a.final.status,"failed","P04 baseline exposes insufficient local traction");
  else assert.equal(a.final.status,"complete",s.id+" baseline");
  assert.ok(a.trace.length>1&&a.trace.length<=363,s.id+" trace length");
  for(let i=0;i<a.trace.length;i++){
    const t=a.trace[i];assert.ok(t.progress>=0&&t.progress<=1,s.id+" progress");
    if(i)assert.ok(t.t>=a.trace[i-1].t,s.id+" time order");
  }
  const rows=sweep(s);assert.equal(rows.length,9);finite(rows);
  failures+=rows.filter(r=>r.status!=="complete").length;
  if(s.id==="M00")continue;
  const files=readdirSync(resolve(root,"models",s.id)).filter(x=>x.endsWith(".stl")).sort();
  assert.deepEqual(s.parts,files,s.id+" register meshes");
  const parts=assembly(s.id);assert.ok(parts.length,s.id+" assembly");
  assert.deepEqual([...new Set(parts.map(p=>p.file))].sort(),files,s.id+" assembly coverage");
  for(const p of parts){assert.equal(p.matrix.length,16);finite(p.matrix);}
  for(const f of files){
    const buf=readFileSync(resolve(root,"models",s.id,f));
    const mesh=parseSTL(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
    assert.ok(mesh.triangles>0&&mesh.size.every(x=>x>=0),s.id+"/"+f);
    assert.ok(mesh.pos.every(Number.isFinite)&&mesh.normal.every(Number.isFinite));
    meshes++;triangles+=mesh.triangles;
  }
}
assert.ok(failures>0,"Stress sweeps should expose limits");
const matrix=grid(spec("P04"),{},1701,"diam","mu");
assert.equal(matrix.rows.length,5);assert.ok(matrix.rows.every(r=>r.length===5));
assert.ok(matrix.rows.flat().some(r=>r.status==="failed"));
assert.deepEqual(matrix,grid(spec("P04"),{},1701,"diam","mu"));
assert.throws(()=>grid(spec("P04"),{},1701,"diam","diam"));
status("P01",{mu:0.1},"failed");
status("P02",{load:100,hand:5},"failed");
status("P03",{normal:200},"failed");status("P03",{rate:0.001},"failed");
status("P04",{shear:30},"failed");status("P04",{diam:30},"failed");status("P04",{diam:55},"failed");
status("P04R1",{diam:30},"complete");status("P04R1",{diam:38},"failed");
status("P04R1",{rpm:0},"failed");status("P04R1",{torque:0},"failed");
status("P04R1",{core:30},"failed");status("P04R1",{shear:20},"failed");
status("P04R1",{crush:5},"failed");
status("P05",{load:100,allow:10},"failed");status("P06",{squeeze:5},"failed");
status("P07",{mass:30,normal:10},"failed");
status("P09",{initial:28,equilibrium:20,target:14},"incomplete");
status("P09",{mass:20,E:2000,deflect:0.5},"failed");
status("P10",{fine:8,coarse:5},"failed");
status("P11",{moisture:35},"failed");
status("P12",{small:90},"failed");status("P12",{water:8},"failed");
status("P13",{block:100},"failed");status("P13",{pan:0.5},"failed");
status("P13",{load:15},"failed");
status("P14",{energy:80},"failed");status("P14",{allow:2,hand:120,radius:200},"failed");
status("P15",{aim:70},"failed");
status("P16",{target:75,tol:1},"failed");
status("P17",{waste:20,capacity:1},"failed");
assert.throws(()=>parameters(spec("P04"),{diam:999}),RangeError);
const shell=run("P04R1").metrics;
assert.ok(Math.abs(shell["Recovered kernel mass (g)"]+shell["Residual kernel mass (g)"]-160)<1e-8,"kernel mass balance");
const d=run("P09"),m=d.metrics;
assert.ok(Math.abs(m["Water removed (kg)"]+m["Dry solids (kg)"]/(1-m["Moisture wet basis (%)"]/100)-5)<1e-8,"dry mass balance");
const screen=run("P10").metrics;
assert.ok(screen["Sound grain retained (kg)"]+screen["Sound grain outside product (kg)"]<=5+1e-9);
for(const id of ["P01","P02","P03","P04","P04R1","P05","P06","P09","P11","P12","P13","P14","P15","P17"]){
  const s=spec(id),a=simulate(s).final,b=simulate({...s,dt:s.dt/2}).final;
  assert.equal(a.status,b.status,id+" step refinement");
  assert.ok(Math.abs(a.t-b.t)<=Math.max(2*s.dt,0.03),id+" time convergence "+a.t+" / "+b.t);
}
console.log(`OK: ${specs.length} models, ${meshes} STL meshes, ${triangles} triangles, ${failures} non-complete sweep cases`);
