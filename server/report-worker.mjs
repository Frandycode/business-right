import { moderationApi,verifyModerator } from "./moderation.mjs";
import { moderatorDashboard } from "./moderator-dashboard.mjs";
// BusinessRight: private, anonymous intake. This is staged code; no production binding is enabled.
export const allowedTypes = new Set(["outdated","resource","link","translation","other"]);
const within = (s,max) => typeof s==="string" && s.length<=max && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(s);
function validUrl(input, allowExternal=false) {
  try {
    const u=new URL(input);
    if(u.username || u.password || u.port) return false;
    if(allowExternal) return (u.protocol==="https:" || u.protocol==="http:") && u.hostname.length<=253;
    return u.protocol==="https:" && u.hostname==="businessright.app" && u.pathname!=="/report/";
  } catch { return false; }
}
export function validateReport(data) {
  if(!data || typeof data!=="object" || Array.isArray(data)) return null;
  const {type,page,section="",jurisdiction="",problem,correction="",source="",language="en",turnstileToken}=data;
  if(!allowedTypes.has(type) || !within(page,400) || !validUrl(page) ||
     !within(section,120) || !within(jurisdiction,100) || !within(problem,1500) ||
     !problem.trim() || !within(correction,1500) || !within(source,400) ||
     (source && !validUrl(source,true)) || !["en","es"].includes(language) ||
     !within(turnstileToken,2048) || !turnstileToken) return null;
  return {type,page,section:section.trim(),jurisdiction:jurisdiction.trim(),problem:problem.trim(),
          correction:correction.trim(),source:source.trim(),language,turnstileToken};
}
function json(value,status,extra={}) {
  return new Response(JSON.stringify(value),{status,headers:{"content-type":"application/json; charset=utf-8",
    "cache-control":"no-store","x-content-type-options":"nosniff",...extra}});
}
async function verifyTurnstile(token,env,ip) {
  const form=new FormData();
  form.set("secret",env.TURNSTILE_SECRET);
  form.set("response",token);
  if(ip) form.set("remoteip",ip);
  const r=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {method:"POST",body:form,signal:AbortSignal.timeout(5000)});
  if(!r.ok) return false;
  const result=await r.json();
  return result.success===true && result.hostname===(env.REPORTS_EXPECTED_HOSTNAME||"businessright.app") &&
    result.action==="businessright_report";
}
async function intake(request,env) {
  const origin=request.headers.get("origin");
  const expected=env.REPORTS_EXPECTED_ORIGIN||"https://businessright.app";
  if(origin!==expected) return json({error:"origin_not_allowed"},403);
  if(!env.REPORTS_DB || !env.REPORTS_RATE_LIMITER || !env.TURNSTILE_SECRET) return json({error:"temporarily_unavailable"},503);
  if(!(request.headers.get("content-type")||"").toLowerCase().startsWith("application/json")) return json({error:"invalid_content_type"},415);
  const size=Number(request.headers.get("content-length")||0);
  if(!Number.isFinite(size)||size>8192) return json({error:"payload_too_large"},413);
  const ip=request.headers.get("cf-connecting-ip");
  if(!ip) return json({error:"temporarily_unavailable"},503);
  let limit;
  try {limit=await env.REPORTS_RATE_LIMITER.limit({key:ip})} catch {return json({error:"temporarily_unavailable"},503)}
  if(!limit.success) return json({error:"rate_limited"},429,{"retry-after":"60"});
  let text;
  try {
    if(!request.body) return json({error:"invalid_request"},400);
    const reader=request.body.getReader();
    const decoder=new TextDecoder("utf-8",{fatal:true});
    let length=0,parts="";
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      length+=value.byteLength;
      if(length>8192){await reader.cancel();return json({error:"payload_too_large"},413)}
      parts+=decoder.decode(value,{stream:true});
    }
    text=parts+decoder.decode();
  } catch {return json({error:"invalid_request"},400)}
  let data;
  try {data=JSON.parse(text)} catch{return json({error:"invalid_json"},400)}
  const record=validateReport(data);
  if(!record) return json({error:"invalid_report"},400);
  let verified=false;
  try {verified=await verifyTurnstile(record.turnstileToken,env,ip)} catch {return json({error:"verification_unavailable"},503)}
  if(!verified) return json({error:"verification_failed"},403);
  const id=crypto.randomUUID(),timestamp=new Date().toISOString();
  try {
    await env.REPORTS_DB.prepare(
      "INSERT INTO reports (id,received_at,updated_at,status,type,page,section,jurisdiction,problem,correction,source,language) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)"
    ).bind(id,timestamp,timestamp,"received",record.type,record.page,record.section,record.jurisdiction,record.problem,
      record.correction,record.source,record.language).run();
  } catch {
    return json({error:"temporarily_unavailable"},503);
  }
  return json({id,status:"received"},201);
}
export default {
 async fetch(request,env) {
  const u=new URL(request.url);
  if(u.pathname==="/admin/reports/" || u.pathname==="/admin/reports") {
    if(request.method!=="GET") return json({error:"method_not_allowed"},405);
    if(!env.REPORTS_DB) return json({error:"unavailable"},503);
    const identity=await verifyModerator(request,env);
    return identity?moderatorDashboard():json({error:"unauthorized"},401);
  }
  if(u.pathname.startsWith("/api/admin/")) return moderationApi(request,env,u.pathname);
  if(u.pathname==="/api/reports") {
    if(request.method!=="POST") return json({error:"method_not_allowed"},405,{"allow":"POST"});
    return intake(request,env);
  }
  if(u.pathname.startsWith("/api/")) return json({error:"not_found"},404);
  if(!env.ASSETS) return json({error:"assets_unavailable"},503);
  return env.ASSETS.fetch(request);
 }
};
