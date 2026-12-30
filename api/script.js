const key="AIzaSyAVpDXQ1yzSWznfcderJr0etKV8y6Jyofw";
const project="orbit-e6740";
const endpoints={
pages:async()=>{const r=await fetch("/?f3gz_status="+Date.now(),{cache:"no-store",redirect:"error"});if(!r.ok)throw Error("HTTP "+r.status);return "Reachable"},
auth:async()=>{const r=await fetch("https://identitytoolkit.googleapis.com/v1/projects/"+project+"/config?key="+key,{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);return "Reachable"},
firestore:async()=>{const r=await fetch("https://firestore.googleapis.com/v1/projects/"+project+"/databases/(default)/documents/siteSettings/branding?key="+key,{cache:"no-store"});if(r.status===401||r.status===403)return "Access restricted";if(!r.ok)throw Error("HTTP "+r.status);return "Reachable"}
};
function show(el,label,cls){el.textContent="";const dot=document.createElement("i");dot.className="dot "+cls;el.append(dot,document.createTextNode(label));}
let running=false;
async function refresh(){if(running)return;running=true;const button=document.getElementById("refresh");button.disabled=true;const entries=Object.entries(endpoints);const result=await Promise.all(entries.map(async([id,fn])=>{const el=document.querySelector('[data-service="'+id+'"] small');show(el,"Checking","");try{const timeout=new Promise((_,reject)=>setTimeout(()=>reject(Error("timeout")),9000));const value=await Promise.race([fn(),timeout]);show(el,value,value==="Reachable"?"good":"warn");return value;}catch(e){show(el,"Unavailable","bad");return "Unavailable";}}));const overall=document.getElementById("overall");const failures=result.filter(x=>x==="Unavailable").length;show(overall,failures===0&&result.every(x=>x==="Reachable")?"Operational":failures===result.length?"Unavailable":failures?"Partial outage":"Limited visibility",failures?"bad":result.every(x=>x==="Reachable")?"good":"warn");document.getElementById("checked").textContent="Last checked "+new Date().toLocaleTimeString();button.disabled=false;running=false;}
document.getElementById("refresh").addEventListener("click",refresh);refresh();
