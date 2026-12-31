import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {MeshViewer} from "../web/lab/viewer.mjs";
import {assembly} from "../web/lab/assemblies.mjs";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
let fills=0,strokes=0,points=0;
const ctx={
  setTransform(){},fillRect(){},beginPath(){},closePath(){},
  moveTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++;},
  lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++;},
  fill(){fills++;},stroke(){strokes++;}
};
const handlers={};
const canvas={clientWidth:600,clientHeight:400,width:0,height:0,
  getContext(type){return type==="2d"?ctx:null;},addEventListener(name,fn){handlers[name]=fn;},setPointerCapture(){}};
globalThis.devicePixelRatio=1;
globalThis.ResizeObserver=class{observe(){}};
globalThis.fetch=async url=>{
  const bytes=readFileSync(resolve(root,url));
  return {ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};
};
const message={textContent:""},viewer=new MeshViewer(canvas,message);
await viewer.loadScene(assembly("P04R1").map(p=>({url:"models/P04R1/"+p.file,matrix:p.matrix})));
assert.match(message.textContent,/triangles.*software rendering/);
assert.ok(fills>0&&points>0&&viewer.count>0);
const before=fills;viewer.wire=true;viewer.draw();assert.equal(fills,before);assert.ok(strokes>0);
handlers.pointerdown({clientX:10,clientY:10,button:0,shiftKey:false,pointerId:1});
handlers.pointermove({clientX:45,clientY:20});handlers.pointerup({});
viewer.zoom(0.85);viewer.pan(5,3);viewer.reset();
console.log("OK: software STL rendering, assembly, wireframe and camera");
