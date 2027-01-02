// State-driven schematic. Geometry is illustrative and is not a CAD assembly.
import {cupMl,portionMl} from "./engine.mjs";
export function drawDiagram(canvas,s,spec,p,options={}) {
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const ctx=canvas.getContext("2d"), W=700,H=320, dpr=options.pixelRatio??Math.min(2,devicePixelRatio||1);
  const w=Math.max(1,options.width??canvas.clientWidth),h=Math.max(1,options.height??canvas.clientHeight);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.clearRect(0,0,W,H);
  const ink="#243b42",metal="#779ca5",light="#dce8e5",corn="#e6bd65",leaf="#659774",water="#58a9c7",bad="#c6614d";
  const rect=(x,y,w,h,c,stroke=ink)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);}};
  const line=(x,y,X,Y,c=ink,n=2)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=n;ctx.stroke();};
  const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();};
  const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.stroke();};
  const label=(x,y,t,c=ink)=>{ctx.fillStyle=c;ctx.font="15px system-ui";ctx.fillText(t,x,y);};
  const arrow=(x,y,X,Y,c=bad)=>{line(x,y,X,Y,c,3);const a=Math.atan2(Y-y,X-x);
    line(X,Y,X-10*Math.cos(a-.5),Y-10*Math.sin(a-.5),c,3);line(X,Y,X-10*Math.cos(a+.5),Y-10*Math.sin(a+.5),c,3);};
  const ear=(x,y,scale=1,angle=0)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
    oval(0,0,66,24,corn);
    for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++){
      const xx=j*12, yy=k*10;
      if((xx/64)**2+(yy/23)**2<.9)oval(xx,yy,5,4,"#f4d98c");
    }
    poly([[-58,0],[-85,12],[-54,13],[-35,22]],leaf);ctx.restore();
  };
  const m=s.metrics||{}, f=s.progress||0;
  line(30,280,670,280,"#aabbb9",1);
  switch(spec.family){
    case "survey":
      label(30,30,"Measured synthetic diameters");
      if(s.visual?.length){const vals=s.visual, lo=20,hi=75;
        vals.forEach((v,i)=>{const x=45+(v-lo)/(hi-lo)*605;line(x,65+(i%5)*39,x,82+(i%5)*39,metal,5);});
      }
      line(45,260,650,260);label(45,300,"20 mm");label(590,300,"75 mm");break;
    case "grip": {
      const angle=(m["Twist (deg)"]||0)*Math.PI/180;
      rect(575,35,35,245,"#9c8a62");line(575,150,520,150,leaf,13);
      ear(454,150,0.8,0);
      ctx.save();ctx.translate(390,150);ctx.rotate(-angle*.45);
      ear(0,0,1,0);
      if(spec.id==="P06"){
        poly([[-125,-50],[-15,-38],[65,-27],[65,-15],[-15,-20],[-125,-38]],metal);
        poly([[-125,50],[-15,38],[65,27],[65,15],[-15,20],[-125,38]],metal);
        oval(-20,0,8,8,light);
      }else{
        rect(-65,-34,108,10,metal);rect(-25,23,47,13,leaf);
        rect(-18,34,19,71,metal);
      }ctx.restore();arrow(250,75,290,112);label(45,43,"Hand torque → contact friction → stalk");
      label(490,305,"Stalk");break;
    }
    case "wedge":
      ear(445,204,1.55);
      poly([[325,175],[530,175-48*f],[565,145-48*f],[370,165]],leaf);
      poly([[40+140*f,145],[240+140*f,145],[330+140*f,168],[320+140*f,182],[240+140*f,163],[40+140*f,163]],metal);
      arrow(40,112,180,112);label(35,91,"Push");label(410,45,"Leaf lifts at the blunt tip");break;
    case "rub":
      rect(85,214,525,22,metal);
      for(let x=100;x<600;x+=28)rect(x,205,11,9,light);
      ear(160+f*365,180,1.05,f*2*Math.PI);
      arrow(110,97,240,97);arrow(310,95,310,145);label(110,80,"Stroke");label(322,111,"Normal force");
      for(let i=0;i<Math.floor(f*16);i++)oval(130+(i*27)%430,252+(i%3)*5,5,3,corn);break;
    case "shell": {
      // One axial tooth station, plus a separate view across the square tube.
      rect(180,91,240,18,metal);rect(180,211,240,18,metal);
      rect(261,109,77,12,metal);rect(261,199,77,12,metal);
      ear(55+f*385,160,0.82,0);
      arrow(35,75,135,75);label(35,56,"Axial feed");
      label(184,76,"One tooth station");
      const cx=565,cy=158;
      rect(cx-61,cy-61,122,122,metal);
      rect(cx-53,cy-53,106,106,light);
      for(const [x,y,w,h] of [[cx-15,cy-53,30,13],[cx-15,cy+40,30,13],
        [cx-53,cy-15,13,30],[cx+40,cy-15,13,30]])rect(x,y,w,h,metal);
      oval(cx,cy,46,46,corn);oval(cx,cy,Math.min(36,46*p.core/p.diam),
        Math.min(36,46*p.core/p.diam),light);
      ctx.beginPath();ctx.arc(cx,cy,72,-2.6,-0.7);ctx.strokeStyle=bad;ctx.lineWidth=3;ctx.stroke();
      arrow(cx+55,cy-46,cx+59,cy-39);label(499,57,"Across tube");
      const count=m["Detached kernels"]||0;
      for(let i=0;i<Math.min(22,Math.ceil(count/144*22));i++)
        oval(225+(i*31)%180,245+(i%3)*7,5,3,corn);
      label(35,302,`Rotation ${(m["Rotation (deg)"]||0).toFixed(0)}° · ${count} / 144 conditional detachments`);
      break;
    }
    case "carry": {
      const y=155-65*f;
      rect(180,y,340,105,light);for(let x=200;x<510;x+=35)line(x,y+12,x,y+95,metal,4);
      rect(155,y+5,42,17,metal);rect(505,y+5,42,17,metal);
      arrow(175,y-12,175,y-60);arrow(525,y-12,525,y-60);
      label(235,35,"Two handles share the load");break;
    }
    case "sort":
      rect(55,65,410,190,light);rect(505,140,135,115,"#ebd5cc");
      (s.visual||[]).forEach((it,i)=>{
        const x=78+(i%10)*38,y=85+Math.floor(i/10)*28;
        oval(x,y,12,7,it.processed ? (it.bad?bad:leaf) : corn);
      });
      label(76,48,"Inspection surface");label(505,122,"Reject bin");break;
    case "dry": {
      const wet=m["Moisture wet basis (%)"]??p.initial;
      rect(85,220,530,15,metal);for(let i=0;i<5;i++)ear(145+i*100,194,.56);
      for(let i=0;i<Math.round(wet/2);i++){
        const x=120+(i*41)%470,y=160-((s.t/300*13+i*23)%95);
        arrow(x,y,x+12,y-12,water);
      }
      label(85,45,"Air exchange");label(85,65,`Moisture: ${wet.toFixed(1)}% wet basis`);break;
    }
    case "screen":
      rect(100,70,500,12,metal);rect(100,170,500,12,metal);rect(100,260,500,12,metal);
      (s.visual||[]).forEach((it,i)=>{
        const x=115+(i%12)*42,y=55+it.phase*90+(Math.floor(i/12)%3)*12;
        oval(x,y,Math.min(10,3+it.size/2),5,it.debris?bad:corn);
      });
      label(105,44,"Coarse screen");label(105,155,"Fine screen");break;
    case "beam": {
      const bend=Math.min(30,(m["Deflection (mm)"]||0)*4);
      rect(110,193,35,55,metal);rect(555,193,35,55,metal);
      ctx.beginPath();ctx.moveTo(110,185);ctx.quadraticCurveTo(350,185+bend*2,590,185);
      ctx.strokeStyle=ink;ctx.lineWidth=10;ctx.stroke();
      rect(260,95,180,80,light);arrow(350,45,350,90);
      label(115,30,"Central-load proxy · deflection exaggerated");break;
    }
    case "heat": {
      const temp=m["Temperature (°C)"]??25, col=Math.round(130+Math.min(90,temp)*.7);
      rect(180,90,340,150,light);rect(194,120,312,105,`rgb(${col},155,122)`);
      rect(160,76,380,14,metal);rect(300,65,100,11,metal);
      for(let i=0;i<5;i++)poly([[230+i*55,267],[247+i*55,242],[260+i*55,267]],corn);
      label(190,45,`Temperature ${temp.toFixed(1)} °C`);break;
    }
    case "drain": {
      const left=m["Remaining liquid (L)"]??p.volume;
      rect(130,85,440,18,metal);rect(150,103,20,145,metal);rect(530,103,20,145,metal);
      poly([[220,82],[245,160],[455,160],[480,82]],light);
      const hh=clamp(left/p.volume,0,1)*50;rect(248,157-hh,204,hh,water,null);
      rect(185,238,330,25,metal);rect(195,243,310,12,water,null);
      if(s.status==="running"&&p.block<100)for(let i=0;i<7;i++)oval(255+i*32,167+((s.t*75+i*11)%66),3,5,water);
      label(150,48,"Basket supported by cradle");break;
    }
    case "mill": {
      rect(245,100,210,105,metal);poly([[260,55],[440,55],[410,100],[290,100]],light);
      const ang=m["Crank angle (rad)"]||0;
      oval(440,155,24,24,light);line(440,155,440+65*Math.cos(ang),155+65*Math.sin(ang),ink,6);
      oval(440+65*Math.cos(ang),155+65*Math.sin(ang),10,10,corn);
      rect(180,220,350,15,metal);poly([[195,238],[210,270],[300,270],[315,238]],light);
      label(48,50,"Crank → grinding discs");break;
    }
    case "dose": {
      const fill=Math.min(1,(m["Cup fill (mL)"]||0)/cupMl);
      rect(160,80,130,165,light);rect(165,240-150*fill,120,150*fill,water,null);
      rect(290,130,180,18,metal);arrow(500,90,500,200,water);
      label(145,50,"Fill to rim");label(475,230,"Transfer");break;
    }
    case "portion":
      rect(140,233,420,18,metal);
      rect(235,200,230,32,corn);
      rect(190,185-110*f,44,48,metal);rect(466,185-110*f,44,48,metal);
      rect(234,185-110*f,232,12,metal);
      label(115,45,"Level cavity, then lift frame");label(250,300,`${portionMl.toFixed(2)} mL nominal cavity`);break;
    case "wash": {
      const film=m["Film remaining (g)"]??p.film;
      rect(110,244,480,16,metal);
      for(let x=150;x<=550;x+=65)line(x,243,x+16,105,metal,7);
      for(let i=0;i<5;i++){ctx.save();ctx.translate(170+i*75,145);ctx.rotate(-.25);rect(-15,-38,30,75,light);ctx.restore();}
      for(let i=0;i<Math.ceil(8*film/p.film);i++)oval(155+i*52,90,4,7,water);
      label(110,45,"Clean utensils drain and dry");label(110,300,"Waste collected separately");break;
    }
  }
  if(s.status==="failed"||s.status==="incomplete")label(480,23,"Model stopped",bad);
}
