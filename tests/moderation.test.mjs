import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import {canTransition,verifyModerator,moderationApi} from "../server/moderation.mjs";
import worker from "../server/report-worker.mjs";
const origin="https://businessright.app";
const id="9b164ac0-06b7-45ce-ac54-c81f2bef1215";
const env={ACCESS_TEAM_DOMAIN:"example.cloudflareaccess.com",ACCESS_APP_AUD:"test-audience",
 REPORT_MODERATOR_EMAILS:"reviewer@example.com",REPORTS_DB:{prepare(){throw Error("should not touch DB")}}};
const json=async r=>({status:r.status,body:await r.json()});
test("moderation statuses enforce explicit transition rules",()=>{
 assert.equal(canTransition("received","under_review"),true);
 assert.equal(canTransition("under_review","verified"),true);
 assert.equal(canTransition("verified","approved"),true);
 assert.equal(canTransition("approved","published"),true);
 assert.equal(canTransition("received","published"),false);
 assert.equal(canTransition("published","under_review"),false);
 assert.equal(canTransition("__proto__","published"),false);
});
test("private routes reject missing and forged access credentials before querying D1",async()=>{
 for(const route of ["/api/admin/reports","/api/admin/reports/"+id,"/api/admin/reports/"+id+"/events"]){
  const r=await worker.fetch(new Request(origin+route),env);
  assert.equal(r.status,401);
  assert.equal((await r.json()).error,"unauthorized");
 }
 assert.equal((await worker.fetch(new Request(origin+"/admin/reports/"),env)).status,401);
 const forged=new Request(origin+"/api/admin/reports",{headers:{"Cf-Access-Jwt-Assertion":"fake.token.header"}});
 assert.equal((await moderationApi(forged,env,"/api/admin/reports")).status,401);
});
test("disabled bindings fail closed",async()=>{
 const r=await moderatorCall("/api/admin/reports",{},null);
 assert.equal(r.status,503);
});
async function moderatorCall(path,settings=env,token=null,init={}){
 const headers={...(init.headers||{})};
 if(token)headers["Cf-Access-Jwt-Assertion"]=token;
 return worker.fetch(new Request(origin+path,{...init,headers}),settings);
}
test("RS256 verification pins issuer, audience, signature, expiry, and permitted email",async()=>{
 const kp=await webcrypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,
  publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
 const pub=await webcrypto.subtle.exportKey("jwk",kp.publicKey);
 Object.assign(pub,{kid:"test-key",alg:"RS256",use:"sig"});
 const encode=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
 const now=Math.floor(Date.now()/1000);
 const sign=async payload=>{
  const body=encode(payload),head=encode({alg:"RS256",kid:"test-key",typ:"JWT"});
  const data=new TextEncoder().encode(head+"."+body);
  const sig=await webcrypto.subtle.sign("RSASSA-PKCS1-v1_5",kp.privateKey,data);
  return head+"."+body+"."+Buffer.from(sig).toString("base64url");
 };
 const oldFetch=globalThis.fetch;
 globalThis.fetch=async url=>{
  assert.equal(url,"https://example.cloudflareaccess.com/cdn-cgi/access/certs");
  return new Response(JSON.stringify({keys:[pub]}),{status:200});
 };
 try{
  const valid={iss:"https://example.cloudflareaccess.com",aud:["test-audience"],email:"reviewer@example.com",
   iat:now-10,exp:now+300};
  const token=await sign(valid);
  const request=t=>new Request(origin+"/api/admin/reports",{headers:{"Cf-Access-Jwt-Assertion":t}});
  assert.deepEqual(await verifyModerator(request(token),env),{email:"reviewer@example.com"});
  for(const alteration of [{...valid,aud:["other-audience"]},{...valid,iss:"https://evil.example"},
    {...valid,exp:now-1},{...valid,email:"outsider@example.com"}]){
   assert.equal(await verifyModerator(request(await sign(alteration)),env),null);
  }
  const forged=token.slice(0,-5)+"abcde";
  assert.equal(await verifyModerator(request(forged),env),null);
 }finally{globalThis.fetch=oldFetch}
});
