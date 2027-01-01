import {encodeGif} from "./gif.mjs";
self.onmessage=({data})=>{
  try{
    const bytes=encodeGif(data,(done,total)=>self.postMessage({progress:done/total}));
    self.postMessage({bytes},[bytes.buffer]);
  }catch(e){self.postMessage({error:e.message});}
};
