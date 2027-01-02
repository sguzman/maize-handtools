// Offline perspective renderer and OBJ exporter for the illustrative material meshes.
const colors={
  kernel:[243,221,159],cob:[165,119,74],root:[188,148,99],husk:[108,151,89],
  stalk:[104,135,72],damaged:[181,92,62],debris:[130,112,82],fragment:[228,204,144],
  dough:[234,211,153],germ:[242,183,91],pericarp:[169,113,70],endosperm:[246,225,167]
};
export const materialNames={kernel:"Kernel",cob:"Cob",root:"Pedicel",husk:"Husk",
  stalk:"Stalk",damaged:"Visible defect",debris:"Debris",fragment:"Ground particles",
  dough:"Masa",germ:"Germ",pericarp:"Pericarp",endosperm:"Endosperm"};
export const swatch=name=>"rgb("+(colors[name]||colors.kernel).join(",")+")";
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);};
const rad=d=>d*Math.PI/180;
export function transform(v,item) {
  let [x,y,z]=v.map((q,i)=>q*item.s[i]);
  const [a,b,c]=item.r.map(rad);
  [y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
  [x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];
  [x,y]=[x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c)];
  return [x+item.p[0],y+item.p[1],z+item.p[2]];
}
export function buildMesh(geometry,items) {
  const vertices=[],faces=[],materials=new Set();
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(const item of items) {
    const mesh=geometry.meshes[item.shape], offset=vertices.length;
    materials.add(item.mat);
    for(const p of mesh.v) {
      const q=transform(p,item);
      q.forEach((v,i)=>{low[i]=Math.min(low[i],v);high[i]=Math.max(high[i],v);});
      vertices.push({p:q,moving:item.motion==="loaded"});
    }
    for(const face of mesh.f) {
      const ids=face.map(i=>i+offset);
      const [a,b,c]=ids.map(i=>vertices[i].p);
      const n=norm(cross(sub(b,a),sub(c,a)));
      const light=.43+.57*Math.abs(dot(n,norm([.4,-.6,1])));
      const color="rgb("+(colors[item.mat]||colors.kernel).map(x=>Math.round(x*light)).join(",")+")";
      faces.push({ids,color});
    }
  }
  const center=low.map((x,i)=>(x+high[i])/2);
  const scale=2/(Math.hypot(...sub(high,low))||1);
  for(const v of vertices)v.p=sub(v.p,center).map(x=>x*scale);
  return {vertices,faces,center,scale,materials:[...materials]};
}

export function exportOBJ(geometry,items) {
  const lines=["# Illustrative maize geometry; coordinates in nominal millimetres"];
  let offset=1;
  for(const [index,item] of items.entries()) {
    const mesh=geometry.meshes[item.shape];
    lines.push("o "+item.mat+"_"+index);
    for(const v of mesh.v)lines.push("v "+transform(v,item).map(x=>x.toFixed(4)).join(" "));
    for(const face of mesh.f)lines.push("f "+face.map(i=>i+offset).join(" "));
    offset+=mesh.v.length;
  }
  return lines.join("\n")+"\n";
}

export class CornViewer {
  constructor(canvas) {
    this.canvas=canvas;this.ctx=canvas.getContext("2d");this.wire=false;this.motion=[0,0,0];
    this.reset();
    let drag=null;
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    canvas.addEventListener("pointerdown",e=>{
      drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2};
      canvas.setPointerCapture(e.pointerId);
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
      else {
        this.yaw+=e.key==="ArrowLeft"?.12:e.key==="ArrowRight"?-.12:0;
        this.pitch=Math.max(-1.45,Math.min(1.45,this.pitch+(e.key==="ArrowUp"?.12:e.key==="ArrowDown"?-.12:0)));
        this.draw();
      }
    });
    new ResizeObserver(()=>this.draw()).observe(canvas);
  }
  reset(){this.yaw=-1.05;this.pitch=.35;this.distance=3.2;this.pan=[0,0];this.draw();}
  zoom(f){this.distance=Math.max(1.2,Math.min(15,this.distance*f));this.draw();}
  load(geometry,items){this.mesh=buildMesh(geometry,items);this.motion=[0,0,0];this.reset();return this.mesh.materials;}
  move(vector){this.motion=vector;this.draw();}
  draw() {
    const c=this.canvas,ctx=this.ctx;if(!ctx)return;
    const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight),dpr=Math.min(2,devicePixelRatio||1);
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#111c23";ctx.fillRect(0,0,w,h);
    if(!this.mesh)return;
    const z=norm([Math.cos(this.pitch)*Math.cos(this.yaw),Math.cos(this.pitch)*Math.sin(this.yaw),Math.sin(this.pitch)]);
    const right=norm(cross([0,0,1],z)),up=cross(z,right),focal=h/(2*Math.tan(Math.PI/8));
    const projected=this.mesh.vertices.map(v=>{
      const p=v.moving?v.p.map((x,i)=>x+this.motion[i]*this.mesh.scale):v.p;
      const depth=this.distance-dot(p,z);
      return [w/2+(dot(p,right)/depth+this.pan[0])*focal,
        h/2-(dot(p,up)/depth+this.pan[1])*focal,depth];
    });
    const faces=this.mesh.faces.map(face=>({face,depth:face.ids.reduce((n,i)=>n+projected[i][2],0)}));
    faces.sort((a,b)=>b.depth-a.depth);
    ctx.lineWidth=this.wire?.65:.4;
    for(const {face} of faces) {
      const [a,b,d]=face.ids.map(i=>projected[i]);
      if(a[2]<=.05||b[2]<=.05||d[2]<=.05)continue;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
      if(!this.wire){ctx.fillStyle=face.color;ctx.fill();}
      ctx.strokeStyle=this.wire?"#b2d5d0":face.color;ctx.stroke();
    }
  }
}
