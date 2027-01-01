import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {encodeGif} from "../web/lab/gif.mjs";

// Independent GIF reader for round-trip tests, including LZW clear codes.
function decodeGif(bytes){
  let p=0;
  const u=()=>bytes[p++],word=()=>u()|(u()<<8),str=n=>String.fromCharCode(...bytes.slice(p,p+=n));
  assert.equal(str(6),"GIF89a");
  const width=word(),height=word(),flags=u();u();u();
  const palette=Array.from({length:1<<((flags&7)+1)},()=>[u(),u(),u()]);
  const blocks=()=>{const a=[];for(let n=u();n;n=u())for(let i=0;i<n;i++)a.push(u());return a;};
  const frames=[],delays=[];
  let delay=0;
  while(p<bytes.length){
    const tag=u();
    if(tag===0x3b)break;
    if(tag===0x21){
      const kind=u();
      if(kind===0xf9){assert.equal(u(),4);u();delay=word();u();assert.equal(u(),0);}
      else blocks();
      continue;
    }
    assert.equal(tag,0x2c);assert.equal(word(),0);assert.equal(word(),0);
    assert.equal(word(),width);assert.equal(word(),height);assert.equal(u(),0);
    const minimum=u(),data=blocks(),clear=1<<minimum,end=clear+1;
    let bit=0,size=minimum+1,dict,next,previous=null,indices=[];
    const reset=()=>{dict=Array.from({length:clear},(_,i)=>[i]);next=end+1;size=minimum+1;previous=null;};
    const code=()=>{let n=0;for(let k=0;k<size;k++,bit++)n|=((data[bit>>3]>>(bit&7))&1)<<k;return n;};
    reset();
    while(bit<data.length*8){
      const c=code();
      if(c===clear){reset();continue;}
      if(c===end)break;
      const entry=dict[c]??(c===next&&previous?[...previous,previous[0]]:null);
      assert.ok(entry,"Invalid LZW code "+c);
      indices.push(...entry);
      if(previous){dict[next++]=[...previous,entry[0]];if(next===(1<<size)&&size<12)size++;}
      previous=entry;
    }
    assert.equal(indices.length,width*height);
    frames.push(indices.map(i=>palette[i].join(",")));delays.push(delay);
  }
  return {width,height,frames,delays};
}
const width=180,height=120;
let seed=1234567;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>26;}
const frames=Array.from({length:3},(_,f)=>{
  const data=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<width*height;i++){
    const c=f===0?((i>>4)&63):rand();
    data.set([((c>>4)&3)*80,((c>>2)&3)*80,(c&3)*80,255],i*4);
  }
  return {data};
});
const bytes=encodeGif({width,height,frames,delay:12,finalDelay:75});
assert.deepEqual(bytes,encodeGif({width,height,frames,delay:12,finalDelay:75}));
const decoded=decodeGif(bytes);
assert.deepEqual(decoded.delays,[12,12,75]);
for(let f=0;f<frames.length;f++)for(let i=0;i<width*height;i++){
  const d=frames[f].data;assert.equal(decoded.frames[f][i],[d[4*i],d[4*i+1],d[4*i+2]].join(","));
}
assert.throws(()=>encodeGif({width:0,height,frames}),/dimensions/);
assert.throws(()=>encodeGif({width,height,frames:[{data:new Uint8Array(4)}]}),/length/);
if(process.argv[2])writeFileSync(process.argv[2],bytes);
console.log("OK: GIF89a animation, palette, LZW round-trip and frame delays");
