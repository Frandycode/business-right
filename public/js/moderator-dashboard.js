(function(){
"use strict";
const $=id=>document.getElementById(id),list=$("reportList"),msg=$("feedback");
const transitions={received:["under_review","duplicate","rejected"],under_review:["needs_more_info","verified","duplicate","rejected"],needs_more_info:["under_review","rejected"],verified:["approved","under_review","rejected"],approved:["published","under_review"],published:[],duplicate:[],rejected:[]};
let current=null;
async function get(url){const r=await fetch(url,{credentials:"same-origin",cache:"no-store"});if(!r.ok)throw Error("Request failed ("+r.status+")");return r.json();}
function node(tag,text){const el=document.createElement(tag);el.textContent=String(text??"");return el;}
async function load(){
 msg.textContent="Loading reports…";list.replaceChildren();$("detailSection").hidden=true;current=null;
 try{const d=await get("/api/admin/reports?status="+encodeURIComponent($("statusFilter").value));
  for(const r of d.reports){const li=document.createElement("li"),btn=node("button",r.status+" | "+r.type+" | "+r.jurisdiction+" | "+r.received_at);btn.type="button";btn.addEventListener("click",()=>detail(r.id));li.append(btn);list.append(li)}
  msg.textContent=d.reports.length?d.reports.length+" report(s) loaded.":"No reports in this category.";
 }catch(e){msg.textContent=e.message+" — verify Cloudflare Access and staging bindings."}
}
async function detail(id){
 try{
  const [d,h]=await Promise.all([get("/api/admin/reports/"+id),get("/api/admin/reports/"+id+"/events")]);
  current=d.report;
  const dl=$("reportDetail");dl.replaceChildren();
  for(const k of ["id","status","type","received_at","page","jurisdiction","section","problem","correction","source","language","reviewer_id","reviewer_notes","linked_issue_url","linked_pr_url"]){
   dl.append(node("dt",k.replace(/_/g," ")),node("dd",current[k]));
  }
  const events=$("events");events.replaceChildren();
  for(const e of h.events){events.append(node("li",e.at+" · "+e.actor_id+" · "+e.from_status+" → "+e.to_status+" · "+e.internal_note))}
  const select=$("newStatus");select.replaceChildren();
  for(const s of transitions[current.status]||[]){const op=node("option",s.replaceAll("_"," "));op.value=s;select.append(op)}
  $("statusForm").hidden=select.options.length===0;
  $("reviewNote").value="";
  $("issueUrl").value=current.linked_issue_url||"";
  $("prUrl").value=current.linked_pr_url||"";
  $("detailSection").hidden=false;
 }catch(e){msg.textContent=e.message}
}
$("statusForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!current)return;
 const body={status:$("newStatus").value,expectedStatus:current.status,note:$("reviewNote").value.trim(),
  issueUrl:$("issueUrl").value.trim()||null,prUrl:$("prUrl").value.trim()||null};
 if(!body.note){msg.textContent="Provide a review rationale.";return}
 try{const r=await fetch("/api/admin/reports/"+current.id+"/status",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body),credentials:"same-origin"});
  if(!r.ok)throw Error("Update refused ("+r.status+"). Refresh the report and review its status.");
  await detail(current.id);msg.textContent="Status saved with audit event.";
 }catch(err){msg.textContent=err.message}
});
$("refresh").addEventListener("click",load);$("statusFilter").addEventListener("change",load);load();
})();