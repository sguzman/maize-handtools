// GIF89a encoder for opaque RGBA frames. Uses a shared palette and bounded
// 9-bit LZW dictionaries, resetting before the code width must increase.
function paletteFor(frames) {
  const counts=new Map();
  for(const {data} of frames){
    for(let i=0;i<data.length;i+=16){
      const rgb=(data[i]<<16)|(data[i+1]<<8)|data[i+2];
      counts.set(rgb,(counts.get(rgb)||0)+1);
    }
  }
  return [...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,256).map(([c])=>c);
}
function indexed(data,palette,cache) {
  const out=new Uint8Array(data.length/4);
  for(let i=0,j=0;i<data.length;i+=4,j++){
    const r=data[i],g=data[i+1],b=data[i+2],rgb=(r<<16)|(g<<8)|b;
    let index=cache.get(rgb);
    if(index===undefined){
      let best=Infinity;index=0;
      for(let k=0;k<palette.length;k++){
        const c=palette[k],dr=r-(c>>16),dg=g-((c>>8)&255),db=b-(c&255);
        const distance=2*dr*dr+4*dg*dg+db*db;
        if(distance<best){best=distance;index=k;if(!distance)break;}
      }
      cache.set(rgb,index);
    }
    out[j]=index;
  }
  return out;
}
function lzw(pixels) {
  const bytes=[];let bits=0,buffer=0;
  const emit=code=>{
    buffer|=code<<bits;bits+=9;
    while(bits>=8){bytes.push(buffer&255);buffer>>>=8;bits-=8;}
  };
  let dict=new Map(),next=258,count=0;
  emit(256);let prefix=pixels[0];
  for(let i=1;i<pixels.length;i++){
    const value=pixels[i],key=prefix*256+value,found=dict.get(key);
    if(found!==undefined){prefix=found;continue;}
    emit(prefix);count++;
    if(count>=200){emit(256);dict=new Map();next=258;count=0;}
    else dict.set(key,next++);
    prefix=value;
  }
  emit(prefix);emit(257);
  if(bits)bytes.push(buffer&255);
  return bytes;
}
export function encodeGif({width,height,frames,delay=12,finalDelay=75},progress=()=>{}) {
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>65535||height>65535||!frames.length)
    throw Error("Invalid GIF dimensions or frames");
  for(const f of frames)if(f.data.length!==width*height*4)throw Error("Invalid RGBA frame length");
  for(const d of [delay,finalDelay])if(!Number.isInteger(d)||d<1||d>65535)throw Error("Invalid frame delay");
  const palette=paletteFor(frames),cache=new Map(palette.map((c,i)=>[c,i])),out=[];
  const byte=(...v)=>out.push(...v),word=v=>byte(v&255,(v>>8)&255);
  const ascii=s=>{for(const c of s)byte(c.charCodeAt(0));};
  ascii("GIF89a");word(width);word(height);byte(0xf7,0,0);
  for(let i=0;i<256;i++){const c=palette[i]??0;byte(c>>16,(c>>8)&255,c&255);}
  byte(0x21,0xff,11);ascii("NETSCAPE2.0");byte(3,1,0,0,0);
  frames.forEach((f,i)=>{
    byte(0x21,0xf9,4,4);word(i===frames.length-1?finalDelay:delay);byte(0,0);
    byte(0x2c);word(0);word(0);word(width);word(height);byte(0,8);
    const compressed=lzw(indexed(f.data,palette,cache));
    for(let j=0;j<compressed.length;j+=255){
      const n=Math.min(255,compressed.length-j);byte(n);
      for(let k=0;k<n;k++)byte(compressed[j+k]);
    }
    byte(0);progress(i+1,frames.length);
  });
  byte(0x3b);return Uint8Array.from(out);
}
