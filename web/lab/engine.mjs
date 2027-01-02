// Deterministic, reduced-order teaching models. SI units internally unless named.
const G = 9.81;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rng = (seed = 1701) => () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
};
const normal = r => Math.sqrt(-2 * Math.log(Math.max(1e-12, r()))) * Math.cos(2 * Math.PI * r());
export const cupMl = Math.PI * 20 ** 2 * 40 / 1000;
export const portionMl = (60 * 40 - 4 * (4 ** 2 - Math.PI * 4 ** 2 / 4)) * 20 / 1000;

export function parameters(spec, overrides = {}) {
  const out = {};
  for (const p of spec.params) {
    const v = overrides[p.key] ?? p.value;
    if (!Number.isFinite(v) || v < p.min || v > p.max)
      throw new RangeError(`${p.key} must be in [${p.min}, ${p.max}]`);
    out[p.key] = v;
  }
  return out;
}

function initial(spec, p, seed) {
  const r = rng(seed);
  const s = {t:0, progress:0, output:0, status:"running", reason:"", metrics:{}, aux:{}, visual:[]};
  const a = s.aux;
  switch (spec.family) {
    case "survey": a.values=[]; break;
    case "grip": a.theta=0; a.omega=0; break;
    case "wedge": case "rub": a.x=0; break;
    case "shell":
      a.x=0; a.angle=0; a.maxPush=0; a.maxTorque=0; a.maxTooth=0; a.maxLocal=0;
      // Twelve rows of twelve kernels are an illustrative sampling lattice.
      a.cells=Array.from({length:144},()=>({work:0,detached:false}));
      break;
    case "carry": break;
    case "sort":
      a.items=Array.from({length:Math.round(p.count)},()=>({bad:r()<p.defects/100, hidden:r()<p.hidden/100, u:r()}));
      a.i=0; a.accept=0; a.reject=0; a.missed=0; a.hidden=0; a.false=0; break;
    case "dry": {
      a.dry=p.mass*(1-p.initial/100); a.X=p.initial/(100-p.initial);
      a.Xeq=p.equilibrium/(100-p.equilibrium); a.start=a.X;
      a.goal=p.target/(100-p.target); break;
    }
    case "screen":
      a.items=Array.from({length:240},()=>{
        const debris=r()<p.debris/100;
        return {size:Math.max(0.2, debris ? (r()<0.5 ? 1+3*r() : 15+8*r()) : p.grain+p.spread*normal(r)),
          debris, phase:0};
      }); a.pass=0; break;
    case "beam": break;
    case "heat": a.temp=25; a.energy=0; break;
    case "drain": a.left=p.volume; break;
    case "mill": a.theta=0; a.omega=0; break;
    case "dose": a.filled=0; break;
    case "portion": a.portions=[]; break;
    case "wash": a.film=p.film; break;
    default: throw new Error(`Unknown family ${spec.family}`);
  }
  a.random=r;
  return s;
}
function fail(s, reason) { s.status="failed"; s.reason=reason; }
function done(s, reason="Model target reached") { s.status="complete"; s.reason=reason; s.progress=1; }
function progress(s, x) { s.progress=clamp(x,0,1); }
function releaseEstimate(p,s,x){
  const fraction=-Math.expm1(-p.rate*x);
  s.output=p.kernel*fraction;
  Object.assign(s.metrics,{"Recovered kernel mass (g)":s.output,
    "Residual kernel mass (g)":p.kernel-s.output,"Modeled recovery (%)":100*fraction});
  return 100*fraction>=p.target;
}

function tick(spec, p, s, dt) {
  const a=s.aux, m=s.metrics, r=a.random;
  s.t+=dt;
  switch (spec.family) {
    case "survey": {
      const n=Math.min(Math.round(p.count), Math.floor(s.t/0.1+1e-7));
      while(a.values.length<n) a.values.push(Math.max(1,p.mean+p.sd*normal(r)));
      const v=a.values, mean=v.reduce((x,y)=>x+y,0)/v.length || 0;
      const sd=v.length>1 ? Math.sqrt(v.reduce((x,y)=>x+(y-mean)**2,0)/(v.length-1)) : 0;
      const fit=v.filter(x=>x<=p.fit).length;
      Object.assign(m,{"Measured ears":v.length,"Mean (mm)":mean,"Standard error (mm)":sd/Math.sqrt(v.length||1),"Within upper limit (%)":100*fit/(v.length||1)});
      s.output=fit; s.visual=v.slice(-50); progress(s,v.length/p.count);
      if(v.length>=p.count) done(s); break;
    }
    case "grip": {
      const normalN=spec.id==="P06" ? p.squeeze*p.ratio*p.eff : p.normal;
      const friction=p.mu*normalN*p.radius/1000, hand=p.hand*p.lever/1000;
      const drive=Math.min(friction,hand);
      Object.assign(m,{"Normal force (N)":normalN,"Friction capacity (N m)":friction,
        "Hand torque (N m)":hand,"Transmitted torque (N m)":drive,"Resistance (N m)":p.resist});
      if(drive>p.limit) { fail(s,"Assumed attachment or lever torque limit exceeded"); break; }
      if(drive<=p.resist) { fail(s,friction<=hand ? "Grip slips before detachment" : "Hand torque cannot overcome resistance"); break; }
      a.omega+=(drive-p.resist)/0.04*dt; a.theta+=a.omega*dt;
      m["Twist (deg)"]=a.theta*180/Math.PI;
      progress(s,a.theta/(Math.PI/3)); if(s.progress>=1){s.output=1;done(s,"Assumed detachment angle reached");}
      break;
    }
    case "wedge": {
      const isPalm=spec.id==="P05", b=isPalm?16:18, t=isPalm?3.175:8, L=isPalm?20:40;
      const req=p.load*Math.tan(p.angle*Math.PI/180+Math.atan(p.mu));
      const stress=6*p.load*L/(b*t*t);
      Object.assign(m,{"Required push (N)":req,"Applied push (N)":p.hand,"Root stress (MPa)":stress,"Stress / limit":stress/p.allow});
      if(stress>p.allow){fail(s,"Assumed bending limit exceeded");break;}
      if(p.hand<=req){fail(s,"Wedge stalls under peel resistance");break;}
      a.x=Math.min(L,a.x+50*(1-req/p.hand)*dt);
      m["Insertion (mm)"]=a.x; s.output=a.x;progress(s,a.x/L);
      if(a.x>=L)done(s,"Wedge stroke complete"); break;
    }
    case "rub": {
      const traction=p.mu*p.normal;
      Object.assign(m,{"Available traction (N)":traction,"Release demand (N)":p.release,"Normal force (N)":p.normal});
      if(p.normal>p.damage){fail(s,"Assumed kernel damage threshold exceeded");break;}
      if(traction<=p.release){fail(s,"Insufficient traction to release kernels");break;}
      a.x=Math.min(280,a.x+p.speed*(1-p.release/traction)*dt);
      m["Stroke (mm)"]=a.x;progress(s,a.x/280);
      const recovered=releaseEstimate(p,s,a.x);
      if(a.x>=280){
        if(recovered)done(s,"Stroke and modeled recovery target reached");
        else fail(s,"Modeled recovery below the chosen target");
      } break;
    }
    case "shell": {
      // A conditional friction/work screen, not a fracture or solid-contact solver.
      // Flat tooth crowns occupy 24 mm axially and 10 mm tangentially.
      const bore=spec.id==="P04R1"?34.1:46.8, crown=bore-8;
      const rmm=p.diam/2, omega=p.rpm*2*Math.PI/60, vt=rmm*omega;
      const speed=Math.hypot(vt,p.feed), end=p.travel+24;
      const released=a.cells.filter(c=>c.detached).length;
      const fraction=released/a.cells.length;
      const report=(normal,push,torque,peak,contacts)=>{
        a.maxPush=Math.max(a.maxPush,push);a.maxTorque=Math.max(a.maxTorque,torque);
        a.maxTooth=Math.max(a.maxTooth,peak);
        s.output=p.kernel*fraction;
        Object.assign(m,{"Travel (mm)":a.x,"Rotation (deg)":a.angle*180/Math.PI,
          "Active kernel contacts":contacts,"Total normal load (N)":normal,
          "Peak tooth normal load (N)":peak,"Required axial force (N)":push,
          "Required torque (N m)":torque,"Detached kernels":released,
          "Peak axial force (N)":a.maxPush,"Peak torque (N m)":a.maxTorque,
          "Peak tooth load so far (N)":a.maxTooth,"Peak local load so far (N)":a.maxLocal,
          "Recovered kernel mass (g)":p.kernel*fraction,
          "Residual kernel mass (g)":p.kernel*(1-fraction),"Modeled recovery (%)":100*fraction});
      };
      report(0,0,0,0,0);
      if(p.diam>bore){fail(s,"Circular ear envelope exceeds bare flats");break;}
      if(p.core>=crown){fail(s,"Core envelope has no clearance between opposed crowns");break;}
      if(p.diam<=crown){fail(s,"Ear bypasses the tooth crowns");break;}
      const xNext=Math.min(end,a.x+p.feed*dt), step=(xNext-a.x)/p.feed;
      const angle=a.angle+omega*step/2, x=(a.x+xNext)/2;
      const contacts=[], toothLoads=[0,0,0,0];
      let normal=0, push=0, torque=0, maxLocal=0;
      for(let row=0;row<12;row++){
        const z=x-row*p.travel/11;
        if(z<0||z>24)continue;
        for(let col=0;col<12;col++){
          const cell=a.cells[row*12+col];if(cell.detached)continue;
          const phi=angle+col*2*Math.PI/12+(row%2)*Math.PI/12;
          const tooth=((Math.round(phi/(Math.PI/2))%4)+4)%4;
          const delta=phi-Math.round(phi/(Math.PI/2))*(Math.PI/2);
          if(Math.abs(rmm*Math.sin(delta))>5)continue;
          const penetration=Math.max(0,rmm*Math.cos(delta)-crown/2);
          if(!penetration)continue;
          const n=p.stiff*penetration, friction=p.mu*n;
          const tangential=friction*vt/speed;
          normal+=n;toothLoads[tooth]+=n;maxLocal=Math.max(maxLocal,n);
          push+=friction*p.feed/speed;torque+=tangential*rmm/1000;
          contacts.push({cell,tangential});
        }
      }
      const peak=Math.max(...toothLoads);
      a.maxLocal=Math.max(a.maxLocal,maxLocal);
      report(normal,push,torque,peak,contacts.length);
      if(maxLocal>p.crush){fail(s,"Assumed kernel compression limit exceeded");break;}
      if(peak>p.limit){fail(s,"Assumed per-tooth load limit exceeded");break;}
      if(push>p.hand){fail(s,"Axial force capacity exceeded");break;}
      if(torque>p.torque){fail(s,"Hand torque capacity exceeded");break;}
      for(const {cell,tangential} of contacts){
        if(tangential>=p.shear){
          cell.work+=tangential*vt*step;
          if(cell.work>=p.fracture)cell.detached=true;
        }
      }
      a.x=xNext;a.angle+=omega*step;
      const count=a.cells.filter(c=>c.detached).length;
      s.output=p.kernel*count/a.cells.length;
      Object.assign(m,{"Travel (mm)":a.x,"Rotation (deg)":a.angle*180/Math.PI,
        "Detached kernels":count,"Recovered kernel mass (g)":s.output,
        "Residual kernel mass (g)":p.kernel-s.output,"Modeled recovery (%)":100*count/a.cells.length});
      progress(s,a.x/end);
      if(a.x>=end){
        if(100*count/a.cells.length>=p.target)done(s,"Conditional contact screen reached target");
        else fail(s,"Conditional detachment target not reached");
      }
      break;
    }
    case "carry": {
      const lift=clamp(s.t/1,0,1), f=p.mass*G/2*lift;
      const torque=f*0.01, cap=p.mu*p.normal*0.004;
      const stress=32*(f*0.1/4)/(Math.PI*0.008**3)/1e6;
      Object.assign(m,{"Load per handle (N)":f,"Eccentric torque (N m)":torque,
        "Friction capacity (N m)":cap,"Bar stress proxy (MPa)":stress});
      if(torque>cap){fail(s,"Sleeve rotates under assumed eccentric load");break;}
      if(stress>p.allow){fail(s,"Assumed bar stress limit exceeded");break;}
      progress(s,lift);s.output=p.mass*lift;
      if(lift>=1)done(s,"Quasi-static lift reached"); break;
    }
    case "sort": {
      const n=Math.min(a.items.length,Math.floor(s.t*p.rate+1e-7));
      while(a.i<n){
        const it=a.items[a.i++], reject=it.bad ? it.u<p.detect/100 : it.u<p.false/100;
        if(reject){a.reject++;if(!it.bad)a.false++;}
        else {a.accept++;if(it.bad)a.missed++;if(it.hidden)a.hidden++;}
      }
      Object.assign(m,{"Inspected":a.i,"Accepted":a.accept,"Rejected":a.reject,
        "Missed visible defects":a.missed,"False rejects":a.false,"Accepted hidden hazards":a.hidden});
      s.visual=a.items.slice(0,60).map((it,i)=>({bad:it.bad,processed:i<a.i,hidden:it.hidden,u:it.u}));
      s.output=a.accept;progress(s,a.i/a.items.length);
      if(a.i===a.items.length)done(s,"Inspection complete; food safety remains unverified");break;
    }
    case "dry": {
      const F=p.mass*G/4, M=F*920/4, I=40*40**3/12;
      const stress=6*M/(40*40**2), def=F*920**3/(48*p.E*I);
      Object.assign(m,{"Rail stress (MPa)":stress,"Rail deflection (mm)":def});
      if(stress>p.allow||def>p.deflect){fail(s,"Assumed drying rail limit exceeded");break;}
      if(p.initial<=p.target){m["Moisture wet basis (%)"]=p.initial;done(s,"Initial moisture already meets the chosen target");break;}
      const old=a.X;
      a.X=a.Xeq+(a.X-a.Xeq)*Math.exp(-p.k/3600/Math.max(1,p.mass/5)*dt);
      const wet=100*a.X/(1+a.X), waterRemoved=a.dry*(a.start-a.X);
      s.output=waterRemoved;
      Object.assign(m,{"Moisture wet basis (%)":wet,"Water removed (kg)":waterRemoved,"Dry solids (kg)":a.dry,
        "Effective k (1/h)":p.k/Math.max(1,p.mass/5)});
      const goal=a.dry*(a.start-a.goal);
      progress(s,goal>0?waterRemoved/goal:1);
      if(wet<=p.target){done(s,"Illustrative moisture target reached");}
      else if(!Number.isFinite(old)){fail(s,"Invalid moisture state");}
      break;
    }
    case "screen": {
      if(p.fine>=p.coarse){fail(s,"Fine aperture must be smaller than coarse aperture");break;}
      // Each 0.15 s tick represents one contact. Eight coarse and eight fine contacts.
      const contact=Math.min(16,Math.floor((s.t+1e-7)/0.15));
      while(a.pass<contact){
        const phase=a.pass<8?0:1, aperture=phase===0?p.coarse:p.fine;
        for(const it of a.items) {
          if(it.phase!==phase)continue;
          if(r()<0.85*Math.max(0,1-it.size/aperture)) it.phase++;
        }
        a.pass++;
      }
      const good=a.items.filter(x=>!x.debris), retained=a.items.filter(x=>x.phase===1);
      const accepted=retained.filter(x=>!x.debris).length, lost=good.length-accepted;
      Object.assign(m,{"Contacts":a.pass,"Sound grain retained (kg)":accepted/240*p.mass,
        "Sound grain outside product (kg)":lost/240*p.mass,
        "Debris in product (kg)":retained.filter(x=>x.debris).length/240*p.mass});
      s.visual=a.items.slice(0,60).map(x=>({phase:x.phase,debris:x.debris,size:x.size}));
      s.output=accepted/240*p.mass;progress(s,a.pass/16);
      if(a.pass>=16)done(s,"Screen contacts complete");break;
    }
    case "beam": {
      const fraction=clamp(s.t/2,0,1), F=p.mass*G*fraction/p.slats;
      const M=F*720/4, stress=6*M/(40*20**2), I=40*20**3/12;
      const def=F*720**3/(48*p.E*I);
      Object.assign(m,{"Slat stress (MPa)":stress,"Deflection (mm)":def,"Load per slat (N)":F,
        "Moisture (%)":p.moisture});
      if(p.moisture>p.target){fail(s,"Moisture exceeds the chosen storage gate");break;}
      if(stress>p.allow||def>p.deflect){fail(s,"Assumed slat stress or deflection limit exceeded");break;}
      s.output=p.mass*fraction;progress(s,fraction);if(fraction>=1)done(s,"Static load proxy reached");break;
    }
    case "heat": {
      const small=(75-p.small)/2, large=(95-p.large)/2;
      Object.assign(m,{"Small pocket clearance (mm)":small,"Large pocket clearance (mm)":large});
      if(small<=0||large<=0){fail(s,"A container does not clear its cold-board pocket");break;}
      const volume=p.water+0.75*p.grain;
      if(volume>7.5){fail(s,"Assumed 10 L pot headspace exceeded");break;}
      const C=4180*p.water+1600*p.grain+1000;
      const input=p.power*1000, net=p.eff*input-p.loss*(a.temp-25);
      a.temp=Math.min(100,a.temp+net*dt/C);a.energy+=input*dt/3600000;
      Object.assign(m,{"Temperature (°C)":a.temp,"Input energy (kWh)":a.energy,
        "Net heat rate (W)":net,"Estimated volume (L)":volume});
      s.output=a.temp;progress(s,(a.temp-25)/(p.target-25));
      if(a.temp>=p.target)done(s,"Demonstration temperature reached");break;
    }
    case "drain": {
      const F=p.load*G, M=F*350/4, I=40*3**3/12;
      const stress=6*M/(40*3**2), def=F*350**3/(48*193000*I);
      Object.assign(m,{"Plate stress proxy (MPa)":stress,"Plate deflection proxy (mm)":def});
      if(stress>p.allow||def>p.deflect){fail(s,"Assumed cradle plate limit exceeded");break;}
      const area=p.area*1e-4*(1-p.block/100), head=p.head/1000*(a.left/p.volume);
      const q=0.6*area*Math.sqrt(2*G*head)*1000;
      const amount=Math.min(Math.max(0,a.left-0.1),q*dt);
      const collected=p.volume-a.left;
      Object.assign(m,{"Flow (L/s)":q,"Remaining liquid (L)":a.left,"Collected (L)":collected,"Head (mm)":head*1000});
      if(area<=0){fail(s,"Mesh fully blocked");break;}
      if(collected+amount>p.pan){fail(s,"Catch pan capacity exceeded");break;}
      a.left-=amount;s.output=p.volume-a.left;progress(s,s.output/(p.volume-0.1));
      if(a.left<=0.100001)done(s,"Residual liquid threshold reached");break;
    }
    case "mill": {
      const drive=p.hand*p.radius/1000, load=p.friction+p.energy*1000*p.feed/1000/(2*Math.PI);
      Object.assign(m,{"Hand torque (N m)":drive,"Grinding demand (N m)":load});
      const moment=p.millMass*G*80+drive*1000, stress=6*moment/(100*25**2);
      Object.assign(m,{"Board stress proxy (MPa)":stress,"Board root moment (N m)":moment/1000});
      if(stress>p.allow){fail(s,"Assumed board bending limit exceeded");break;}
      if(drive>p.limit){fail(s,"Assumed mount torque limit exceeded");break;}
      if(drive<=load){fail(s,"Mill stalls at assumed grinding demand");break;}
      a.omega=Math.min(p.rpm*2*Math.PI/60,a.omega+(drive-load)/0.15*dt);
      a.theta+=a.omega*dt;
      s.output=Math.min(p.mass,a.theta/(2*Math.PI)*p.feed/1000);
      m["Speed (rpm)"]=a.omega*60/(2*Math.PI);m["Crank angle (rad)"]=a.theta;m["Processed (kg)"]=s.output;
      progress(s,s.output/p.mass);if(s.output>=p.mass)done(s,"Batch feed processed");break;
    }
    case "dose": {
      const desired=Math.max(0,p.aim+p.bias);
      a.filled=Math.min(desired,a.filled+p.flow*dt);
      const held=Math.min(cupMl,a.filled), spill=Math.max(0,a.filled-cupMl);
      s.output=held*(1-p.loss/100);
      Object.assign(m,{"Cup fill (mL)":held,"Delivered (mL)":s.output,"Spilled (mL)":spill,"Dose error (mL)":s.output-p.aim});
      progress(s,a.filled/(desired||1));
      if(a.filled>=desired){
        if(Math.abs(s.output-p.aim)>p.tol)fail(s,"Dose error exceeds chosen tolerance");
        else done(s,"Dose within chosen tolerance");
      } break;
    }
    case "portion": {
      const n=Math.min(10,Math.floor(s.t/3+1e-7));
      while(a.portions.length<n){
        const fill=1-r()*p.variation/100;
        a.portions.push({filled:portionMl*p.density*fill, released:portionMl*p.density*fill*p.release/100});
      }
      const vals=a.portions.map(x=>x.released), sum=vals.reduce((x,y)=>x+y,0);
      s.output=sum;progress(s,n/10);s.visual=vals;
      Object.assign(m,{"Portions":n,"Mean mass (g)":sum/(n||1),
        "Minimum mass (g)":n?Math.min(...vals):0,"Maximum mass (g)":n?Math.max(...vals):0,
        "Retained mass (g)":a.portions.reduce((v,x)=>v+x.filled-x.released,0)});
      if(n===10){
        if(vals.some(x=>Math.abs(x-p.target)>p.tol))fail(s,"One or more portions exceed tolerance");
        else done(s,"All modeled portions within tolerance");
      } break;
    }
    case "wash": {
      const f=p.load*G/8, stress=32*(f*0.22/4)/(Math.PI*0.006**3)/1e6;
      Object.assign(m,{"Rod stress proxy (MPa)":stress,"Waste volume (L)":p.waste,"Film remaining (g)":a.film});
      if(p.waste>p.capacity){fail(s,"Waste container capacity exceeded");break;}
      if(stress>p.allow){fail(s,"Assumed rod stress limit exceeded");break;}
      a.film=Math.max(0,a.film-p.evap*p.air*dt/60);
      m["Film remaining (g)"]=a.film;s.output=p.film-a.film;progress(s,s.output/p.film);
      if(a.film<=0.01)done(s,"Modeled surface film removed; sanitation unverified");break;
    }
  }
}

// Snapshots omit hidden state and random generators, making traces portable.
function snapshot(s) {
  return {t:s.t,progress:s.progress,output:s.output,status:s.status,reason:s.reason,
    metrics:{...s.metrics},visual:structuredClone(s.visual)};
}
export function simulate(spec, overrides = {}, seed = 1701) {
  const p=parameters(spec,overrides), s=initial(spec,p,seed);
  const steps=Math.ceil(spec.duration/spec.dt), stride=Math.max(1,Math.ceil(steps/360));
  const trace=[snapshot(s)];
  for(let i=1;i<=steps && s.status==="running";i++){
    tick(spec,p,s,Math.max(0,Math.min(spec.dt,spec.duration-s.t)));
    if(s.status==="running" && i===steps){
      s.status="incomplete";
      s.reason=spec.family==="dry" ? "Target not reached within horizon; equilibrium may prevent drying" : "Time horizon reached";
    }
    if(i%stride===0 || s.status!=="running") trace.push(snapshot(s));
  }
  return {parameters:p,seed,trace,final:snapshot(s)};
}
function levels(q,n){
  return Array.from({length:n},(_,i)=>Number(Math.min(q.max,q.min+Math.round((q.max-q.min)*i/(n-1)/q.step)*q.step).toFixed(5)));
}
export function sweep(spec, base = {}, seed = 1701) {
  const p=parameters(spec,base), q=spec.params.find(x=>x.key===spec.sweep);
  return levels(q,9).map(value=>{
    const result=simulate(spec,{...p,[q.key]:value},seed).final;
    return {value,status:result.status,reason:result.reason,t:result.t,output:result.output};
  });
}
export function grid(spec,base={},seed=1701,xKey,yKey){
  const p=parameters(spec,base),x=spec.params.find(q=>q.key===xKey),y=spec.params.find(q=>q.key===yKey);
  if(!x||!y||x===y)throw Error("Choose two different parameters");
  const xs=levels(x,5),ys=levels(y,5);
  return {xs,ys,rows:ys.map(yv=>xs.map(xv=>{
    const f=simulate(spec,{...p,[xKey]:xv,[yKey]:yv},seed).final;
    return {status:f.status,reason:f.reason,t:f.t};
  }))};
}
