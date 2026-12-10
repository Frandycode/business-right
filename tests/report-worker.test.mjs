import test from "node:test";
import assert from "node:assert/strict";
import {validateReport} from "../server/report-worker.mjs";
const good=()=>({type:"outdated",page:"https://businessright.app/llc/",section:"LLC by state",jurisdiction:"Oklahoma",
  problem:"The filing fee appears out of date.",correction:"",source:"https://www.sos.ok.gov/",language:"en",turnstileToken:"test-token"});
test("accepts bounded anonymous report",()=>{
 const r=validateReport(good());
 assert.equal(r.page,"https://businessright.app/llc/");
 assert.equal(r.problem,"The filing fee appears out of date.");
 assert.equal(r.source,"https://www.sos.ok.gov/");
 assert.equal(r.turnstileToken,"test-token");
});
test("rejects invalid and unsafe input",()=>{
 for(const x of [null,[],{}, {type:"__proto__"}, {...good(),type:"unknown"},
  {...good(),page:"https://businessright.app.evil.invalid/llc/"},
  {...good(),page:"http://businessright.app/llc/"},
  {...good(),page:"https://businessright.app/report/"},
  {...good(),page:"https://user:pass@businessright.app/llc/"},
  {...good(),page:"https://businessright.app:8443/llc/"},
  {...good(),problem:" "}, {...good(),problem:"x".repeat(1501)},
  {...good(),section:"x".repeat(121)}, {...good(),source:"javascript:alert(1)"},
  {...good(),turnstileToken:""}, {...good(),language:"fr"}]) {
   assert.equal(validateReport(x),null);
 }
});
