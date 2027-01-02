// Conditional, reduced-order material models. All coefficients are illustrative
// unless a study explicitly provides a value for the same specimen and method.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pi=Math.PI;
const wetToDry=w=>w/(1-w);
const dryToWet=x=>x/(1+x);
const m=(label,value,unit="")=>({label,value,unit});
const result=(x,y,xLabel,yLabel,metrics,status="Scenario evaluated")=>
  ({x,y,xLabel,yLabel,metrics,status});
function diffusivity(reference,temperature,activation) {
  return reference*1e-10*Math.exp(-activation*1000/8.314*(1/(temperature+273.15)-1/353.15));
}
function slabUptake(minutes,halfMm,d) {
  if(minutes<=0)return 0;
  const time=minutes*60,l=halfMm/1000;
  let sum=0;
  for(let n=0;n<50;n++){
    const k=2*n+1;
    sum+=Math.exp(-k*k*pi*pi*d*time/(4*l*l))/(k*k);
  }
  return clamp(1-8*sum/(pi*pi),0,1);
}

export function evaluate(id,p,t) {
  const f=clamp(t,0,1);
  switch(id) {
    case "M00": {
      const volume=pi*p.length*p.diameter**2/6/1000;
      const fraction=3*f*f-2*f*f*f, mass=volume*p.density;
      return result(f*100,mass*fraction,"Length traversed (%)","Enclosed mass (g)",
        [m("Ellipsoid volume",volume,"cm³"),m("Total assumed mass",mass,"g"),
         m("Mass up to section",mass*fraction,"g")]);
    }
    case "M01": {
      const force=p.force*f, moment=force*p.arm, inertia=pi*p.diameter**4/64;
      const stress=moment*(p.diameter/2)/inertia;
      return result(force,stress,"Applied force (N)","Bending stress (MPa)",
        [m("Bending moment",moment,"N mm"),m("Outer-fiber stress",stress,"MPa"),
         m("Stress / assumed strength",stress/p.strength)],
        stress>=p.strength?"Assumed shank strength reached":"Below assumed strength");
    }
    case "M02": {
      const force=p.mass*9.81*f/p.count, pressure=force/p.area;
      return result(f*100,pressure,"Load applied (%)","Contact pressure (MPa)",
        [m("Force per supported ear",force,"N"),m("Contact pressure",pressure,"MPa"),
         m("Pressure / assumed limit",pressure/p.limit)],
        pressure>=p.limit?"Compression limit reached":"Below assumed compression limit");
    }
    case "M03": {
      const angle=p.angle*f*pi/180;
      const g=p.force*(1-Math.cos(angle))/(p.width/1000);
      return result(p.angle*f,g,"Peel angle (degrees)","Energy release (J/m²)",
        [m("Peel energy release",g,"J/m²"),m("Assumed peel resistance",p.resistance,"J/m²"),
         m("Force per width",p.force/p.width,"N/mm")],
        g>=p.resistance?"Ideal peel criterion reached":"Below ideal peel criterion");
    }
    case "M04": {
      const volume=4*pi*p.rx*p.ry*p.rz/3;
      const defect=volume*f, fraction=100*defect/p.kernelVolume;
      const pressure=p.force/p.area;
      return result(f*100,Math.min(100,fraction),"Defect extent (%)","Estimated volume fraction (%)",
        [m("Ellipsoidal defect volume",Math.min(defect,p.kernelVolume),"mm³"),
         m("Volume fraction",Math.min(100,fraction),"%"),m("Contact pressure proxy",pressure,"MPa")],
        fraction>100?"Defect exceeds assumed kernel volume":"Geometry only · hazards remain unknown");
    }
    case "M05":
    case "M08": {
      const initial=p.initial/100, eq=p.equilibrium/100;
      const x0=wetToDry(initial), xe=wetToDry(eq), hours=p.hours*f*(id==="M08"?24:1);
      const x=xe+(x0-xe)*Math.exp(-p.k*hours), wet=100*dryToWet(x);
      const solids=p.mass*(1-initial), water=solids*x;
      return result(hours/(id==="M08"?24:1),wet,id==="M08"?"Storage time (days)":"Drying time (h)",
        "Moisture, wet basis (%)",
        [m("Moisture, wet basis",wet,"%"),m("Dry solids",solids,"kg"),
         m("Water change",water-p.mass*initial,"kg")],
        id==="M08"?"Moisture scenario · storage safety unverified":"Constant-equilibrium drying scenario");
    }
    case "M06": {
      const radius=Math.sqrt(p.area/pi), inertia=p.area**2/(4*pi);
      const shearCap=(p.direction==="axial"?p.shearAxial:p.shear)*p.area;
      const bendCap=p.bending*inertia/(radius*p.arm);
      const pullCap=p.tension*p.area;
      const root=p.direction==="pull"?pullCap:1/Math.sqrt(1/shearCap**2+1/bendCap**2);
      const cap=Math.min(p.mu*p.normal,p.hand);
      const pressure=p.normal/p.contact;
      const crush=pressure>=p.crush;
      const breakAt=root/p.stiff, slipAt=cap/p.stiff, u=p.travel*f;
      const detached=!crush && root<=cap && u>=breakAt;
      const force=crush||detached?0:Math.min(p.stiff*u,cap);
      const stress=p.direction==="pull"?force/p.area:force*p.arm*radius/inertia;
      const status=crush?"Compression limit reached before loading":
        detached?"Conditional attachment failure":
        p.stiff*u>=cap?"Contact slips or hand force saturates":"Loading attachment";
      return result(u,force,"Imposed displacement (mm)","Transmitted force (N)",
        [m("Assumed attachment failure force",root,"N"),m("Friction / hand force cap",cap,"N"),
         m("Displacement at root threshold",breakAt,"mm"),
         m("Contact pressure",pressure,"MPa"),m("Root stress proxy",stress,"MPa"),
         m("Elastic energy at root threshold",root**2/(2*p.stiff),"mJ")],status);
    }
    case "M07": {
      const angle=90*f*pi/180;
      const w=Math.hypot(p.width*Math.cos(angle),p.thickness*Math.sin(angle));
      const h=Math.hypot(p.width*Math.sin(angle),p.thickness*Math.cos(angle));
      let pass=0;
      for(let i=0;i<180;i++){
        const a=i*pi/360;
        if(Math.hypot(p.width*Math.cos(a),p.thickness*Math.sin(a))<=p.aperture &&
           Math.hypot(p.width*Math.sin(a),p.thickness*Math.cos(a))<=p.aperture)pass++;
      }
      return result(90*f,Math.max(w,h),"Orientation (degrees)","Projected span (mm)",
        [m("Projected width",w,"mm"),m("Projected height",h,"mm"),
         m("Geometric pass at this angle",w<=p.aperture&&h<=p.aperture?"Yes":"No"),
         m("Uniform-angle pass fraction",100*pass/180,"%")],
        "Ideal square opening · no bridging or third-axis tilt");
    }
    case "M09": {
      const minutes=p.minutes*f, l=p.half/1000;
      const d=diffusivity(p.diffusion,p.temperature,p.activation);
      const uptake=slabUptake(minutes,p.half,d);
      const x0=wetToDry(p.initial/100), xe=wetToDry(p.surface/100);
      const x=x0+(xe-x0)*uptake, solids=p.mass*(1-p.initial/100);
      return result(minutes,uptake*100,"Cooking / soaking time (min)","Approach to surface equilibrium (%)",
        [m("Mean moisture",100*dryToWet(x),"% wet basis"),
         m("Water uptake",solids*(x-x0),"kg"),m("Diffusion time scale",l*l/d/60,"min")],
        "Fixed-surface slab model · chemistry and temperature gradients omitted");
    }
    case "M10": {
      const time=f*(p.steep+p.cycles*p.rinse);
      const steepTime=Math.min(time,p.steep);
      const cycles=clamp(Math.floor((time-p.steep+1e-9)/p.rinse),0,p.cycles);
      const d=diffusivity(p.diffusion,p.temperature,p.activation);
      const uptake=slabUptake(steepTime,p.half,d);
      const x0=wetToDry(p.initial/100), xe=wetToDry(p.surface/100);
      const moisture=100*dryToWet(x0+(xe-x0)*uptake);
      const retained=p.solute*(p.retained/(p.retained+p.wash))**cycles;
      const solids=p.solids*(1-p.loss/100)**cycles;
      return result(time,retained,"Steeping and rinsing time (min)","Retained soluble material (g)",
        [m("Retained soluble material",retained,"g"),m("Solute discharged",p.solute-retained,"g"),
         m("Remaining grain dry solids",solids,"kg"),m("Grain solids lost",p.solids-solids,"kg"),
         m("Wash water added",cycles*p.wash,"L"),m("Steep moisture proxy",moisture,"% wet basis")],
        time<p.steep?"Fixed-surface steeping proxy":"Ideal mixing · retained liquid volume held constant");
    }
    case "M11": {
      const diameter=p.input+(p.output-p.input)*f;
      const energy=p.k*(1/diameter-1/p.input);
      const omega=2*pi*p.rpm/60;
      const torque=energy*1000*(p.rate/3600)/omega+p.friction;
      const force=torque/(p.radius/1000);
      return result(diameter,force,"Target particle size (mm)","Estimated hand force (N)",
        [m("Specific energy",energy,"kJ/kg"),m("Torque",torque,"N m"),
         m("Hand force",force,"N"),m("Target size",diameter,"mm")],
        p.output>p.input?"Output size exceeds input size":force>p.hand?"Hand force limit exceeded":"Within assumed hand force");
    }
    case "M12": {
      const w=p.initial/100, target=p.target/100;
      const needed=Math.max(0,(target*p.mass-w*p.mass)/(1-target));
      const added=needed*f, final=(w*p.mass+added)/(p.mass+added);
      const work=p.torque*2*pi*p.rpm/60*p.minutes*60*f;
      const omega=2*pi*p.rpm/60, stress=p.strain*Math.hypot(p.modulus,p.viscosity*omega);
      const torque=stress*p.area*.1*p.radius/1000;
      const volume=p.mass/p.density;
      const dissipation=pi*p.viscosity*omega*p.strain**2*volume*p.rpm*p.minutes*f;
      return result(p.minutes*f,100*final,"Mixing time (min)","Bulk moisture (%)",
        [m("Water needed",needed,"kg"),m("Water added",added,"kg"),
         m("Bulk moisture",100*final,"%"),m("Available mechanical work",work/1000,"kJ"),
         m("Peak shear stress proxy",stress,"kPa"),m("Peak torque proxy",torque,"N m"),
         m("Viscous dissipation proxy",dissipation/1000,"kJ")],
        target<w?"Target requires water removal":torque>p.torque?"Assumed torque limit exceeded":
          "Bulk balance and ideal shear · texture unverified");
    }
    case "M13": {
      const mass=p.volume*p.density*p.fill/100*f;
      const pressure=p.force/p.area;
      return result(f*100,mass*p.release/100,"Fill progress (%)","Released portion mass (g)",
        [m("Filled mass",mass,"g"),m("Released mass",mass*p.release/100,"g"),
         m("Retained mass",mass*(1-p.release/100),"g"),m("Compaction pressure proxy",pressure,"MPa")],
        "Density and release are assumed");
    }
    case "M14": {
      const solids=p.mass*p.solids/100*f, water=p.mass*f-solids+p.water*f;
      const caught=solids*p.capture/100, effluent=solids-caught;
      return result(f*100,effluent,"Batch handled (%)","Solids in liquid (kg)",
        [m("Captured solids",caught,"kg"),m("Solids in liquid",effluent,"kg"),
         m("Liquid water",water,"kg"),m("Total accounted mass",caught+effluent+water,"kg")],
        "Mass balance only · alkalinity and disposal unverified");
    }
    default: throw Error("Unknown stage "+id);
  }
}

export function curve(id,params,steps=120) {
  return Array.from({length:steps+1},(_,i)=>evaluate(id,params,i/steps));
}
