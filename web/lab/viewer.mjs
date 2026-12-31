// Binary STL viewer using WebGL 1. No remote scripts or network dependencies.
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);};
function mul(a,b) {
  const c=new Float32Array(16);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];
  return c;
}
function perspective(f,aspect,n,z) {
  const t=1/Math.tan(f/2), d=1/(n-z);
  return new Float32Array([t/aspect,0,0,0, 0,t,0,0, 0,0,(z+n)*d,-1, 0,0,2*z*n*d,0]);
}
function look(eye,target) {
  const z=norm(sub(eye,target)), x=norm(cross([0,0,1],z)), y=cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
    -dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
}
export function parseSTL(buffer) {
  const v=new DataView(buffer);
  if(v.byteLength<84)throw Error("Invalid STL header");
  const n=v.getUint32(80,true);
  if(n===0 || v.byteLength!==84+n*50)throw Error("Expected a binary STL");
  const pos=new Float32Array(n*9), normal=new Float32Array(n*9);
  const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<n;i++){
    let p=[];
    for(let j=0;j<3;j++){
      const a=[0,1,2].map(k=>v.getFloat32(84+50*i+12+12*j+4*k,true));
      if(!a.every(Number.isFinite))throw Error("Non-finite vertex");
      p.push(a); a.forEach((x,k)=>{min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x);});
    }
    const no=norm(cross(sub(p[1],p[0]),sub(p[2],p[0])));
    for(let j=0;j<3;j++){pos.set(p[j],i*9+j*3);normal.set(no,i*9+j*3);}
  }
  return {pos,normal,size:sub(max,min),triangles:n};
}
// Transform components in CAD coordinates, then fit the combined scene to the camera.
function mergeScene(parts) {
  const count=parts.reduce((n,p)=>n+p.mesh.triangles,0);
  const pos=new Float32Array(count*9), normal=new Float32Array(count*9);
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  let offset=0;
  for(const {mesh,matrix:m} of parts){
    for(let i=0;i<mesh.pos.length;i+=9){
      const points=[];
      for(let j=0;j<3;j++){
        const k=i+j*3,x=mesh.pos[k],y=mesh.pos[k+1],z=mesh.pos[k+2];
        const q=[0,1,2].map(r=>m[4*r]*x+m[4*r+1]*y+m[4*r+2]*z+m[4*r+3]);
        points.push(q);q.forEach((v,k)=>{min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v);});
        pos.set(q,offset+j*3);
      }
      const n=norm(cross(sub(points[1],points[0]),sub(points[2],points[0])));
      for(let j=0;j<3;j++)normal.set(n,offset+j*3);
      offset+=9;
    }
  }
  const center=min.map((x,i)=>(x+max[i])/2),size=sub(max,min),scale=2/(Math.hypot(...size)||1);
  for(let i=0;i<pos.length;i++)pos[i]=(pos[i]-center[i%3])*scale;
  return {pos,normal,size,triangles:count};
}
const ID=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const cache=new Map();
async function getMesh(url){
  if(!cache.has(url))cache.set(url,(async()=>{
    const r=await fetch(url);if(!r.ok)throw Error(`Mesh request failed (${r.status})`);
    return parseSTL(await r.arrayBuffer());
  })().catch(e=>{cache.delete(url);throw e;}));
  return cache.get(url);
}
export class MeshViewer {
  constructor(canvas, message) {
    this.canvas=canvas;this.message=message;this.wire=false;this.serial=0;
    const gl=this.gl=canvas.getContext("webgl",{antialias:true});
    if(!gl)this.ctx=canvas.getContext("2d");
    if(gl){
    const compile=(type,src)=>{
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;
    };
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,`
      attribute vec3 position; attribute vec3 normal;
      uniform mat4 mvp; varying vec3 n;
      void main(){ n=normal; gl_Position=mvp*vec4(position,1.0); }`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
      precision mediump float; varying vec3 n; uniform bool wire;
      void main(){float l=0.35+0.65*abs(dot(normalize(n),normalize(vec3(0.4,-0.6,1.0))));
        gl_FragColor=wire?vec4(0.10,0.20,0.24,1.0):vec4(vec3(0.35,0.74,0.72)*l+0.12,1.0);}`));
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("Shader link failed");
    this.program=program;gl.useProgram(program);
    this.pos=gl.createBuffer();this.norm=gl.createBuffer();this.lines=gl.createBuffer();
    this.posLoc=gl.getAttribLocation(program,"position");this.normLoc=gl.getAttribLocation(program,"normal");
    this.mvp=gl.getUniformLocation(program,"mvp");this.wireLoc=gl.getUniformLocation(program,"wire");
    }
    this.reset();
    let drag=null;
    canvas.addEventListener("contextmenu",e=>e.preventDefault());
    canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey};canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener("pointermove",e=>{
      if(!drag)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
      if(drag.pan)this.pan(dx,dy);else {this.yaw-=dx*0.008;this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch+dy*0.008));}
      this.draw();
    });
    for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>drag=null);
    canvas.addEventListener("wheel",e=>{e.preventDefault();this.zoom(Math.exp(e.deltaY*0.001));},{passive:false});
    canvas.addEventListener("keydown",e=>{
      if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(e.key))return;
      e.preventDefault();
      if(e.key==="+"||e.key==="-")this.zoom(e.key==="+"?0.85:1.18);
      else {this.yaw+=(e.key==="ArrowLeft"?0.12:e.key==="ArrowRight"?-0.12:0);
        this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch+(e.key==="ArrowUp"?0.12:e.key==="ArrowDown"?-0.12:0)));this.draw();}
    });
    new ResizeObserver(()=>this.draw()).observe(canvas);
  }
  reset(){this.yaw=-0.9;this.pitch=0.55;this.distance=3.1;this.target=[0,0,0];this.draw();}
  zoom(f){this.distance=Math.max(1.15,Math.min(15,this.distance*f));this.draw();}
  eye(){return [Math.cos(this.pitch)*Math.cos(this.yaw),Math.cos(this.pitch)*Math.sin(this.yaw),Math.sin(this.pitch)].map((x,i)=>this.target[i]+this.distance*x);}
  pan(dx,dy){
    const z=norm(sub(this.eye(),this.target)),right=norm(cross([0,0,1],z)),up=cross(z,right);
    const f=this.distance/Math.max(200,this.canvas.clientHeight);
    this.target=this.target.map((x,i)=>x+(-dx*right[i]+dy*up[i])*f);
  }
  async load(url){return this.loadScene([{url,matrix:ID}]);}
  async loadScene(parts){
    const serial=++this.serial;this.count=0;
    if(!this.gl&&!this.ctx){this.message.textContent="Canvas rendering is unavailable. Select an individual STL to download it.";return;}
    this.message.textContent="Loading mesh…";this.draw();
    try{
      const loaded=await Promise.all(parts.map(async p=>({mesh:await getMesh(p.url),matrix:p.matrix})));
      if(serial!==this.serial)return;
      const mesh=mergeScene(loaded);
      const gl=this.gl;
      if(!gl){
        this.software=mesh;this.count=mesh.triangles;
        this.message.textContent=mesh.triangles+" triangles · "+mesh.size.map(v=>v.toFixed(2)).join(" × ")+" mm bounds · software rendering";
        this.reset();return;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,this.pos);gl.bufferData(gl.ARRAY_BUFFER,mesh.pos,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.norm);gl.bufferData(gl.ARRAY_BUFFER,mesh.normal,gl.STATIC_DRAW);
      const lines=new Float32Array(mesh.triangles*18);
      for(let i=0;i<mesh.triangles;i++){
        const k=i*9,o=i*18;
        for(const [j,v] of [0,1,1,2,2,0].entries())lines.set(mesh.pos.subarray(k+3*v,k+3*v+3),o+3*j);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,this.lines);gl.bufferData(gl.ARRAY_BUFFER,lines,gl.STATIC_DRAW);
      this.count=mesh.triangles;this.message.textContent=`${mesh.triangles} triangles · ${mesh.size.map(v=>v.toFixed(2)).join(" × ")} mm bounds`;
      this.reset();
    }catch(e){if(serial===this.serial)this.message.textContent=e.message;}
  }
  draw(){
    const gl=this.gl;if(!gl){this.drawSoftware();return;}if(!this.program)return;
    const c=this.canvas,ratio=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(c.clientWidth*ratio)),h=Math.max(1,Math.round(c.clientHeight*ratio));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
    gl.viewport(0,0,w,h);gl.clearColor(0.065,0.10,0.12,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(!this.count)return;
    gl.enable(gl.DEPTH_TEST);gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.mvp,false,mul(perspective(Math.PI/4,w/h,0.05,100),look(this.eye(),this.target)));
    gl.uniform1i(this.wireLoc,this.wire?1:0);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.wire?this.lines:this.pos);gl.enableVertexAttribArray(this.posLoc);gl.vertexAttribPointer(this.posLoc,3,gl.FLOAT,false,0,0);
    if(this.wire){gl.disableVertexAttribArray(this.normLoc);gl.vertexAttrib3f(this.normLoc,0,0,1);}
    else {gl.bindBuffer(gl.ARRAY_BUFFER,this.norm);gl.enableVertexAttribArray(this.normLoc);gl.vertexAttribPointer(this.normLoc,3,gl.FLOAT,false,0,0);}
    gl.drawArrays(this.wire?gl.LINES:gl.TRIANGLES,0,this.count*(this.wire?6:3));
  }
  // Perspective projection and depth sorting keep the real STL inspectable
  // when WebGL is disabled or unavailable.
  drawSoftware(){
    const ctx=this.ctx,c=this.canvas;if(!ctx)return;
    const ratio=Math.min(2,devicePixelRatio||1),w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);
    const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
    if(c.width!==pw||c.height!==ph){c.width=pw;c.height=ph;}
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle="#101a1f";ctx.fillRect(0,0,w,h);
    if(!this.count||!this.software)return;
    const eye=this.eye(),z=norm(sub(eye,this.target)),right=norm(cross([0,0,1],z)),up=cross(z,right);
    const focal=h/(2*Math.tan(Math.PI/8)),{pos,normal,triangles}=this.software,faces=[];
    for(let i=0;i<triangles;i++){
      const points=[];let depth=0;
      for(let j=0;j<3;j++){
        const k=i*9+j*3,v=[pos[k]-eye[0],pos[k+1]-eye[1],pos[k+2]-eye[2]],d=-dot(v,z);
        if(d<=0.05)break;
        depth+=d;points.push([w/2+dot(v,right)*focal/d,h/2-dot(v,up)*focal/d]);
      }
      if(points.length!==3)continue;
      const k=i*9,light=0.35+0.65*Math.abs((normal[k]*0.4-normal[k+1]*0.6+normal[k+2])/Math.sqrt(1.52));
      faces.push({points,depth,color:"rgb("+[0.35,0.74,0.72].map(v=>Math.round(255*(v*light+0.12))).join(",")+")"});
    }
    faces.sort((a,b)=>b.depth-a.depth);
    ctx.lineWidth=this.wire?0.8:0.5;
    for(const face of faces){
      const [a,b,d]=face.points;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();
      if(!this.wire){ctx.fillStyle=face.color;ctx.fill();}
      ctx.strokeStyle=this.wire?"#a8d8d3":face.color;ctx.stroke();
    }
  }
}
