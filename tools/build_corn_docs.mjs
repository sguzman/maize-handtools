import {readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {studies,sources} from "../web/corn/studies.mjs";
const path=fileURLToPath(new URL("../docs/corn-studies.md",import.meta.url));
const lines=[
  "# Corn study notes","",
  "This is the material counterpart to the device audit. The [interactive corn studies](https://sguzman.github.io/maize-handtools/corn/) provide rotatable meshes, OBJ export, adjustable response curves and links to each device. The meshes are illustrative geometry, not scans of local maize. See the [measurement plan](corn-method.md) for calibration and evidence gaps.","",
  "Every numerical default is a scenario assumption. Published observations are described in the source notes and do not calibrate the local crop. The models do not establish food safety, tool reliability or actual yield.",""
];
for(const s of studies){
  lines.push("## "+s.id+" · "+s.title,"", "**Input state** — "+s.input,"",
    "**Expected output** — "+s.output,"","**Material structure** — "+s.anatomy,"",
    "**Mechanism** — "+s.mechanism,"","**Model** — "+s.equation,"",
    "**Limits** — "+s.limits,"","**Measurements** — "+s.measure,"",
    (s.device?"Related device "+s.device+". ":"")+ "[Open this study](https://sguzman.github.io/maize-handtools/corn/?stage="+s.id+").","",
    "| Parameter | Scenario range | Default |","| --- | --- | --- |");
  for(const f of s.fields){
    const range=f.options?f.options.map(x=>x[1]).join(" / "):f.min+"–"+f.max+" "+f.unit;
    const value=f.options?f.options.find(x=>x[0]===f.value)[1]:f.value+" "+f.unit;
    lines.push("| "+f.label+" | "+range+" | "+value+" |");
  }
  lines.push("","Sources "+s.sources.map(k=>sources[k].title).join(" · ")+".","");
}
lines.push("## Research sources","");
for(const s of Object.values(sources))lines.push("- ["+s.title+"]("+s.url+") — "+s.note);
const content=lines.join("\n").trimEnd()+"\n";
if(process.argv.includes("--check")){
  if(readFileSync(path,"utf8")!==content)throw Error("Corn study notes are out of date");
  console.log("OK: corn study notes");
}else{writeFileSync(path,content);console.log("Wrote corn study notes");}
