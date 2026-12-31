// Placement of exported component meshes from the corresponding OpenSCAD files.
// Purchased hardware and reference workpieces are omitted.
const I=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const T=(x,y,z)=>[1,0,0,x, 0,1,0,y, 0,0,1,z, 0,0,0,1];
const S=(x,y,z)=>[x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1];
const RX=a=>{a*=Math.PI/180;const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0, 0,c,-s,0, 0,s,c,0, 0,0,0,1];};
const RY=a=>{a*=Math.PI/180;const c=Math.cos(a),s=Math.sin(a);return [c,0,s,0, 0,1,0,0, -s,0,c,0, 0,0,0,1];};
const RZ=a=>{a*=Math.PI/180;const c=Math.cos(a),s=Math.sin(a);return [c,-s,0,0, s,c,0,0, 0,0,1,0, 0,0,0,1];};
const M=(a,b)=>Array.from({length:16},(_,i)=>{const r=i>>2,c=i%4;return [0,1,2,3].reduce((v,k)=>v+a[r*4+k]*b[k*4+c],0);});
const chain=(...m)=>m.reduce(M,I);
export function assembly(id){
  const out=[], add=(file,...m)=>out.push({file:file+".stl",matrix:chain(...m)});
  switch(id){
    case "P01":add("block");add("handle",T(45,27.5,0));break;
    case "P02":add("opener");break;
    case "P03":add("board");break;
    case "P04":case "P04R1":
      add("tube");
      for(const a of [0,90,180,270])add("tooth",RZ(a),T(0,(id==="P04R1"?-17.05:-23.3),37.5),RX(-90));
      break;
    case "P05":add("body");add("tongue");break;
    case "P06":add("lever");add("lever",T(0,0,5.7625),S(1,-1,1));break;
    case "P07":add("upper");add("lower");break;
    case "P08":
      add("base");for(const y of [0,330])add("long",T(0,y,10));
      for(const x of [20,500])add("short",T(x,20,10),RZ(90));break;
    case "P09":{
      for(const x of [0,960])for(const y of [0,560])add("post",T(x,y,0));
      for(const z of [100,360]){
        for(const y of [0,560])add("long",T(40,y,z));
        for(const x of [0,960])add("short",T(x,40,z));
        for(const x of [70,430,530,890])add("runner",T(x,0,z+40));
      }
      for(const x of [0,960]){add("wedge",T(x,0,600));add("edge",T(x,0,610),RX(Math.atan(.1)*180/Math.PI));}
      for(const y of [50,300,550])add("batten",T(40,y,610+.1*y),RX(Math.atan(.1)*180/Math.PI));
      // Strap STL uses its own XY plane with endpoints (0,0) and (dx,dz).
      const rear=(x,z,flip,layer)=>add("rearstrap",[1,0,0,x, 0,0,-1,602+2*layer, 0,1,0,z, 0,0,0,1],S(flip?-1:1,1,1));
      const side=(x,y,z,flip)=>add("sidestrap",[0,0,1,x, 1,0,0,y, 0,1,0,z, 0,0,0,1],S(flip?-1:1,1,1));
      rear(19,25,false,0);rear(981,25,true,1);
      side(-4,19,40,false);side(-2,581,40,true);side(1000,19,40,false);side(1002,581,40,true);
      break;
    }
    case "P10":add("ring");add("ring",T(0,0,9));break;
    case "P11":
      for(const x of [0,760])for(const y of [0,360])add("leg",T(x,y,0));
      for(const y of [0,360])add("long",T(40,y,60));
      for(const x of [0,760])add("short",T(x,40,60));
      for(const y of [0,51,102,153,204,255,306,360])add("slat",T(0,y,100));break;
    case "P12":add("board");break;
    case "P13":
      for(const x of [0,350])for(const y of [0,350])add("foot",T(x+(x?50:0),y,0),S(x?-1:1,1,1));
      for(const x of [12.5,362.5])for(const y of [12.5,362.5])add("leg",T(x,y,3));
      add("top",T(0,0,163));
      for(const y of [25,375]){
        add("gusset",T(37.5,y-1.5,163),RX(-90));
        add("gusset",T(362.5,y-1.5,163),RX(-90),S(-1,1,1));
      }
      for(const x of [25,375]){
        add("gusset",T(x+1.5,37.5,163),RZ(90),RX(-90));
        add("gusset",T(x+1.5,362.5,163),RZ(90),RX(-90),S(-1,1,1));
      }break;
    case "P14":add("board");add("plate",T(200,0,-3));break;
    case "P15":add("cup");break;
    case "P16":add("base");add("frame",T(0,0,6));break;
    case "P17":
      for(const y of [0,40,110,180,220])add("long",T(0,y,18),RY(90));
      for(const x of [0,30,90,150,210,270,300])add("short",T(x,0,18),RX(-90));
      for(const x of [30,90,150,210,270])for(const y of [40,110,180])add("peg",T(x,y,18));
      for(const x of [0,300])for(const y of [0,220])add("foot",T(x,y,0));break;
  }
  return out;
}
