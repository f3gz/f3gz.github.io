/* F3GZ LANGUAGE CHOOSER — v1.1.0 */
(()=> {
 "use strict";
 const LANGS=[
  {id:"en",native:"English"},{id:"es",native:"Español"},{id:"fr",native:"Français"},
  {id:"de",native:"Deutsch"},{id:"pt",native:"Português"},{id:"ja",native:"日本語"},
  {id:"ko",native:"한국어"},{id:"ar",native:"العربية"}
 ];
 const FALLBACK={
 es:{"Discover":"Descubrir","News":"Noticias","Submit":"Enviar","Report":"Reportar","About":"Acerca de","Search":"Buscar","Choose language":"Elegir idioma","Discord Servers":"Servidores de Discord","Websites":"Sitios web","View full details":"Ver todos los detalles","Open":"Abrir","Featured":"Destacado","Discord":"Discord","No listings found.":"No se encontraron listados.","F3GZ Settings":"Configuración de F3GZ","Site effects":"Efectos del sitio","Music":"Música"},
 fr:{"Discover":"Découvrir","News":"Actualités","Submit":"Soumettre","Report":"Signaler","About":"À propos","Search":"Rechercher","Choose language":"Choisir la langue","Discord Servers":"Serveurs Discord","Websites":"Sites web","View full details":"Voir tous les détails","Open":"Ouvrir","Featured":"À la une","Discord":"Discord","No listings found.":"Aucun résultat trouvé.","F3GZ Settings":"Paramètres F3GZ","Site effects":"Effets du site","Music":"Musique"},
 de:{"Discover":"Entdecken","News":"Neuigkeiten","Submit":"Einreichen","Report":"Melden","About":"Über uns","Search":"Suchen","Choose language":"Sprache auswählen","Discord Servers":"Discord-Server","Websites":"Websites","View full details":"Alle Details ansehen","Open":"Öffnen","Featured":"Empfohlen","Discord":"Discord","No listings found.":"Keine Einträge gefunden.","F3GZ Settings":"F3GZ-Einstellungen","Site effects":"Websiteeffekte","Music":"Musik"},
 pt:{"Discover":"Explorar","News":"Notícias","Submit":"Enviar","Report":"Denunciar","About":"Sobre","Search":"Pesquisar","Choose language":"Escolher idioma","Discord Servers":"Servidores Discord","Websites":"Sites","View full details":"Ver todos os detalhes","Open":"Abrir","Featured":"Em destaque","Discord":"Discord","No listings found.":"Nenhum resultado encontrado.","F3GZ Settings":"Configurações F3GZ","Site effects":"Efeitos do site","Music":"Música"},
 ja:{"Discover":"見つける","News":"お知らせ","Submit":"送信","Report":"報告","About":"概要","Search":"検索","Choose language":"言語を選択","Discord Servers":"Discordサーバー","Websites":"ウェブサイト","View full details":"詳細を見る","Open":"開く","Featured":"注目","Discord":"Discord","No listings found.":"項目が見つかりません。","F3GZ Settings":"F3GZ設定","Site effects":"サイト効果","Music":"音楽"},
 ko:{"Discover":"둘러보기","News":"소식","Submit":"제출","Report":"신고","About":"소개","Search":"검색","Choose language":"언어 선택","Discord Servers":"Discord 서버","Websites":"웹사이트","View full details":"전체 세부정보 보기","Open":"열기","Featured":"추천","Discord":"Discord","No listings found.":"검색 결과가 없습니다.","F3GZ Settings":"F3GZ 설정","Site effects":"사이트 효과","Music":"음악"},
 ar:{"Discover":"استكشف","News":"الأخبار","Submit":"إرسال","Report":"إبلاغ","About":"حول","Search":"بحث","Choose language":"اختر اللغة","Discord Servers":"خوادم Discord","Websites":"مواقع إلكترونية","View full details":"عرض التفاصيل كاملة","Open":"فتح","Featured":"مميز","Discord":"Discord","No listings found.":"لم يتم العثور على نتائج.","F3GZ Settings":"إعدادات F3GZ","Site effects":"مؤثرات الموقع","Music":"الموسيقى"}
 };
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
  const key=lang+"|"+text;if(cache[key])return cache[key];if(FALLBACK[lang]&&FALLBACK[lang][text])return FALLBACK[lang][text];
  const url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="+encodeURIComponent(lang)+"&dt=t&q="+encodeURIComponent(text);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),9000);let response;try{response=await fetch(url,{signal:controller.signal,mode:"cors",cache:"force-cache"})}finally{clearTimeout(timer)}if(!response.ok)throw Error("Translation service returned "+response.status);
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
  const unique=[...new Set([...nodes.map(x=>x.text),...attrs.map(x=>x.text)])];
  const applyText=(text,value)=>{
   if(id!==runId||!value||value===text)return;
   working=true;
   nodes.filter(x=>x.text===text&&x.node.isConnected).forEach(x=>{x.node.nodeValue=x.node.nodeValue.replace(x.text,value)});
   attrs.filter(x=>x.text===text&&x.el.isConnected).forEach(x=>x.el.setAttribute(x.attr,value));
   working=false;
  };
  await pool(unique,8,async text=>{
   if(id!==runId)return;
   let value=text;
   try{value=await translateOne(text,active,id)}
   catch(e){value=(FALLBACK[active]&&FALLBACK[active][text])||text;console.warn("F3GZ translation request failed:",text,e)}
   applyText(text,value);
  });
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