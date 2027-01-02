import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const source = readFileSync(new URL("../web/theme.js", import.meta.url), "utf8");
const key = "maize-handtools.theme";
function setup({saved=null, dark=false, storage=true, media=true}={}) {
  const events = {}, controlEvents = {}, mediaEvents = {};
  const control = {value:"system", addEventListener:(type, fn)=>controlEvents[type]=fn};
  const root = {dataset:{}};
  const preference = {matches:dark, addEventListener:(type, fn)=>mediaEvents[type]=fn};
  let stored = saved;
  const localStorage = {
    getItem:()=>{if(!storage)throw Error("unavailable");return stored;},
    setItem:(k,v)=>{assert.equal(k,key);if(!storage)throw Error("unavailable");stored=v;}
  };
  const document = {documentElement:root, querySelectorAll:()=>[control],
    addEventListener:(type,fn)=>events[type]=fn};
  const window = {addEventListener:(type,fn)=>events[type]=fn};
  runInNewContext(source, {document,window,localStorage,
    matchMedia:media ? ()=>preference : undefined});
  events.DOMContentLoaded();
  return {root,control,get stored(){return stored;},
    choose(value){control.value=value;controlEvents.change();},
    system(dark){preference.matches=dark;mediaEvents.change?.();},
    storage(value,k=key){events.storage({key:k,newValue:value});}};
}
let t=setup({dark:true});
assert.equal(t.root.dataset.theme,"night");
assert.equal(t.control.value,"system");
t.system(false);assert.equal(t.root.dataset.theme,"day");
t.choose("night");assert.equal(t.stored,"night");
t.system(false);assert.equal(t.root.dataset.theme,"night");
t.choose("day");assert.equal(t.root.dataset.theme,"day");
t.storage("night","other");assert.equal(t.root.dataset.theme,"day");
t.storage("system");assert.equal(t.root.dataset.theme,"day");
t.system(true);assert.equal(t.root.dataset.theme,"night");
t.storage(null,null);assert.equal(t.control.value,"system");
t=setup({saved:"day",dark:true});assert.equal(t.root.dataset.theme,"day");
t=setup({saved:"invalid",dark:true});assert.equal(t.control.value,"system");
t=setup({storage:false,dark:true});t.choose("day");assert.equal(t.root.dataset.theme,"day");
t=setup({media:false});assert.equal(t.root.dataset.theme,"day");
console.log("OK: system, day, night, persistence, cross-tab and fallback themes");
