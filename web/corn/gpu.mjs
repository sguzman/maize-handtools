// WebGL 2 instancing keeps repeated kernels on the GPU during orbit and playback.
import {matrix,sceneBounds,colorRGB,norm,cross,sub,normals} from "./mesh.mjs";

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec3 aNormal;
layout(location=2) in float aShade;
layout(location=3) in mat4 aModel;
layout(location=7) in mat3 aNormalMatrix;
layout(location=10) in vec4 aTint;
layout(location=11) in vec2 aSurface;
uniform vec3 uRight,uUp,uEye,uMotion;
uniform vec2 uPan;
uniform float uDistance,uAspect;
out vec3 vNormal,vPosition,vTint,vLocal;
out float vShade;
flat out vec2 vSurface;
void main(){
  vec3 p=(aModel*vec4(aPosition,1.)).xyz+uMotion*aTint.a;
  float depth=uDistance-dot(p,uEye);
  float f=2.41421356;
  float clipZ=(30.05/29.95)*depth-(3./29.95);
  gl_Position=vec4((dot(p,uRight)+uPan.x*depth)*f/uAspect,
                   (dot(p,uUp)+uPan.y*depth)*f,clipZ,depth);
  vNormal=normalize(aNormalMatrix*aNormal);
  vPosition=p;
  vLocal=aPosition;
  vTint=aTint.rgb;
  vShade=aShade;vSurface=aSurface;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 vNormal,vPosition,vTint,vLocal;
in float vShade;
flat in vec2 vSurface;
uniform vec3 uRight,uUp,uEye;
uniform float uDistance,uWire;
out vec4 outColor;
void main(){
  vec3 N=normalize(vNormal);
  if(!gl_FrontFacing)N=-N;
  vec3 L=normalize(-.38*uRight+.68*uUp+.76*uEye);
  vec3 fill=normalize(.8*uRight+.15*uUp+.5*uEye);
  vec3 V=normalize(uEye*uDistance-vPosition);
  vec3 H=normalize(L+V);
  float diffuse=max(dot(N,L),0.);
  float secondary=max(dot(N,fill),0.);
  float rough=vSurface.x;
  float spec=pow(max(dot(N,H),0.),mix(12.,55.,1.-rough))*(.20-.12*rough)
             +pow(max(dot(N,H),0.),9.)*.025;
  float rim=pow(1.-max(dot(N,V),0.),3.)*.05;
  vec3 base=pow(clamp(vTint,0.,1.),vec3(2.2));
  vec3 footprint=fwidth(vLocal);
  float detail=1.-smoothstep(.035,.20,max(max(footprint.x,footprint.y),footprint.z));
  float grain=sin(dot(vLocal,vec3(23.,11.,17.)))*sin(dot(vLocal,vec3(7.,31.,13.)));
  vec3 lit=base*(.34+.56*diffuse+.14*secondary)*vShade*(1.+vSurface.y*grain*detail)+vec3(spec+rim);
  vec3 rgb=pow(clamp(lit,0.,1.),vec3(1./2.2));
  outColor=vec4(mix(rgb,vec3(.52,.68,.70),uWire),1.);
}`;

function compile(gl,type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
    const message=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(message);
  }
  return s;
}
function program(gl){
  const p=gl.createProgram(),vs=compile(gl,gl.VERTEX_SHADER,vertex),fs=compile(gl,gl.FRAGMENT_SHADER,fragment);
  gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
}
function edges(faces){
  const seen=new Set(),out=[];
  for(const face of faces)for(let i=0;i<3;i++){
    const a=face[i],b=face[(i+1)%3],key=Math.min(a,b)+":"+Math.max(a,b);
    if(!seen.has(key)){seen.add(key);out.push(a,b);}
  }
  return out;
}
function instanceData(item,center,scale){
  const m=matrix(item),out=[];
  for(let col=0;col<4;col++)for(let row=0;row<4;row++){
    const i=col*4+row;
    out.push(row===3?m[i]:col===3?(m[i]-center[row])*scale:m[i]*scale);
  }
  // Inverse transpose of rotation × nonuniform scale.
  for(let col=0;col<3;col++)for(let row=0;row<3;row++)
    out.push(m[col*4+row]/(item.s[col]**2));
  out.push(...colorRGB(item.mat).map(x=>x*(item.tone||1)),item.motion==="loaded"?1:0);
  const surface={kernel:[.40,.018],cob:[.86,.14],root:[.82,.09],husk:[.76,.045],
    dryHusk:[.85,.07],stalk:[.75,.05],silk:[.7,.02],dough:[.85,.10],
    fragment:[.84,.12],debris:[.88,.10],germ:[.60,.02],pericarp:[.65,.04],endosperm:[.48,.02]};
  out.push(...(surface[item.mat]||[.75,.06]));
  return out;
}

export class MaizeGPU {
  constructor(canvas){
    this.canvas=canvas;
    const gl=canvas.getContext("webgl2",{alpha:true,premultipliedAlpha:false,antialias:true,powerPreference:"high-performance"});
    if(!gl)throw Error("WebGL 2 unavailable");
    this.gl=gl;this.program=program(gl);this.shapes=new Map();this.groups=[];
    this.uniforms=Object.fromEntries(["Right","Up","Eye","Motion","Pan","Distance","Aspect","Wire"]
      .map(k=>[k,gl.getUniformLocation(this.program,"u"+k)]));
  }
  shape(geometry,name){
    if(this.shapes.has(name))return this.shapes.get(name);
    const gl=this.gl,mesh=geometry.meshes[name],ns=normals(mesh),vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vertexBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
    const verts=new Float32Array(mesh.v.length*7);
    mesh.v.forEach((p,i)=>verts.set([...p,...ns[i],mesh.q?.[i]??1],i*7));
    gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
    for(const [loc,size,offset] of [[0,3,0],[1,3,3],[2,1,6]]){
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset*4);
    }
    const indexBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
    const indices=new Uint32Array(mesh.f.flat());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    const lineBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lineBuffer);
    const lines=new Uint32Array(edges(mesh.f));gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,lines,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
    const value={vao,vertexBuffer,indexBuffer,lineBuffer,count:indices.length,lineCount:lines.length,double:mesh.double};
    this.shapes.set(name,value);return value;
  }
  clearGroups(){
    for(const group of this.groups){this.gl.deleteBuffer(group.buffer);this.gl.deleteVertexArray(group.vao);}
    this.groups=[];
  }
  load(geometry,items){
    this.clearGroups();const gl=this.gl,{center,scale}=sceneBounds(geometry,items);
    this.scale=scale;
    const groups=new Map(),materials=new Set();
    for(const item of items){
      materials.add(item.mat);
      if(!groups.has(item.shape))groups.set(item.shape,[]);
      groups.get(item.shape).push(...instanceData(item,center,scale));
    }
    for(const [name,data] of groups){
      const shape=this.shape(geometry,name),vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,shape.vertexBuffer);
      for(const [loc,size,offset] of [[0,3,0],[1,3,3],[2,1,6]]){
        gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset*4);
      }
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      for(let i=0;i<4;i++){
        const loc=3+i;gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,4,gl.FLOAT,false,31*4,i*4*4);gl.vertexAttribDivisor(loc,1);
      }
      for(let i=0;i<3;i++){
        const loc=7+i;gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,3,gl.FLOAT,false,31*4,(16+i*3)*4);gl.vertexAttribDivisor(loc,1);
      }
      gl.enableVertexAttribArray(10);gl.vertexAttribPointer(10,4,gl.FLOAT,false,31*4,25*4);
      gl.vertexAttribDivisor(10,1);
      gl.enableVertexAttribArray(11);gl.vertexAttribPointer(11,2,gl.FLOAT,false,31*4,29*4);
      gl.vertexAttribDivisor(11,1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,shape.indexBuffer);
      this.groups.push({shape,vao,buffer,count:data.length/31});
    }
    gl.bindVertexArray(null);return [...materials];
  }
  draw(camera,motion,wire){
    const gl=this.gl;if(gl.isContextLost())return;
    const c=this.canvas,w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);
    const dpr=Math.min(1.5,devicePixelRatio||1);
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){
      c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
    }
    gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);gl.useProgram(this.program);
    const u=this.uniforms;
    gl.uniform3fv(u.Right,camera.right);gl.uniform3fv(u.Up,camera.up);gl.uniform3fv(u.Eye,camera.z);
    gl.uniform3fv(u.Motion,motion.map(x=>x*this.scale));gl.uniform2fv(u.Pan,camera.pan);
    gl.uniform1f(u.Distance,camera.distance);gl.uniform1f(u.Aspect,w/h);gl.uniform1f(u.Wire,wire?1:0);
    for(const {shape,vao,count} of this.groups){
      if(shape.double||wire)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);}
      gl.bindVertexArray(vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,wire?shape.lineBuffer:shape.indexBuffer);
      gl.drawElementsInstanced(wire?gl.LINES:gl.TRIANGLES,wire?shape.lineCount:shape.count,gl.UNSIGNED_INT,0,count);
    }
    gl.bindVertexArray(null);
  }
}
