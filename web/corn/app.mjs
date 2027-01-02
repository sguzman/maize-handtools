import {studies,sources} from "./studies.mjs";
import {evaluate,curve} from "./physics.mjs";
import {CornViewer,exportOBJ,materialNames,swatch} from "./mesh.mjs";
import {exportStudyGif} from "./gif-export.mjs";

const $=id=>document.getElementById(id);
const format=x=>typeof x==="number"?x.toLocaleString(undefined,{maximumFractionDigits:3}):String(x);
const viewer=new CornViewer($("mesh"));
function showMode(mode){$("rendererMode").textContent=mode==="gpu"?"GPU rendering.":"Reduced-detail software rendering.";}
viewer.onModeChange=showMode;
const version=new URL(import.meta.url).searchParams.get("v")||"dev";
const geometryURL=new URL("./geometry.json",import.meta.url);
geometryURL.searchParams.set("v",version);
const geometry=await (await fetch(geometryURL)).json();
let study,params,activeItems,view="overview",points=[],time=100,playing=false,last=0,carry=0,gifUrl;
for(const s of studies) {
  const option=document.createElement("option");option.value=s.id;
  option.textContent=s.id+" · "+s.title;$("stage").append(option);
}
function stop(){playing=false;$("play").textContent="Play";last=0;carry=0;}
function fields(){
  $("fields").replaceChildren();
  for(const f of study.fields) {
    const wrap=document.createElement("div");wrap.className="field";
    const label=document.createElement("label");label.htmlFor="field-"+f.key;label.textContent=f.label;
    const out=document.createElement("output");out.textContent=format(params[f.key])+(f.unit?" "+f.unit:"");
    if(!f.options)label.append(out);
    const input=document.createElement(f.options?"select":"input");input.id="field-"+f.key;
    if(f.options) {
      for(const [value,text] of f.options){const o=document.createElement("option");o.value=value;o.textContent=text;input.append(o);}
      input.value=params[f.key];
    } else {
      Object.assign(input,{type:"range",min:f.min,max:f.max,step:f.step,value:params[f.key]});
    }
    input.addEventListener("input",()=>{
      params[f.key]=f.options?input.value:Number(input.value);
      out.textContent=format(params[f.key])+(f.unit?" "+f.unit:"");
      stop();refresh();
    });
    wrap.append(label,input);$("fields").append(wrap);
  }
}
function loadView(){
  const flint=$("variety").value==="flint";
  activeItems=geometry.scenes[study.id][view].map(item=>({...item,shape:flint?
    ({kernel:"flint",kernelB:"flint",kernelC:"flint",halfKernel:"halfFlint"}[item.shape]||item.shape):item.shape}));
  if(activeItems.length<25)activeItems=activeItems.map(item=>({...item,shape:
    ({kernel:"kernelHi",kernelB:"kernelHi",kernelC:"kernelHi",flint:"flintHi"}[item.shape]||item.shape)}));
  const mats=viewer.load(geometry,activeItems);
  showMode(viewer.mode);
  viewer.wire=$("wire").checked;viewer.draw();
  $("legend").replaceChildren();
  for(const mat of mats) {
    const entry=document.createElement("span"),chip=document.createElement("i");
    chip.className="swatch";chip.style.background=swatch(mat);
    entry.append(chip,materialNames[mat]||mat);$("legend").append(entry);
  }
  moveKernel();
}
function moveKernel(){
  if(study.id!=="M06"||view!=="detail")return;
  const f=time/100,state=evaluate("M06",params,f);
  let displacement=0;
  if(!state.status.startsWith("Compression")){
    const cap=Math.min(params.mu*params.normal,params.hand);
    const threshold=state.metrics[0].value;
    const elastic=Math.min(params.travel*f,Math.min(cap,threshold)/params.stiff);
    const after=state.status==="Conditional attachment failure"
      ? Math.max(0,params.travel*f-threshold/params.stiff) : 0;
    displacement=elastic+after;
  }
  const d=displacement*.5;
  viewer.move(params.direction==="pull"?[d,0,0]:params.direction==="axial"?[0,0,d]:[0,d,0]);
}
function clearGif(){
  if(gifUrl){URL.revokeObjectURL(gifUrl);gifUrl=null;}
  $("gifDownload").hidden=true;$("gifStatus").textContent="";
}
function choose(id,requestedView){
  stop();clearGif();study=studies.find(s=>s.id===id)||studies[0];
  view=["overview","detail","kernel"].includes(requestedView)?requestedView:"overview";
  $("stage").value=study.id;$("view").value=view;
  $("attachmentNote").hidden=study.id!=="M06";
  $("title").textContent=study.id+" · "+study.title;
  for(const key of ["input","output","anatomy","mechanism","equation","limits","measure"])$(key).textContent=study[key];
  $("device").href=study.device?"../lab/?design="+study.device:"../docs/process.html";
  $("device").textContent=study.device?"Device "+study.device:"Process overview";
  $("sources").replaceChildren();
  for(const key of study.sources){
    const source=sources[key],li=document.createElement("li"),a=document.createElement("a");
    a.href=source.url;a.textContent=source.title;li.append(a," · "+source.note);$("sources").append(li);
  }
  resetFields();loadView();updateURL();
}
function resetFields(){
  params=Object.fromEntries(study.fields.map(f=>[f.key,f.value]));
  fields();refresh();
}
function updateURL(){
  const url=new URL(location.href);url.searchParams.set("stage",study.id);
  url.searchParams.set("view",view);url.searchParams.set("form",$("variety").value);history.replaceState(null,"",url);
}
function refresh(){
  points=curve(study.id,params);render();
}
function render(){
  const state=evaluate(study.id,params,time/100);
  $("time").value=time;$("status").textContent=state.status;
  $("metrics").replaceChildren();
  for(const m of state.metrics){
    const dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=m.label;dd.textContent=format(m.value)+(m.unit?" "+m.unit:"");
    $("metrics").append(dt,dd);
  }
  drawPlot(state);moveKernel();
}
function drawPlot(state){
  if(!points.length)return;
  const c=$("plot"),ctx=c.getContext("2d"),w=Math.max(200,c.clientWidth),h=Math.max(180,c.clientHeight);
  const dpr=Math.min(2,devicePixelRatio||1);
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const css=getComputedStyle(document.documentElement);
  const ink=css.getPropertyValue("--ink").trim(),line=css.getPropertyValue("--line").trim();
  const accent=css.getPropertyValue("--accent").trim(),warn=css.getPropertyValue("--warn").trim();
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(0,...ys),ymax=Math.max(...ys);
  if(xmax===xmin)xmax=xmin+1;if(ymax===ymin)ymax=ymin+1;
  const left=65,right=w-18,top=20,bottom=h-55;
  const X=x=>left+(x-xmin)/(xmax-xmin)*(right-left);
  const Y=y=>bottom-(y-ymin)/(ymax-ymin)*(bottom-top);
  ctx.font="12px system-ui";ctx.textBaseline="middle";
  for(let i=0;i<=4;i++){
    const y=ymin+(ymax-ymin)*i/4,yy=Y(y);
    ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();
    ctx.fillStyle=ink;ctx.textAlign="right";ctx.fillText(format(y),left-6,yy);
  }
  ctx.strokeStyle=accent;ctx.lineWidth=2.5;ctx.beginPath();
  points.forEach((p,i)=>i?ctx.lineTo(X(p.x),Y(p.y)):ctx.moveTo(X(p.x),Y(p.y)));ctx.stroke();
  ctx.fillStyle=warn;ctx.beginPath();ctx.arc(X(state.x),Y(state.y),5,0,2*Math.PI);ctx.fill();
  ctx.fillStyle=ink;ctx.textAlign="center";
  ctx.fillText(points[0].xLabel,(left+right)/2,h-13,Math.max(80,right-left));
  ctx.textAlign="left";ctx.fillText(points[0].yLabel,8,9,w-16);
  ctx.textAlign="left";ctx.fillText(format(xmin),left,bottom+15);
  ctx.textAlign="right";ctx.fillText(format(xmax),right,bottom+15);
}
$("stage").addEventListener("change",e=>choose(e.target.value,e.target.value==="M06"?"detail":"overview"));
$("view").addEventListener("change",e=>{view=e.target.value;loadView();updateURL();});
$("variety").addEventListener("change",()=>{stop();clearGif();loadView();updateURL();});
$("wire").addEventListener("change",e=>{viewer.wire=e.target.checked;viewer.draw();});
$("resetView").addEventListener("click",()=>viewer.reset());
$("defaults").addEventListener("click",()=>{stop();resetFields();});
$("time").addEventListener("input",e=>{stop();time=Number(e.target.value);render();});
$("rewind").addEventListener("click",()=>{stop();time=0;render();});
$("play").addEventListener("click",()=>{
  if(playing){stop();return;}
  if(time>=100)time=0;
  playing=true;$("play").textContent="Pause";last=0;requestAnimationFrame(animate);
});
function animate(now){
  if(!playing)return;
  if(last)carry+=now-last;last=now;
  if(carry>=70){const n=Math.floor(carry/70);carry%=70;time=Math.min(100,time+n);render();}
  if(time>=100){stop();return;}requestAnimationFrame(animate);
}
$("exportGif").addEventListener("click",async()=>{
  stop();clearGif();const saved=time,selected=study;
  document.querySelector("main").inert=true;
  try {
    const blob=await exportStudyGif(selected,t=>{time=t;render();viewer.drawNow();},msg=>$("gifStatus").textContent=msg);
    gifUrl=URL.createObjectURL(blob);
    const a=$("gifDownload");a.href=gifUrl;a.download=selected.id+"-corn-study.gif";
    a.hidden=false;$("gifStatus").textContent="GIF ready";
    document.querySelector("main").inert=false;a.click();
  }catch(e){$("gifStatus").textContent="GIF export failed · "+e.message;}
  finally{time=saved;render();document.querySelector("main").inert=false;}
});
$("download").addEventListener("click",()=>{
  const blob=new Blob([exportOBJ(geometry,activeItems)],{type:"text/plain"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=study.id+"-"+view+".obj";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
new ResizeObserver(()=>{if(points.length)drawPlot(evaluate(study.id,params,time/100));}).observe($("plot"));
new MutationObserver(()=>{if(points.length)drawPlot(evaluate(study.id,params,time/100));})
  .observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
const query=new URLSearchParams(location.search);
$("variety").value=query.get("form")==="flint"?"flint":"dent";
const initial=query.get("stage")||"M05";
choose(initial,query.get("view")||(initial==="M06"?"detail":"overview"));
