import {drawDiagram} from "./diagram.mjs";
import {encodeGif} from "./gif.mjs";

// Capture the same state-driven schematic used by the on-page player.
export async function exportSimulationGif(spec,run,onProgress=()=>{}) {
  const width=760,height=412,diagram=document.createElement("canvas"),canvas=document.createElement("canvas");
  diagram.width=700;diagram.height=320;canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const count=Math.min(24,run.trace.length),frames=[];
  for(let i=0;i<count;i++){
    const state=run.trace[Math.round(i*(run.trace.length-1)/(count-1))];
    drawDiagram(diagram,state,spec,run.parameters,{width:700,height:320,pixelRatio:1});
    ctx.fillStyle="#f4f6ef";ctx.fillRect(0,0,width,height);
    ctx.fillStyle="#20342f";ctx.font="bold 22px system-ui";
    ctx.fillText(spec.id+" · "+spec.title,30,31,700);
    ctx.drawImage(diagram,30,48,700,320);
    ctx.fillStyle="#52645e";ctx.font="15px system-ui";
    ctx.fillText("t = "+state.t.toFixed(2)+" s · "+state.status+" · seed "+run.seed,30,395);
    ctx.fillStyle="#cdd9d2";ctx.fillRect(465,382,265,6);
    ctx.fillStyle="#24634e";ctx.fillRect(465,382,265*i/(count-1),6);
    frames.push(ctx.getImageData(0,0,width,height));
    onProgress("Capturing frames "+(i+1)+"/"+count);
    if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));
  }
  const data={width,height,frames,delay:12,finalDelay:75};
  if(typeof Worker!=="undefined"){
    try{
      const worker=new Worker(new URL("./gif-worker.mjs",import.meta.url),{type:"module"});
      return await new Promise((resolve,reject)=>{
        worker.onmessage=({data:message})=>{
          if(message.progress!==undefined)onProgress("Encoding GIF "+Math.round(message.progress*100)+"%");
          if(message.bytes){worker.terminate();resolve(new Blob([message.bytes],{type:"image/gif"}));}
          if(message.error){worker.terminate();reject(Error(message.error));}
        };
        worker.onerror=()=>{worker.terminate();reject(Error("GIF worker unavailable"));};
        worker.postMessage(data);
      });
    }catch{
      // Some browsers or hosting policies disallow module workers.
    }
  }
  onProgress("Encoding GIF");
  const bytes=encodeGif(data,(n,total)=>onProgress("Encoding GIF "+Math.round(n/total*100)+"%"));
  return new Blob([bytes],{type:"image/gif"});
}
