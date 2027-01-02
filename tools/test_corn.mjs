import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {studies,sources} from "../web/corn/studies.mjs";
import {evaluate,curve} from "../web/corn/physics.mjs";
import {transform,exportOBJ,buildMesh} from "../web/corn/mesh.mjs";

const geometry=JSON.parse(readFileSync(new URL("../web/corn/geometry.json",import.meta.url)));
const defaults=id=>Object.fromEntries(studies.find(s=>s.id===id).fields.map(f=>[f.key,f.value]));
const run=(id,overrides={},t=1)=>evaluate(id,{...defaults(id),...overrides},t);
const metric=(r,name)=>r.metrics.find(m=>m.label===name).value;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(a),Math.abs(b)),a+" ≠ "+b);
assert.equal(studies.length,15);
assert.equal(new Set(studies.map(s=>s.id)).size,15);
for(const [name,mesh] of Object.entries(geometry.meshes)){
  assert.ok(mesh.v.length&&mesh.f.length,name);
  for(const v of mesh.v)assert.ok(v.length===3&&v.every(Number.isFinite),name);
  for(const f of mesh.f)assert.ok(f.length===3&&f.every(i=>Number.isInteger(i)&&i>=0&&i<mesh.v.length),name);
}
for(const s of studies){
  assert.ok(s.sources.every(k=>sources[k]?.url),s.id);
  assert.ok(geometry.scenes[s.id],s.id);
  for(const f of s.fields) {
    if(f.options)assert.ok(f.options.some(x=>x[0]===f.value),s.id+" "+f.key);
    else assert.ok(f.min<=f.value&&f.value<=f.max&&f.step>0,s.id+" "+f.key);
  }
  for(const [view,items] of Object.entries(geometry.scenes[s.id])){
    assert.ok(items.length,s.id+" "+view);
    for(const item of items){
      assert.ok(geometry.meshes[item.shape],item.shape);
      assert.ok(transform([0,0,0],item).every(Number.isFinite));
      assert.ok(item.s.every(x=>x>0));
    }
  }
  const p=defaults(s.id);
  for(const r of curve(s.id,p,20)){
    assert.ok(Number.isFinite(r.x)&&Number.isFinite(r.y),s.id);
    for(const m of r.metrics)if(typeof m.value==="number")assert.ok(Number.isFinite(m.value),s.id+" "+m.label);
  }
  for(const f of s.fields.filter(f=>!f.options)){
    for(const value of [f.min,f.max]){
      const r=run(s.id,{[f.key]:value});
      assert.ok(Number.isFinite(r.x)&&Number.isFinite(r.y),s.id+" "+f.key);
    }
  }
}
assert.match(run("M06").status,/slips/);
assert.match(run("M06",{normal:40}).status,/attachment failure/);
assert.match(run("M06",{normal:100,contact:1}).status,/Compression/);
assert.match(run("M06",{hand:0}).status,/slips/);
assert.notEqual(metric(run("M06",{direction:"pull"}),"Assumed attachment failure force"),
  metric(run("M06",{direction:"side"}),"Assumed attachment failure force"));
const dry=run("M05"),wet=run("M05",{initial:10,equilibrium:25});
assert.ok(metric(dry,"Water change")<0&&metric(wet,"Water change")>0);
const rinse=run("M10");
close(metric(rinse,"Retained soluble material")+metric(rinse,"Solute discharged"),defaults("M10").solute);
close(metric(rinse,"Remaining grain dry solids")+metric(rinse,"Grain solids lost"),defaults("M10").solids);
const cold=run("M09",{temperature:60}),hot=run("M09",{temperature:100});
assert.ok(metric(hot,"Mean moisture")>metric(cold,"Mean moisture"));
assert.ok(metric(run("M10",{temperature:90}),"Steep moisture proxy")>
  metric(run("M10",{temperature:15}),"Steep moisture proxy"));
close(metric(run("M06",{arm:4}),"Assumed attachment failure force"),5.105738886742208);
const mix=run("M12");
assert.ok(metric(run("M12",{viscosity:10}),"Peak torque proxy")>metric(mix,"Peak torque proxy"));
close(metric(mix,"Bulk moisture"),defaults("M12").target);
const waste=run("M14");close(metric(waste,"Total accounted mass"),defaults("M14").mass+defaults("M14").water);
const scene=geometry.scenes.M06.detail,mesh=buildMesh(geometry,scene),obj=exportOBJ(geometry,scene);
assert.ok(mesh.faces.length>0&&obj.includes("o root_")&&obj.includes("\nf "));
console.log("OK: 15 corn studies, meshes, parameter boundaries, attachment limits and mass balances");
