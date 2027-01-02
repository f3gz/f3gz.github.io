/* F3GZ LANGUAGE CHOOSER — v1.1.0 */
(()=> {
 "use strict";
 const LANGS=[
  {id:"en",native:"English"},{id:"es",native:"Español"},{id:"fr",native:"Français"},
  {id:"de",native:"Deutsch"},{id:"pt",native:"Português"},{id:"ja",native:"日本語"},
  {id:"ko",native:"한국어"},{id:"ar",native:"العربية"}
 ];
 const KEY="f3gz_language",CACHE="f3gz_translation_cache_v1";
 const $=id=>document.getElementById(id);
 let active="en",enabled=false,observer=null,working=false,refreshTimer=0,runId=0;
 const originalNodes=new Map(),originalAttrs=new Map(),cache=(()=>{try{return JSON.parse(localStorage.getItem(CACHE)||"{}")}catch(_){return{}}})();
 const skip=node=>{const p=node.parentElement;return !p||p.closest("script,style,noscript,textarea,input,select,option,[contenteditable=true],#f3gzLanguageWrap,[data-no-translate]")};
 function rememberNode(node){if(!originalNodes.has(node))originalNodes.set(node,node.nodeValue)}
 function rememberAttr(el,attr){let map=originalAttrs.get(el);if(!map){map={};originalAttrs.set(el,map)}if(!(attr in map))map[attr]=el.getAttribute(attr)}
 function restore(){
  working=true;
  originalNodes.forEach((value,node)=>{if(node.isConnected)node.nodeValue=value});
  originalAttrs.forEach((attrs,el)=>{if(el.isConnected)Object.entries(attrs).forEach(([a,v])=>v===null?el.removeAttribute(a):el.setAttribute(a,v))});
  working=false;
 }
 async function translateOne(text,lang,id){
  const key=lang+"|"+text;if(cache[key])return cache[key];
  const url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(lang)+"&dt=t&q="+encodeURIComponent(text);
  const response=await fetch(url);if(!response.ok)throw Error("Translation service returned "+response.status);
  const data=await response.json();const result=(data[0]||[]).map(x=>x[0]||"").join("");
  if(id!==runId)return text;
  if(result){cache[key]=result;try{localStorage.setItem(CACHE,JSON.stringify(cache))}catch(_){}}
  return result||text;
 }
 async function pool(items,limit,fn){let next=0;await Promise.all(Array.from({length:limit},async()=>{while(next<items.length){const i=next++;await fn(items[i])}}))}
 async function apply(lang){
  active=LANGS.some(x=>x.id===lang)?lang:"en";const id=++runId;if(observer)observer.disconnect();restore();
  document.documentElement.lang=active;document.documentElement.dir=active==="ar"?"rtl":"ltr";
  const current=$("f3gzLanguageCurrent");if(current)current.textContent=LANGS.find(x=>x.id===active).native;
  LANGS.forEach(x=>{const b=document.querySelector('[data-f3gz-lang="'+x.id+'"]');if(b)b.setAttribute("aria-checked",String(x.id===active))});
  localStorage.setItem(KEY,active);
  if(active==="en"){observe();return}
  const nodes=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){const n=walker.currentNode,t=n.nodeValue.trim();if(t&&!skip(n)){rememberNode(n);nodes.push({node:n,text:t})}}
  const attrs=[];document.querySelectorAll("input[placeholder],input[aria-label],button[aria-label],button[title],img[alt],[title]").forEach(el=>["placeholder","aria-label","title","alt"].forEach(a=>{const v=el.getAttribute(a);if(v&&v.trim()&&!el.closest("#f3gzLanguageWrap")){rememberAttr(el,a);attrs.push({el,attr:a,text:v.trim()})}}));
  const unique=[...new Set([...nodes.map(x=>x.text),...attrs.map(x=>x.text)])],translated=new Map();
  try{await pool(unique,4,async text=>{if(id!==runId)return;translated.set(text,await translateOne(text,active,id))})}
  catch(e){console.warn("F3GZ translation service unavailable",e)}
  if(id!==runId)return;
  working=true;
  nodes.forEach(x=>{if(x.node.isConnected){const value=translated.get(x.text);if(value)x.node.nodeValue=x.node.nodeValue.replace(x.text,value)}});
  attrs.forEach(x=>{if(x.el.isConnected){const value=translated.get(x.text);if(value)x.el.setAttribute(x.attr,value)}});
  working=false;observe();
 }
 function scheduleScan(){if(!enabled||active==="en")return;clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>apply(active),350)}
 function observe(){if(observer)observer.disconnect();observer=new MutationObserver(records=>{if(working||!enabled||active==="en")return;if(records.some(r=>r.type==="childList"||r.type==="characterData"||r.type==="attributes"))scheduleScan()});observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["placeholder","aria-label","title","alt"]})}
 function build(){
  if($("f3gzLanguageWrap"))return;
  const search=$("f3gzSearchToggle");if(!search)return;
  const host=search.closest(".f3gz-search-wrap")||search.parentElement;
  const wrap=document.createElement("div");wrap.id="f3gzLanguageWrap";wrap.className="f3gz-language-wrap";
  const toggle=document.createElement("button");toggle.id="f3gzLanguageToggle";toggle.type="button";toggle.title="Choose language";toggle.setAttribute("aria-label","Choose language");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-haspopup","true");
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  const panel=document.createElement("div");panel.id="f3gzLanguagePanel";panel.className="f3gz-language-panel";panel.hidden=true;panel.innerHTML='<div class="f3gz-language-heading">Choose language</div><div class="f3gz-language-current" id="f3gzLanguageCurrent">English</div><div class="f3gz-language-options" role="radiogroup" aria-label="Languages"></div>';
  const options=panel.querySelector(".f3gz-language-options");
  LANGS.forEach(x=>{const b=document.createElement("button");b.type="button";b.className="f3gz-language-option";b.dataset.f3gzLang=x.id;b.setAttribute("role","radio");b.textContent=x.native;b.onclick=()=>{apply(x.id);panel.hidden=true;toggle.setAttribute("aria-expanded","false")};options.append(b)});
  wrap.append(toggle,panel);host.append(wrap);
  toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden))};
  document.addEventListener("click",e=>{if(!wrap.contains(e.target)){panel.hidden=true;toggle.setAttribute("aria-expanded","false")}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){panel.hidden=true;toggle.setAttribute("aria-expanded","false")}});
  const style=document.createElement("style");style.textContent=`
  .f3gz-search-wrap{display:inline-flex!important;align-items:center!important;gap:7px!important}
  #f3gzLanguageWrap{position:relative;display:inline-flex;align-items:center;flex:0 0 auto;margin:0}
  #f3gzLanguageToggle{display:grid;place-items:center;width:48px;height:48px;min-width:48px;min-height:48px;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--panel2);color:var(--text);cursor:pointer}
  #f3gzLanguageToggle svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  .f3gz-language-panel{position:absolute;z-index:10020;top:calc(100% + 10px);right:0;width:260px;max-width:calc(100vw - 24px);padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--panel);box-shadow:0 14px 36px #000b}
  .f3gz-language-panel[hidden]{display:none!important}.f3gz-language-heading{font-weight:750;font-size:13px}.f3gz-language-current{font-size:11px;color:var(--muted);margin:3px 0 9px}
  .f3gz-language-options{display:grid;grid-template-columns:1fr 1fr;gap:6px}.f3gz-language-option{min-width:0;padding:9px 7px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--text);font-size:12px}
  .f3gz-language-option[aria-checked=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--panel2))}
  html[dir=rtl] .f3gz-language-panel{right:auto;left:0}
  @media(max-width:620px){#f3gzLanguageToggle{width:42px;height:42px;min-width:42px;min-height:42px}.f3gz-language-panel{position:fixed;top:calc(72px + env(safe-area-inset-top));right:12px;width:min(260px,calc(100vw - 24px))}html[dir=rtl] .f3gz-language-panel{right:auto;left:12px}}
  `;
  document.head.append(style);observe();apply(localStorage.getItem(KEY)||"en");
 }
 function setInstalled(value){enabled=!!value;const wrap=$("f3gzLanguageWrap");if(enabled){build();if(wrap)wrap.hidden=false}else if(wrap)wrap.hidden=true}
 window.F3GZLanguageChooserSetInstalled=setInstalled;
 function watch(){let attempts=0;const connect=()=>{if(typeof db==="undefined"||!db||!db.collection){if(++attempts<80)setTimeout(connect,250);return}db.collection("siteSettings").doc("addons").onSnapshot(s=>{const state=(s.exists?s.data()||{}:{})["language-chooser"]||{};setInstalled(state.installed===true&&state.enabled!==false)},e=>{console.warn("F3GZ Language Chooser state unavailable",e);setInstalled(false)})};connect()}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch,{once:true});else watch();
})();