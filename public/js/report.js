/* BusinessRight information reports: client-side email handoff; nothing is sent by this page. */
(function(SR){
"use strict";
const C=SR.core, form=document.getElementById("reportForm");
if(!C||!form)return;
const $=id=>document.getElementById(id);
const EMAIL=SR.data.REPORT_EMAIL;
const q=new URLSearchParams(location.search);
const COPY={
 en:{crumb:"Report outdated info",kicker:"Help keep this guide accurate",heading:"Report outdated information",lead:"Found an outdated fee, incorrect requirement, broken official link, or missing resource? Tell us what needs reviewing.",
 privacy:"No account needed. This page prepares a message in your email application; it does not send anything automatically. Do not include passwords, personal records, or sensitive information.",
 typeLabel:"What needs correction?",types:["Outdated or inaccurate information","Missing business resource","Broken or incorrect link","Spanish translation","Other information issue"],
 pageLabel:"Affected BusinessRight page",pageHint:"Enter a BusinessRight page. The source page is filled automatically when you use a report link.",
 sectionLabel:"Section or topic (optional)",jurisdictionLabel:"State or jurisdiction (optional)",existingLabel:"What is wrong or outdated?",correctionLabel:"Suggested correction (optional)",sourceLabel:"Official source URL (if available)",sourceHint:"Government agencies and official program websites are preferred. We can still review a report without a source.",
 send:"Prepare email report",github:"Contribute through GitHub ↗",resultHeading:"Your email report is ready",resultDesc:"Your email application may open when you select the button below. Please review and send the message yourself. If it does not open, copy the text and send it to the address shown.",
 toLabel:"Send to:",copy:"Select report text",openEmail:"Open email app",title:"Report outdated information · BusinessRight",subject:"BusinessRight information correction",labels:["Type","Page","Section","Jurisdiction","Problem","Suggested correction","Official source","Language"],invalidPage:"Enter a valid businessright.app page URL."},
 es:{crumb:"Informar de datos desactualizados",kicker:"Ayúdenos a mantener esta guía actualizada",heading:"Informe de información desactualizada",lead:"¿Encontró una tarifa desactualizada, un requisito incorrecto, un enlace roto o un recurso que falta? Envíenos los detalles para revisarlos.",
 privacy:"No necesita una cuenta. Esta página prepara un mensaje en su aplicación de correo; no envía nada automáticamente. No incluya contraseñas, documentos personales ni información confidencial.",
 typeLabel:"¿Qué necesita corrección?",types:["Información desactualizada o incorrecta","Recurso empresarial que falta","Enlace roto o incorrecto","Traducción al español","Otro problema de información"],
 pageLabel:"Página afectada de BusinessRight",pageHint:"Escriba la dirección de una página de BusinessRight. Se completa automáticamente al utilizar un enlace para informar.",
 sectionLabel:"Sección o tema (opcional)",jurisdictionLabel:"Estado o jurisdicción (opcional)",existingLabel:"¿Qué información es incorrecta o desactualizada?",correctionLabel:"Corrección sugerida (opcional)",sourceLabel:"Enlace oficial (si está disponible)",sourceHint:"Preferimos fuentes oficiales, como organismos gubernamentales. Puede informar de un error sin aportar una fuente.",
 send:"Preparar correo",github:"Contribuir en GitHub ↗",resultHeading:"El informe está listo",resultDesc:"Puede abrir su aplicación de correo con el botón de abajo. Revise y envíe el mensaje usted mismo. Si no se abre, copie el texto y envíelo a la dirección indicada.",
 toLabel:"Enviar a:",copy:"Seleccionar el texto",openEmail:"Abrir aplicación de correo",title:"Informar de datos desactualizados · BusinessRight",subject:"Corrección de información en BusinessRight",labels:["Tipo","Página","Sección","Jurisdicción","Problema","Corrección sugerida","Fuente oficial","Idioma"],invalidPage:"Ingrese una dirección válida de businessright.app."}
};
const ids=["outdated","resource","link","translation","other"];
const safePage=value=>{try{const u=new URL(value);return u.protocol==="https:"&&u.hostname==="businessright.app"&&!u.username&&!u.password&&u.port===""&&u.pathname!=="/report/"?u.href:null}catch(e){return null}};
const inputPage=safePage(q.get("page")||"");
$("reportPage").value=inputPage||"https://businessright.app/";
$("reportSection").value=(q.get("section")||"").slice(0,120);
$("reportJurisdiction").value=(q.get("state")||"").slice(0,100);
let lastUrl="";
const dict=()=>COPY[C.es()?"es":"en"];
function render(){
 const t=dict();document.title=t.title;
 document.querySelectorAll("[data-report]").forEach(el=>{const key=el.dataset.report;if(typeof t[key]==="string")el.textContent=t[key]});
 [...$("reportType").options].forEach((o,i)=>{o.textContent=t.types[i]});
 $("reportPage").setCustomValidity("");
 if(lastUrl)$("reportMailLink").href=lastUrl;
}
C.onRender(render);
function compact(v){return v.trim().replace(/\r/g,"").slice(0,1500)}
form.addEventListener("submit",e=>{
 e.preventDefault();
 const t=dict(),p=$("reportPage"),url=safePage(p.value);
 p.setCustomValidity(url?"":t.invalidPage);
 if(!form.reportValidity())return;
 const entries=[
  t.types[ids.indexOf($("reportType").value)]||t.types[0],
  url,compact($("reportSection").value),compact($("reportJurisdiction").value),
  compact($("reportExisting").value),compact($("reportCorrection").value),
  compact($("reportSource").value),C.es()?"Español":"English"
 ];
 const src=entries[6];
 if(src){try{const u=new URL(src);if(!["https:","http:"].includes(u.protocol))throw Error("protocol");}catch(err){$("reportSource").setCustomValidity(C.es()?"Use un enlace http o https válido.":"Use an http or https source URL.");form.reportValidity();return;}}
 $("reportSource").setCustomValidity("");
 const body=entries.map((v,i)=>t.labels[i]+": "+(v||"—")).join("\n\n");
 const subject=t.subject+" — "+entries[0];
 const link="mailto:"+encodeURIComponent(EMAIL)+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
 lastUrl=link;
 $("reportTo").textContent=EMAIL;
 $("reportCopy").value=subject+"\n\n"+body;
 $("reportMailLink").href=link;
 $("reportResult").hidden=false;
 $("reportResult").scrollIntoView({behavior:"smooth",block:"nearest"});
 $("reportMailLink").focus({preventScroll:true});
});
$("reportPage").addEventListener("input",()=>{$("reportPage").setCustomValidity("")});
$("reportSource").addEventListener("input",()=>{$("reportSource").setCustomValidity("")});
$("reportCopyButton").addEventListener("click",()=>{$("reportCopy").focus();$("reportCopy").select()});
}) (window.SR=window.SR||{});
