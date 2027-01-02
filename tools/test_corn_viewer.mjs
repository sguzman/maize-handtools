// Exercise the GPU command path without requiring a browser in CI.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {performance} from "node:perf_hooks";
import {MaizeGPU} from "../web/corn/gpu.mjs";
import {matrix,transform,normals,sceneBounds,norm,cross,SoftwareMaize} from "../web/corn/mesh.mjs";

const geo=JSON.parse(readFileSync(new URL("../web/corn/geometry.json",import.meta.url)));
class RecordingGL {
  constructor(){
    for(const [i,k] of ["VERTEX_SHADER","FRAGMENT_SHADER","COMPILE_STATUS","LINK_STATUS","ARRAY_BUFFER",
      "ELEMENT_ARRAY_BUFFER","STATIC_DRAW","FLOAT","UNSIGNED_INT","LINES","TRIANGLES","CULL_FACE",
      "BACK","DEPTH_TEST","LEQUAL","COLOR_BUFFER_BIT","DEPTH_BUFFER_BIT"].entries())this[k]=i+1;
    this.draws=[];this.uniforms={};this.shaders={};this.uploads=0;
  }
  createShader(type){return {type};}
  shaderSource(s,src){s.src=src;this.shaders[s.type]=src;}
  compileShader(){} getShaderParameter(){return true;} deleteShader(){}
  createProgram(){return {};} attachShader(){} linkProgram(){} getProgramParameter(){return true;}
  getUniformLocation(_,name){return name;}
  createBuffer(){return {};} bindBuffer(target,buffer){
    if(target===this.ARRAY_BUFFER)this.array=buffer;
    else if(this.vao)this.vao.element=buffer;else this.element=buffer;
  }
  bufferData(target,data){
    (target===this.ARRAY_BUFFER?this.array:(this.vao?.element||this.element)).data=data;this.uploads++;
  }
  createVertexArray(){return {attrs:{}};} bindVertexArray(v){this.vao=v;}
  enableVertexAttribArray(){} vertexAttribPointer(loc,size,type,normalized,stride,offset){
    this.vao.attrs[loc]={buffer:this.array,size,stride,offset,divisor:0};
  }
  vertexAttribDivisor(loc,divisor){this.vao.attrs[loc].divisor=divisor;}
  deleteBuffer(){} deleteVertexArray(){} isContextLost(){return false;}
  viewport(){} clearColor(){} clear(){} enable(k){if(k===this.CULL_FACE)this.cull=true;} disable(k){if(k===this.CULL_FACE)this.cull=false;} depthFunc(){} useProgram(){} cullFace(){}
  uniform3fv(k,v){this.uniforms[k]=Array.from(v);} uniform2fv(k,v){this.uniforms[k]=Array.from(v);}
  uniform1f(k,v){this.uniforms[k]=v;}
  drawElementsInstanced(mode,count,type,offset,instances){
    assert.ok(this.vao.element.data.length>=count);
    assert.equal(this.vao.attrs[10].divisor,1);
    assert.ok(this.vao.attrs[10].buffer.data.length>=instances*31);
    this.draws.push({mode,count,instances,vao:this.vao,cull:this.cull});
  }
}
globalThis.devicePixelRatio=2;
const gl=new RecordingGL(),canvas={clientWidth:900,clientHeight:550,width:0,height:0,getContext:()=>gl};
const gpu=new MaizeGPU(canvas);
const yaw=-1.12,pitch=.27,roll=.70;
const z=norm([Math.cos(pitch)*Math.cos(yaw),Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch)]);
const r=norm(cross([0,0,1],z)),u=cross(z,r),c=Math.cos(roll),s=Math.sin(roll);
const camera={right:r.map((v,i)=>v*c+u[i]*s),up:u.map((v,i)=>v*c-r[i]*s),z,distance:2.65,pan:[0,0]};
let maxCalls=0,maxTriangles=0;
for(const [stage,views] of Object.entries(geo.scenes))for(const [view,items] of Object.entries(views)){
  const bounds=sceneBounds(geo,items);assert.ok(bounds.scale>0&&Number.isFinite(bounds.scale));
  gpu.load(geo,items);gl.draws=[];const uploads=gl.uploads;
  gpu.draw(camera,[0,0,0],false);
  assert.equal(gl.uploads,uploads,"Orbit must not upload geometry");
  assert.equal(gl.draws.reduce((n,d)=>n+d.instances,0),items.length,stage+view);
  maxCalls=Math.max(maxCalls,gl.draws.length);
  maxTriangles=Math.max(maxTriangles,gl.draws.reduce((n,d)=>n+d.count*d.instances/3,0));
  gpu.draw(camera,[1,0,0],true);assert.equal(gl.uploads,uploads);
}
for(const mesh of Object.values(geo.meshes)){
  for(const n of normals(mesh))assert.ok(n.every(Number.isFinite));
}
assert.ok(geo.lod.kernel.f.length<geo.meshes.kernelHi.f.length/5);
const it=geo.scenes.M00.overview[2],m=matrix(it);
assert.deepEqual(transform([0,0,0],it),[m[12],m[13],m[14]]);
assert.ok(maxCalls<12,"Repeated kernels should be instanced");
gpu.load(geo,geo.scenes.M05.overview);gl.draws=[];
const start=performance.now();
for(let i=0;i<100;i++)gpu.draw(camera,[0,0,0],false);
const elapsed=performance.now()-start;
if(process.env.MAIZE_GL_CAPTURE){
  const [stage,view]=(process.env.MAIZE_GL_STAGE||"M05:overview").split(":");
  gpu.load(geo,geo.scenes[stage][view]);gl.draws=[];gpu.draw(camera,[0,0,0],false);
  const draws=gl.draws.map(d=>({count:d.count,instances:d.instances,cull:d.cull,indices:Array.from(d.vao.element.data),
    attrs:Object.fromEntries(Object.entries(d.vao.attrs).map(([k,a])=>[k,{size:a.size,stride:a.stride,
      offset:a.offset,divisor:a.divisor,data:Array.from(a.buffer.data)}]))}));
  writeFileSync(process.env.MAIZE_GL_CAPTURE,JSON.stringify({shaders:gl.shaders,uniforms:gl.uniforms,draws,
    width:canvas.width,height:canvas.height}));
}
// Smoke-test the no-WebGL path, including its inexpensive kernel silhouettes.
let fills=0,gradients=0;
const context=new Proxy({},{
  get:(_,key)=>key==="createLinearGradient"||key==="createRadialGradient"
    ?()=>{gradients++;return {addColorStop(){}};}
    :key==="fill"?()=>{fills++;}:()=>{},
  set:()=>true
});
const fallback=new SoftwareMaize({clientWidth:700,clientHeight:400,getContext:()=>context});
for(const [stage,view] of [["M00","overview"],["M05","overview"],["M06","detail"],["M12","overview"]]){
  fallback.load(geo,geo.scenes[stage][view]);fallback.draw(camera,[0,0,0],false);
}
assert.ok(fills>0&&gradients>100,"Software rendering should draw shaded kernel silhouettes");
assert.ok(fills<5000,"Fallback should avoid drawing every kernel triangle");
console.log(`OK: GPU instancing across all views, max ${maxCalls} draws / ${maxTriangles} triangles, 100 recorded frames in ${elapsed.toFixed(1)} ms`);
