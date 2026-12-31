import {readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {resolve,dirname} from "node:path";
import {simulate,sweep} from "../web/lab/engine.mjs";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const specs=JSON.parse(readFileSync(resolve(root,"web/lab/specs.json"),"utf8"));
const args=process.argv.slice(2), overrides={};
let id="P04",seed=1701,mode="run",json=false;
function value(){if(!args.length)throw Error("Missing argument value");return args.shift();}
try{
  while(args.length){
    const a=args.shift();
    if(a==="--id")id=value();
    else if(a==="--seed"){seed=Number(value());if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error("Invalid seed");}
    else if(a==="--set"){
      const pair=value().split("=");if(pair.length!==2||!pair[0]||pair[1]==="")throw Error("Use --set key=value");
      overrides[pair[0]]=Number(pair[1]);
    }else if(a==="--sweep")mode="sweep";
    else if(a==="--report")mode="report";
    else if(a==="--check-report")mode="check";
    else if(a==="--json")json=true;
    else throw Error("Unknown option "+a);
  }
  if(mode==="report"||mode==="check"){
    const data={modelVersion:"1.0",seed:1701,designs:specs.map(s=>({
      id:s.id,baseline:simulate(s,{},1701).final,sweepParameter:s.sweep,sweep:sweep(s,{},1701)
    }))};
    const content=JSON.stringify(data,null,2)+"\n",path=resolve(root,"data/simulation-baseline.json");
    if(mode==="report"){writeFileSync(path,content);console.log("Wrote data/simulation-baseline.json");}
    else {if(readFileSync(path,"utf8")!==content)throw Error("Baseline report is out of date");console.log("OK: simulation baseline and sweeps");}
  }else{
    const s=specs.find(x=>x.id===id);if(!s)throw Error("Unknown design "+id);
    for(const k of Object.keys(overrides))if(!s.params.some(p=>p.key===k))throw Error("Unknown parameter "+k);
    const result=mode==="sweep"?sweep(s,overrides,seed):simulate(s,overrides,seed);
    if(json)console.log(JSON.stringify({modelVersion:"1.0",id,seed,result},null,2));
    else if(mode==="sweep"){
      console.log(id,s.title,"sweep",s.sweep);console.table(result);
    }else {
      console.log(id,s.title,"· seed",seed);console.log("Inputs",result.parameters);
      console.log("Result",result.final.status,"·",result.final.reason,"·",result.final.t.toFixed(2),"s");
      console.table(result.final.metrics);
    }
  }
}catch(e){console.error(e.message);process.exitCode=1;}
