import {readFileSync,writeFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {simulate,grid} from "../web/lab/engine.mjs";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const specs=JSON.parse(readFileSync(resolve(root,"web/lab/specs.json"),"utf8"));
const get=id=>specs.find(s=>s.id===id);
const matrices=[["P04","diam","mu"],["P04R1","diam","mu"],["P13","block","load"],["P14","energy","hand"]].map(([id,x,y])=>({id,x,y,...grid(get(id),{},1701,x,y)}));
const ensembles=[["P08","Missed visible defects"],["P08","Accepted hidden hazards"],["P10","Sound grain retained (kg)"],["P16","Mean mass (g)"]].map(([id,metric])=>{
  const runs=Array.from({length:100},(_,i)=>simulate(get(id),{},Math.imul(i+1,2654435761)>>>0).final);
  const vals=runs.map(r=>r.metrics[metric]);
  return {id,metric,runs:100,complete:runs.filter(r=>r.status==="complete").length,
    min:Math.min(...vals),max:Math.max(...vals),mean:vals.reduce((a,b)=>a+b,0)/vals.length};
});
const data={modelVersion:"1.0",matrixSeed:1701,ensembleSeeds:"(i + 1) * 2654435761 modulo 2^32, i = 0..99",matrices,ensembles};
const content=JSON.stringify(data,null,2)+"\n",path=resolve(root,"data/simulation-stress-study.json");
if(process.argv.includes("--check")){
  if(readFileSync(path,"utf8")!==content)throw Error("Stress study is out of date");
  console.log("OK: two-input matrices and seeded ensembles");
}else{writeFileSync(path,content);console.log("Wrote data/simulation-stress-study.json");}
