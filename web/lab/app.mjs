import {simulate,sweep,grid,parameters} from "./engine.mjs";
import {MeshViewer} from "./viewer.mjs";
import {assembly} from "./assemblies.mjs";
import {drawDiagram} from "./diagram.mjs";
import {exportSimulationGif} from "./gif-export.mjs";
const $=id=>document.getElementById(id);
const version=new URL(import.meta.url).searchParams.get("v")||"dev";
const asset=url=>url+(url.includes("?")?"&":"?")+"v="+encodeURIComponent(version);
const specs=await (await fetch(asset("./specs.json"))).json();
const docNames={
 P01:"P01-ear-grip",P02:"P02-husk-opener",P03:"P03-rubbing-board",P04:"P04-tubular-sheller",P04R1:"P04R1-small-bore-sheller",
 P05:"P05-palm-husker",P06:"P06-ear-grip-pliers",P07:"P07-crate-grip",P08:"P08-sorting-tray",
 P09:"P09-drying-rack",P10:"P10-cleaning-screens",P11:"P11-storage-riser",P12:"P12-cold-cooking-station",
 P13:"P13-drain-station",P14:"P14-wet-mill-station",P15:"P15-water-dosing-cup",
 P16:"P16-portion-form",P17:"P17-wash-waste-station"
};
const viewer=new MeshViewer($("mesh"),$("meshInfo"));
let spec,run,params,frame=0,playing=false,last=0,carry=0,timer,gifUrl;
const option=(value,text)=>{const o=document.createElement("option");o.value=value;o.textContent=text;return o;};
for(const s of specs)$("design").append(option(s.id,`${s.id} · ${s.title}`));
const fmt=x=>Number(x.toFixed(3)).toLocaleString(undefined,{maximumFractionDigits:3});
const time=t=>t>=3600?`${fmt(t/3600)} h`:t>=60?`${fmt(t/60)} min`:`${fmt(t)} s`;
const seed=()=>Math.max(0,Math.min(4294967295,Math.floor(Number($("seed").value)||0)));
function controls(){
  $("params").replaceChildren();
  for(const p of spec.params){
    const div=document.createElement("div");div.className="param";
    const label=document.createElement("label");label.htmlFor="param-"+p.key;label.textContent=p.label;
    const val=document.createElement("output");val.textContent=`${fmt(params[p.key])} ${p.unit}`;label.append(val);
    const input=document.createElement("input");Object.assign(input,{type:"range",id:"param-"+p.key,min:p.min,max:p.max,step:p.step,value:params[p.key]});
    input.addEventListener("input",()=>{params[p.key]=Number(input.value);val.textContent=`${fmt(params[p.key])} ${p.unit}`;pause();clearTimeout(timer);timer=setTimeout(()=>execute(),120);});
    div.append(label,input);$("params").append(div);
  }
}
function pause(){playing=false;$("play").textContent="Play";last=0;carry=0;}
function render(){
  if(!run)return;
  const s=run.trace[frame];$("timeline").value=frame;$("clock").textContent=`${time(s.t)} / ${time(run.final.t)}`;
  $("metrics").replaceChildren();
  for(const [k,v] of Object.entries(s.metrics)){
    const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=typeof v==="number"?fmt(v):String(v);$("metrics").append(dt,dd);
  }
  if(!Object.keys(s.metrics).length){const dt=document.createElement("dt");dt.textContent="Awaiting first step";$("metrics").append(dt);}
  drawDiagram($("diagram"),s,spec,params);
}
function execute(){
  clearTimeout(timer);pause();run=simulate(spec,params,seed());frame=0;
  $("timeline").max=run.trace.length-1;
  const f=run.final, r=$("result");r.className="result "+f.status;
  r.textContent=`Model result · ${f.status} · ${f.reason} · ${time(f.t)}`;
  $("sweepRows").replaceChildren();$("gridTable").replaceChildren();$("gridInfo").textContent="";render();
}
function choosePart(){
  if(!spec.parts.length){viewer.serial++;$("meshInfo").textContent="Crop survey has no CAD mesh.";return;}
  const choice=$("part").value,base=`../models/${spec.id}/`;
  if(choice==="assembly"){
    viewer.loadScene(assembly(spec.id).map(p=>({url:asset(base+p.file),matrix:p.matrix})));
    $("downloadMesh").hidden=true;
  }else{
    viewer.load(asset(base+choice));$("downloadMesh").href=asset(base+choice);$("downloadMesh").download=choice;$("downloadMesh").hidden=false;
  }
}
function clearGif(){
  if(gifUrl){URL.revokeObjectURL(gifUrl);gifUrl=null;}
  $("gifDownload").hidden=true;$("gifStatus").textContent="";
}
function selectDesign(id){
  clearGif();
  spec=specs.find(s=>s.id===id)||specs.find(s=>s.id==="P04");
  $("design").value=spec.id;params=parameters(spec);
  $("title").textContent=`${spec.id} · ${spec.title} · ${spec.milestone}`;
  for(const [el,key] of [["inputSpec","input"],["outputSpec","output"],["mechanism","mechanism"],["equation","equation"],["assumptions","assumptions"],["failure","failure"],["calibrate","calibrate"]])$(el).textContent=spec[key];
  $("designDoc").hidden=!docNames[spec.id];
  $("cornStudy").href=`../corn/?stage=${spec.milestone}${spec.milestone==="M06"?"&view=detail":""}`;
  if(docNames[spec.id])$("designDoc").href=`../designs/${docNames[spec.id]}.html`;
  $("part").replaceChildren();$("part").disabled=!spec.parts.length;
  $("mesh").hidden=!spec.parts.length;$("wire").disabled=!spec.parts.length;$("resetView").disabled=!spec.parts.length;
  if(spec.parts.length){
    $("part").append(option("assembly","Assembly · modeled parts"));
    for(const p of spec.parts)$("part").append(option(p,p.replace(".stl","")));
  }else{$("part").append(option("","No mesh"));$("downloadMesh").hidden=true;}
  const q=spec.params.find(p=>p.key===spec.sweep);
  for(const el of ["gridX","gridY"]){
    $(el).replaceChildren(...spec.params.map(p=>option(p.key,p.label+(p.unit?" ("+p.unit+")":""))));
  }
  $("gridX").value=spec.sweep;$("gridY").value=spec.params.find(p=>p.key!==spec.sweep).key;
  $("sweepText").textContent=`Vary ${q.label.toLowerCase()} from ${q.min} to ${q.max} ${q.unit}.`;
  const url=new URL(location.href);url.searchParams.set("design",spec.id);history.replaceState(null,"",url);
  choosePart();controls();execute();
}
$("design").addEventListener("change",e=>selectDesign(e.target.value));
$("part").addEventListener("change",choosePart);
$("wire").addEventListener("change",e=>{viewer.wire=e.target.checked;viewer.draw();});
$("resetView").addEventListener("click",()=>viewer.reset());
$("timeline").addEventListener("input",e=>{pause();frame=Number(e.target.value);render();});
$("play").addEventListener("click",()=>{
  if(playing){pause();return;}
  if(frame>=run.trace.length-1)frame=0;
  playing=true;$("play").textContent="Pause";last=0;requestAnimationFrame(animate);
});
function animate(now){
  if(!playing)return;
  if(last)carry+=(now-last)/12000*(run.trace.length-1);
  last=now;
  if(carry>=1){const n=Math.floor(carry);carry-=n;frame=Math.min(run.trace.length-1,frame+n);render();}
  if(frame>=run.trace.length-1){pause();return;}requestAnimationFrame(animate);
}
$("step").addEventListener("click",()=>{pause();frame=Math.min(run.trace.length-1,frame+1);render();});
$("rewind").addEventListener("click",()=>{pause();frame=0;render();});
$("run").addEventListener("click",execute);
$("seed").addEventListener("change",execute);
$("defaults").addEventListener("click",()=>{params=parameters(spec);$("seed").value=1701;controls();execute();});
$("exportGif").addEventListener("click",async()=>{
  if(!run)return;
  if(JSON.stringify(run.parameters)!==JSON.stringify(params)||run.seed!==seed())execute();
  pause();clearGif();
  const selected=spec,record=run;
  $("exportGif").disabled=true;$("design").disabled=true;
  try{
    const blob=await exportSimulationGif(selected,record,msg=>$("gifStatus").textContent=msg);
    gifUrl=URL.createObjectURL(blob);
    const a=$("gifDownload");a.href=gifUrl;a.download=selected.id+"-simulation-seed-"+record.seed+".gif";
    a.hidden=false;$("gifStatus").textContent="GIF ready · "+selected.id;
    a.click();
  }catch(e){$("gifStatus").textContent="GIF export failed · "+e.message;}
  finally{$("exportGif").disabled=false;$("design").disabled=false;}
});
$("export").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({modelVersion:"1.1",design:spec.id,...run},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`${spec.id}-simulation.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$("sweep").addEventListener("click",()=>{
  pause();const rows=sweep(spec,params,seed()),q=spec.params.find(p=>p.key===spec.sweep);
  $("sweepRows").replaceChildren();
  for(const r of rows){
    const tr=document.createElement("tr");
    for(const v of [`${fmt(r.value)} ${q.unit}`,r.status,r.reason]){const td=document.createElement("td");td.textContent=v;tr.append(td);}
    const td=document.createElement("td"),b=document.createElement("button");b.textContent="Inspect";
    b.addEventListener("click",()=>{params[q.key]=r.value;controls();execute();$("title").scrollIntoView({behavior:"smooth"});});td.append(b);tr.append(td);$("sweepRows").append(tr);
  }
});
$("gridRun").addEventListener("click",()=>{
  pause();
  const x=$("gridX").value,y=$("gridY").value,table=$("gridTable");
  table.replaceChildren();
  if(x===y){$("gridInfo").textContent="Choose two different inputs.";return;}
  const result=grid(spec,params,seed(),x,y),xp=spec.params.find(p=>p.key===x),yp=spec.params.find(p=>p.key===y);
  $("gridInfo").textContent="Columns · "+xp.label+" ("+xp.unit+") · Rows · "+yp.label+" ("+yp.unit+"). Select a cell to inspect.";
  const row=table.insertRow();row.insertCell().textContent=yp.label;
  for(const v of result.xs){const th=document.createElement("th");th.textContent=fmt(v);row.append(th);}
  result.rows.forEach((cells,i)=>{
    const tr=table.insertRow(),th=document.createElement("th");th.textContent=fmt(result.ys[i]);tr.append(th);
    cells.forEach((cell,j)=>{
      const td=tr.insertCell(),b=document.createElement("button");b.className="grid-"+cell.status;
      b.textContent=cell.status;b.title=cell.reason;
      b.addEventListener("click",()=>{params[x]=result.xs[j];params[y]=result.ys[i];controls();execute();$("title").scrollIntoView({behavior:"smooth"});});
      td.append(b);
    });
  });
});
new ResizeObserver(()=>{if(run)render();}).observe($("diagram"));
selectDesign(new URL(location.href).searchParams.get("design")||"P04");
