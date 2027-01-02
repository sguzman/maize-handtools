// Geometry, transforms and a low-detail software fallback for the maize viewer.
import { MaizeGPU } from "./gpu.mjs";

const colors={
  kernel:[235,226,204],cob:[184,146,105],root:[176,142,102],husk:[142,156,103],
  dryHusk:[180,157,111],silk:[151,119,78],stalk:[126,143,94],damaged:[163,113,78],
  debris:[144,126,95],fragment:[226,214,186],dough:[228,216,187],
  germ:[211,178,115],pericarp:[186,153,106],endosperm:[239,229,207]
};
export const materialNames={kernel:"White maize kernel",cob:"Cob",root:"Pedicel",husk:"Husk",
  dryHusk:"Dry husk",silk:"Silk",stalk:"Stalk",damaged:"Visible defect",debris:"Debris",
  fragment:"Ground particles",dough:"Masa",germ:"Germ",pericarp:"Pericarp",endosperm:"Endosperm"};
export const colorRGB=name=>(colors[name]||colors.kernel).map(x=>x/255);
export const swatch=name=>"rgb("+(colors[name]||colors.kernel).join(",")+")";
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);};
const rad=d=>d*Math.PI/180;

// Column-major affine matrix. Rotation order matches the OBJ exporter.
export function matrix(item) {
  const [a,b,c]=item.r.map(rad);
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
  return [
    cc*cb*item.s[0],sc*cb*item.s[0],-sb*item.s[0],0,
    (cc*sb*sa-sc*ca)*item.s[1],(sc*sb*sa+cc*ca)*item.s[1],cb*sa*item.s[1],0,
    (cc*sb*ca+sc*sa)*item.s[2],(sc*sb*ca-cc*sa)*item.s[2],cb*ca*item.s[2],0,
    ...item.p,1
  ];
}
export function applyMatrix(v,m) {
  return [0,1,2].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]);
}
export function transform(v,item){return applyMatrix(v,matrix(item));}
const normalCache=new WeakMap();
export function normals(mesh) {
  if(normalCache.has(mesh))return normalCache.get(mesh);
  const ns=mesh.v.map(()=>[0,0,0]);
  for(const [a,b,c] of mesh.f){
    const n=cross(sub(mesh.v[b],mesh.v[a]),sub(mesh.v[c],mesh.v[a]));
    for(const i of [a,b,c])for(let k=0;k<3;k++)ns[i][k]+=n[k];
  }
  const out=ns.map(norm);normalCache.set(mesh,out);return out;
}
export function sceneBounds(geometry,items) {
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity],bounds=new Map();
  for(const item of items){
    let b=bounds.get(item.shape);
    if(!b){
      const v=geometry.meshes[item.shape].v;
      const lo=[0,1,2].map(i=>Math.min(...v.map(p=>p[i])));
      const hi=[0,1,2].map(i=>Math.max(...v.map(p=>p[i])));
      b=Array.from({length:8},(_,k)=>[0,1,2].map(i=>(k>>i)&1?hi[i]:lo[i]));bounds.set(item.shape,b);
    }
    const m=matrix(item);
    for(const p of b)applyMatrix(p,m).forEach((x,i)=>{low[i]=Math.min(low[i],x);high[i]=Math.max(high[i],x);});
  }
  const center=low.map((x,i)=>(x+high[i])/2),scale=2/(Math.hypot(...sub(high,low))||1);
  return {center,scale};
}
export function buildMesh(geometry,items,lod=false) {
  const {center,scale}=sceneBounds(geometry,items),vertices=[],faces=[],materials=new Set();
  const meshes=lod?geometry.lod:geometry.meshes;
  for(const item of items) {
    const mesh=meshes[item.shape],offset=vertices.length,m=matrix(item);
    materials.add(item.mat);
    for(const p of mesh.v)vertices.push({p:sub(applyMatrix(p,m),center).map(x=>x*scale),moving:item.motion==="loaded"});
    const color=colorRGB(item.mat).map(x=>x*(item.tone||1));
    for(const face of mesh.f)faces.push({ids:face.map(i=>i+offset),color,double:mesh.double});
  }
  return {vertices,faces,center,scale,materials:[...materials]};
}
export function exportOBJ(geometry,items) {
  const lines=["# Illustrative white maize geometry; nominal millimetres"];let offset=1;
  for(const [index,item] of items.entries()) {
    const mesh=geometry.meshes[item.shape],m=matrix(item);lines.push("o "+item.mat+"_"+index);
    for(const v of mesh.v)lines.push("v "+applyMatrix(v,m).map(x=>x.toFixed(4)).join(" "));
    for(const face of mesh.f)lines.push("f "+face.map(i=>i+offset).join(" "));
    offset+=mesh.v.length;
  }
  return lines.join("\n")+"\n";
}

// The fallback projects a low-detail mesh once per object. Kernels use their
// projected silhouette and a shaded fill, avoiding a global triangle sort.
function hull(points){
  const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const lower=[],upper=[];
  for(const q of p){while(lower.length>1&&turn(lower.at(-2),lower.at(-1),q)<=0)lower.pop();lower.push(q);}
  for(let i=p.length-1;i>=0;i--){const q=p[i];while(upper.length>1&&turn(upper.at(-2),upper.at(-1),q)<=0)upper.pop();upper.push(q);}
  return lower.slice(0,-1).concat(upper.slice(0,-1));
}
const rgb=(color,k)=>"rgb("+color.map(x=>Math.min(255,Math.max(0,Math.round(255*x*k)))).join(",")+")";
export class SoftwareMaize {
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d",{alpha:false});}
  load(geometry,items){
    const {center,scale}=sceneBounds(geometry,items),materials=new Set();
    this.scale=scale;
    this.parts=items.map(item=>{
      materials.add(item.mat);
      const mesh=geometry.lod[item.shape],m=matrix(item);
      const vertices=mesh.v.map(p=>sub(applyMatrix(p,m),center).map(x=>x*scale));
      const centerP=[0,1,2].map(k=>vertices.reduce((a,p)=>a+p[k],0)/vertices.length);
      const faces=mesh.f.map(([a,b,c])=>({ids:[a,b,c],normal:norm(cross(sub(vertices[b],vertices[a]),sub(vertices[c],vertices[a])))}));
      return {vertices,center:centerP,faces,double:mesh.double,color:colorRGB(item.mat).map(x=>x*(item.tone||1)),
        kernel:/^(kernel|flint)/.test(item.shape),axis:norm([m[0],m[1],m[2]]),moving:item.motion==="loaded"};
    });
    return [...materials];
  }
  draw(camera,motion,wire){
    const {canvas:c,ctx,parts}=this;if(!ctx||!parts)return;
    const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight),dpr=Math.min(1.25,devicePixelRatio||1);
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const background=ctx.createRadialGradient(w*.45,h*.38,0,w*.45,h*.38,Math.max(w,h)*.7);
    background.addColorStop(0,"#344750");background.addColorStop(.62,"#1b2932");background.addColorStop(1,"#111c23");
    ctx.fillStyle=background;ctx.fillRect(0,0,w,h);
    const {right,up,z,distance,pan}=camera,focal=h/(2*Math.tan(Math.PI/8));
    const light=norm(right.map((v,i)=>-.38*v+.68*up[i]+.76*z[i]));
    const shift=motion.map(x=>x*this.scale);
    const ordered=parts.map(part=>({part,depth:distance-dot(part.center,z)-(part.moving?dot(shift,z):0)}));
    ordered.sort((a,b)=>b.depth-a.depth);
    for(const {part} of ordered){
      const delta=part.moving?shift:[0,0,0];
      const projected=part.vertices.map(v=>{
        const p=[v[0]+delta[0],v[1]+delta[1],v[2]+delta[2]],depth=distance-dot(p,z);
        return [w/2+(dot(p,right)/depth+pan[0])*focal,h/2-(dot(p,up)/depth+pan[1])*focal,depth];
      });
      if(part.kernel&&!wire){
        const outline=hull(projected);if(outline.length<3)continue;
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for(const p of outline){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}
        const lit=.75+.22*Math.max(0,dot(part.axis,light));
        const gradient=ctx.createLinearGradient(x0,y0,x1||x0+1,y1||y0+1);
        gradient.addColorStop(0,rgb(part.color,Math.min(1.07,lit+.13)));
        gradient.addColorStop(.5,rgb(part.color,lit+.04));gradient.addColorStop(1,rgb(part.color,lit-.15));
        ctx.beginPath();ctx.moveTo(outline[0][0],outline[0][1]);
        for(const p of outline.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();
        ctx.fillStyle=gradient;ctx.fill();continue;
      }
      const faces=[];
      for(const f of part.faces){
        if(!part.double&&dot(f.normal,z)<=0)continue;
        const depth=f.ids.reduce((sum,i)=>sum+projected[i][2],0);faces.push({f,depth});
      }
      faces.sort((a,b)=>b.depth-a.depth);
      for(const {f} of faces){
        const [a,b,d]=f.ids.map(i=>projected[i]);
        if(a[2]<=.05||b[2]<=.05||d[2]<=.05)continue;
        const shade=.60+.40*Math.max(0,part.double?Math.abs(dot(f.normal,light)):dot(f.normal,light));
        const color=rgb(part.color,shade);
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
        if(!wire){ctx.fillStyle=color;ctx.fill();}ctx.lineWidth=wire?.65:.5;
        ctx.strokeStyle=wire?"#91a8b1":color;ctx.stroke();
      }
    }
  }
}

export class CornViewer {
  constructor(canvas){
    this.canvas=canvas;this.wire=false;this.motion=[0,0,0];this.pending=false;this.mode="software";
    try{this.renderer=new MaizeGPU(canvas);this.mode="gpu";}
    catch{
      // A canvas that acquired a WebGL context cannot also acquire a 2D context.
      const replacement=canvas.cloneNode(true);canvas.replaceWith(replacement);this.canvas=replacement;
      this.renderer=new SoftwareMaize(replacement);
    }
    this.bind();this.reset();
  }
  bind(){
    const canvas=this.canvas;let drag=null;
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    canvas.addEventListener("pointerdown",e=>{
      drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2};canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove",e=>{
      if(!drag)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
      if(drag.pan){this.pan[0]+=dx/Math.max(200,canvas.clientHeight);this.pan[1]-=dy/Math.max(200,canvas.clientHeight);}
      else {this.yaw-=dx*.008;this.pitch=Math.max(-1.45,Math.min(1.45,this.pitch+dy*.008));}
      this.draw();
    });
    for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,()=>drag=null);
    canvas.addEventListener("wheel",e=>{e.preventDefault();this.zoom(Math.exp(e.deltaY*.001));},{passive:false});
    canvas.addEventListener("keydown",e=>{
      if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(e.key))return;
      e.preventDefault();
      if(e.key==="+"||e.key==="-")this.zoom(e.key==="+"?.85:1.18);
      else{
        this.yaw+=e.key==="ArrowLeft"?.12:e.key==="ArrowRight"?-.12:0;
        this.pitch=Math.max(-1.45,Math.min(1.45,this.pitch+(e.key==="ArrowUp"?.12:e.key==="ArrowDown"?-.12:0)));
        this.draw();
      }
    });
    new ResizeObserver(()=>this.draw()).observe(canvas);
    canvas.addEventListener("webglcontextlost",e=>{
      e.preventDefault();
      const replacement=canvas.cloneNode(true);canvas.replaceWith(replacement);this.canvas=replacement;
      this.renderer=new SoftwareMaize(replacement);this.mode="software";this.onModeChange?.(this.mode);
      if(this.geometry)this.renderer.load(this.geometry,this.items);
      this.bind();this.draw();
    });
  }
  reset(){this.yaw=-1.12;this.pitch=.27;this.roll=.70;this.distance=2.65;this.pan=[0,0];this.draw();}
  zoom(f){this.distance=Math.max(1.35,Math.min(15,this.distance*f));this.draw();}
  load(geometry,items){
    this.geometry=geometry;this.items=items;this.motion=[0,0,0];
    const mats=this.renderer.load(geometry,items);this.reset();return mats;
  }
  move(vector){if(vector.every((v,i)=>v===this.motion[i]))return;this.motion=vector;this.draw();}
  camera(){
    const z=norm([Math.cos(this.pitch)*Math.cos(this.yaw),Math.cos(this.pitch)*Math.sin(this.yaw),Math.sin(this.pitch)]);
    const r=norm(cross([0,0,1],z)),u=cross(z,r),c=Math.cos(this.roll),s=Math.sin(this.roll);
    const right=r.map((v,i)=>v*c+u[i]*s),up=u.map((v,i)=>v*c-r[i]*s);
    const aspect=this.canvas.clientWidth/Math.max(1,this.canvas.clientHeight);
    return {z,right,up,distance:this.distance/Math.min(1,Math.max(.45,aspect)),pan:this.pan};
  }
  draw(){
    if(this.pending)return;
    this.pending=true;requestAnimationFrame(now=>{
      this.pending=false;
      if(this.mode==="software"&&this.lastDraw&&now-this.lastDraw<33){this.draw();return;}
      this.lastDraw=now;this.drawNow();
    });
  }
  drawNow(){this.renderer?.draw(this.camera(),this.motion,this.wire);}
}
