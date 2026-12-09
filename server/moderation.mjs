// Private moderation API. All requests require a valid, signed Cloudflare Access token.
export const TRANSITIONS={
 received:["under_review","duplicate","rejected"],
 under_review:["needs_more_info","verified","duplicate","rejected"],
 needs_more_info:["under_review","rejected"],
 verified:["approved","under_review","rejected"],
 approved:["published","under_review"],
 published:[],duplicate:[],rejected:[]
};
export const canTransition=(a,b)=>Array.isArray(TRANSITIONS[a])&&TRANSITIONS[a].includes(b);
const reply=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{"content-type":"application/json","cache-control":"no-store","x-content-type-options":"nosniff"}});
const decode=s=>{const a=s.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(a+"=".repeat((4-a.length%4)%4)),x=>x.charCodeAt(0))};
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function verifyModerator(req,env){
 const team=String(env.ACCESS_TEAM_DOMAIN||""),aud=String(env.ACCESS_APP_AUD||"");
 const allowed=String(env.REPORT_MODERATOR_EMAILS||"").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
 const token=req.headers.get("Cf-Access-Jwt-Assertion")||"";
 if(!/^[a-z0-9-]+\.cloudflareaccess\.com$/i.test(team)||!aud||!allowed.length||token.length>12000)return null;
 const segments=token.split(".");if(segments.length!==3)return null;
 try {
  const head=parse(segments[0]),body=parse(segments[1]),now=Math.floor(Date.now()/1000);
  const issuer="https://"+team;
  if(head.alg!=="RS256"||typeof head.kid!=="string"||body.iss!==issuer||
   !(Array.isArray(body.aud)?body.aud.includes(aud):body.aud===aud)||
   !Number.isInteger(body.exp)||body.exp<=now||!Number.isInteger(body.iat)||body.iat>now+60||
   typeof body.email!=="string"||!allowed.includes(body.email.toLowerCase()))return null;
  const res=await fetch(issuer+"/cdn-cgi/access/certs",{signal:AbortSignal.timeout(5000)});
  if(!res.ok)return null;
  const keys=(await res.json()).keys||[];
  const jwk=keys.find(k=>k.kid===head.kid&&k.kty==="RSA"&&k.alg==="RS256");if(!jwk)return null;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  const data=new TextEncoder().encode(segments[0]+"."+segments[1]);
  return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(segments[2]),data)?{email:body.email.toLowerCase()}:null;
 }catch{return null}
}
const FIELDS="id,received_at,updated_at,closed_at,status,type,page,section,jurisdiction,problem,correction,source,language,reviewer_id,reviewer_notes,linked_issue_url,linked_pr_url";
const validId=v=>/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
export async function moderationApi(req,env,path){
 if(!env.REPORTS_DB||!env.ACCESS_TEAM_DOMAIN||!env.ACCESS_APP_AUD||!env.REPORT_MODERATOR_EMAILS)return reply({error:"unavailable"},503);
 const moderator=await verifyModerator(req,env);
 if(!moderator)return reply({error:"unauthorized"},401);
 const u=new URL(req.url),origin=env.REPORTS_EXPECTED_ORIGIN||"https://businessright.app";
 if(req.method!=="GET"&&req.headers.get("origin")!==origin)return reply({error:"origin_not_allowed"},403);
 if(path==="/api/admin/reports"&&req.method==="GET"){
  const status=u.searchParams.get("status")||"";
  if(status&&!Object.hasOwn(TRANSITIONS,status))return reply({error:"invalid_status"},400);
  try{
   const stmt=env.REPORTS_DB.prepare("SELECT "+FIELDS+" FROM reports "+(status?"WHERE status=? ":"")+"ORDER BY received_at DESC LIMIT 30");
   const results=await (status?stmt.bind(status):stmt).all();
   return reply({reports:results.results||[]});
  }catch{return reply({error:"unavailable"},503)}
 }
 const match=/^\/api\/admin\/reports\/([a-f0-9-]{36})(?:\/(events|status))?$/.exec(path);
 if(!match||!validId(match[1]))return reply({error:"not_found"},404);
 const id=match[1];
 if(req.method==="GET"&&!match[2]){
  try{const record=await env.REPORTS_DB.prepare("SELECT "+FIELDS+" FROM reports WHERE id=?").bind(id).first();
   return record?reply({report:record}):reply({error:"not_found"},404)
  }catch{return reply({error:"unavailable"},503)}
 }
 if(req.method==="GET"&&match[2]==="events"){
  try{const data=await env.REPORTS_DB.prepare("SELECT at,actor_id,action,from_status,to_status,internal_note FROM report_events WHERE report_id=? ORDER BY id ASC LIMIT 500").bind(id).all();return reply({events:data.results||[]})}
  catch{return reply({error:"unavailable"},503)}
 }
 if(req.method!=="POST"||match[2]!=="status")return reply({error:"method_not_allowed"},405);
 if(!(req.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"invalid_content_type"},415);
 if(Number(req.headers.get("content-length")||0)>4096)return reply({error:"payload_too_large"},413);
 let body;
 try{const raw=await req.text();if(new TextEncoder().encode(raw).length>4096)return reply({error:"payload_too_large"},413);body=JSON.parse(raw)}
 catch{return reply({error:"invalid_json"},400)}
 if(!body||typeof body!=="object"||Array.isArray(body))return reply({error:"invalid_data"},400);
 const {status,expectedStatus,note="",issueUrl=null,prUrl=null}=body;
 if(!Object.hasOwn(TRANSITIONS,status)||!Object.hasOwn(TRANSITIONS,expectedStatus)||!canTransition(expectedStatus,status)||
    typeof note!=="string"||note.length>1000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(note))return reply({error:"invalid_transition"},409);
 if(["duplicate","rejected","verified","approved","published"].includes(status)&&!note.trim())return reply({error:"note_required"},400);
 const urlOK=v=>v===null||typeof v==="string"&&/^https:\/\/github\.com\/Frandycode\/business-right\/(issues|pull)\/\d+$/.test(v);
 if(!urlOK(issueUrl)||!urlOK(prUrl)||status==="published"&&!prUrl)return reply({error:"invalid_link"},400);
 const at=new Date().toISOString();
 try{
  // Require a different moderator to approve information verified by a reviewer.
  if(status==="approved"){
    const previous=await env.REPORTS_DB.prepare("SELECT reviewer_id,status FROM reports WHERE id=?").bind(id).first();
    if(!previous||previous.status!=="verified")return reply({error:"state_conflict"},409);
    if(!previous.reviewer_id||previous.reviewer_id===moderator.email)return reply({error:"independent_approval_required"},403);
  }
  const terminal=["published","duplicate","rejected"].includes(status);
  const sql="UPDATE reports SET status=?,updated_at=?,closed_at=?,reviewer_id=?,reviewer_notes=?,linked_issue_url=COALESCE(?,linked_issue_url),linked_pr_url=COALESCE(?,linked_pr_url) WHERE id=? AND status=?"+(status==="approved"?" AND reviewer_id<>?":"");
  const params=[status,at,terminal?at:null,moderator.email,note.trim(),issueUrl,prUrl,id,expectedStatus];
  if(status==="approved")params.push(moderator.email);
  const update=env.REPORTS_DB.prepare(sql).bind(...params);
  const event=env.REPORTS_DB.prepare("INSERT INTO report_events (report_id,at,actor_id,action,from_status,to_status,internal_note) SELECT ?,?,?,?,?,?,? WHERE changes()=1").bind(id,at,moderator.email,"status_changed",expectedStatus,status,note.trim());
  const results=await env.REPORTS_DB.batch([update,event]);
  if(results[0]?.meta?.changes!==1)return reply({error:"state_conflict"},409);
  return reply({id,status});
 }catch{return reply({error:"unavailable"},503)}
}
