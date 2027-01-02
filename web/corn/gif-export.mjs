import {encodeGif} from "../lab/gif.mjs";

// Capture the current material view and response curve using the same renderer.
export async function exportStudyGif(study, capture, progress=()=>{}) {
  const width=840,height=400,canvas=document.createElement("canvas");
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),frames=[],count=20;
  for(let i=0;i<count;i++){
    capture(100*i/(count-1));
    ctx.fillStyle="#f4f6ef";ctx.fillRect(0,0,width,height);
    ctx.fillStyle="#20342f";ctx.font="bold 21px system-ui";
    ctx.fillText(study.id+" · "+study.title,20,29,800);
    ctx.drawImage(document.getElementById("mesh"),20,46,392,295);
    ctx.fillStyle="#fffefa";ctx.fillRect(428,46,392,295);
    ctx.drawImage(document.getElementById("plot"),428,46,392,295);
    ctx.fillStyle="#52645e";ctx.font="15px system-ui";
    ctx.fillText("Illustrative mesh and conditional model · "+Math.round(100*i/(count-1))+"% of scenario",20,373,790);
    frames.push(ctx.getImageData(0,0,width,height));
    progress("Capturing "+(i+1)+" / "+count);
    if(i%4===3)await new Promise(r=>setTimeout(r,0));
  }
  const data={width,height,frames,delay:12,finalDelay:75};
  if(typeof Worker!=="undefined"){
    try {
      const worker=new Worker(new URL("../lab/gif-worker.mjs",import.meta.url),{type:"module"});
      return await new Promise((resolve,reject)=>{
        worker.onmessage=({data:message})=>{
          if(message.progress!==undefined)progress("Encoding "+Math.round(message.progress*100)+"%");
          if(message.bytes){worker.terminate();resolve(new Blob([message.bytes],{type:"image/gif"}));}
          if(message.error){worker.terminate();reject(Error(message.error));}
        };
        worker.onerror=()=>{worker.terminate();reject(Error("GIF worker unavailable"));};
        worker.postMessage(data);
      });
    }catch{ /* Fall back to the local encoder. */ }
  }
  const bytes=encodeGif(data,(n,total)=>progress("Encoding "+Math.round(n/total*100)+"%"));
  return new Blob([bytes],{type:"image/gif"});
}
