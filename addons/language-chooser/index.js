/* F3GZ LANGUAGE CHOOSER — v1.0.0 */
(()=> {
 "use strict";
 const LANGS=[
  {id:"en",name:"English",native:"English",dir:"ltr"},
  {id:"es",name:"Spanish",native:"Español",dir:"ltr"},
  {id:"fr",name:"French",native:"Français",dir:"ltr"},
  {id:"de",name:"German",native:"Deutsch",dir:"ltr"},
  {id:"pt",name:"Portuguese",native:"Português",dir:"ltr"},
  {id:"ja",name:"Japanese",native:"日本語",dir:"ltr"},
  {id:"ko",name:"Korean",native:"한국어",dir:"ltr"},
  {id:"ar",name:"Arabic",native:"العربية",dir:"rtl"}
 ];
 const DICT={
 es:{"Discover":"Descubrir","News":"Noticias","Submit":"Enviar","Report":"Reportar","About":"Acerca de","Search":"Buscar","Search listings":"Buscar listados","Open menu":"Abrir menú","Main navigation":"Navegación principal","Search websites or Discord servers...":"Buscar sitios web o servidores de Discord...","No listings found.":"No se encontraron listados.","View full details":"Ver todos los detalles","Open":"Abrir","Featured":"Destacado","Website":"Sitio web","Discord server":"Servidor de Discord","No websites found yet.":"Aún no hay sitios web.","F3GZ Settings":"Configuración de F3GZ","Manage site effects and music.":"Administrar efectos y música del sitio.","Site effects":"Efectos del sitio","Music":"Música","Background music":"Música de fondo","New Year fireworks":"Fuegos artificiales de Año Nuevo","Colourful fireworks across the screen":"Fuegos artificiales de colores en la pantalla","Previous page":"Página anterior","Next page":"Página siguiente","Copy F3GZ share link":"Copiar enlace de F3GZ"},
 fr:{"Discover":"Découvrir","News":"Actualités","Submit":"Soumettre","Report":"Signaler","About":"À propos","Search":"Rechercher","Search listings":"Rechercher des fiches","Open menu":"Ouvrir le menu","Main navigation":"Navigation principale","Search websites or Discord servers...":"Rechercher des sites ou serveurs Discord...","No listings found.":"Aucun résultat trouvé.","View full details":"Voir tous les détails","Open":"Ouvrir","Featured":"À la une","Website":"Site web","Discord server":"Serveur Discord","No websites found yet.":"Aucun site web pour le moment.","F3GZ Settings":"Paramètres F3GZ","Manage site effects and music.":"Gérer les effets et la musique du site.","Site effects":"Effets du site","Music":"Musique","Background music":"Musique de fond","New Year fireworks":"Feux d'artifice du Nouvel An","Colourful fireworks across the screen":"Feux d'artifice colorés à l'écran","Previous page":"Page précédente","Next page":"Page suivante","Copy F3GZ share link":"Copier le lien F3GZ"},
 de:{"Discover":"Entdecken","News":"Neuigkeiten","Submit":"Einreichen","Report":"Melden","About":"Über uns","Search":"Suchen","Search listings":"Einträge suchen","Open menu":"Menü öffnen","Main navigation":"Hauptnavigation","Search websites or Discord servers...":"Websites oder Discord-Server suchen...","No listings found.":"Keine Einträge gefunden.","View full details":"Alle Details ansehen","Open":"Öffnen","Featured":"Empfohlen","Website":"Website","Discord server":"Discord-Server","No websites found yet.":"Noch keine Websites gefunden.","F3GZ Settings":"F3GZ-Einstellungen","Manage site effects and music.":"Websiteeffekte und Musik verwalten.","Site effects":"Websiteeffekte","Music":"Musik","Background music":"Hintergrundmusik","New Year fireworks":"Neujahrsfeuerwerk","Colourful fireworks across the screen":"Buntes Feuerwerk auf dem Bildschirm","Previous page":"Vorherige Seite","Next page":"Nächste Seite","Copy F3GZ share link":"F3GZ-Link kopieren"},
 pt:{"Discover":"Explorar","News":"Notícias","Submit":"Enviar","Report":"Denunciar","About":"Sobre","Search":"Pesquisar","Search listings":"Pesquisar listagens","Open menu":"Abrir menu","Main navigation":"Navegação principal","Search websites or Discord servers...":"Pesquisar sites ou servidores do Discord...","No listings found.":"Nenhum resultado encontrado.","View full details":"Ver todos os detalhes","Open":"Abrir","Featured":"Em destaque","Website":"Site","Discord server":"Servidor do Discord","No websites found yet.":"Ainda não há sites.","F3GZ Settings":"Configurações F3GZ","Manage site effects and music.":"Gerir efeitos e música do site.","Site effects":"Efeitos do site","Music":"Música","Background music":"Música de fundo","New Year fireworks":"Fogo de artifício de Ano Novo","Colourful fireworks across the screen":"Fogo de artifício colorido no ecrã","Previous page":"Página anterior","Next page":"Página seguinte","Copy F3GZ share link":"Copiar link F3GZ"},
 ja:{"Discover":"見つける","News":"お知らせ","Submit":"送信","Report":"報告","About":"概要","Search":"検索","Search listings":"リストを検索","Open menu":"メニューを開く","Main navigation":"メインナビゲーション","Search websites or Discord servers...":"ウェブサイトまたはDiscordサーバーを検索...","No listings found.":"項目が見つかりません。","View full details":"詳細を見る","Open":"開く","Featured":"注目","Website":"ウェブサイト","Discord server":"Discordサーバー","No websites found yet.":"ウェブサイトはまだありません。","F3GZ Settings":"F3GZ設定","Manage site effects and music.":"サイト効果と音楽を管理します。","Site effects":"サイト効果","Music":"音楽","Background music":"BGM","New Year fireworks":"新年の花火","Colourful fireworks across the screen":"画面いっぱいのカラフルな花火","Previous page":"前のページ","Next page":"次のページ","Copy F3GZ share link":"F3GZリンクをコピー"},
 ko:{"Discover":"둘러보기","News":"소식","Submit":"제출","Report":"신고","About":"소개","Search":"검색","Search listings":"목록 검색","Open menu":"메뉴 열기","Main navigation":"메인 탐색","Search websites or Discord servers...":"웹사이트 또는 Discord 서버 검색...","No listings found.":"검색 결과가 없습니다.","View full details":"전체 세부정보 보기","Open":"열기","Featured":"추천","Website":"웹사이트","Discord server":"Discord 서버","No websites found yet.":"아직 웹사이트가 없습니다.","F3GZ Settings":"F3GZ 설정","Manage site effects and music.":"사이트 효과 및 음악 관리.","Site effects":"사이트 효과","Music":"음악","Background music":"배경 음악","New Year fireworks":"새해 불꽃놀이","Colourful fireworks across the screen":"화면을 가득 채우는 화려한 불꽃놀이","Previous page":"이전 페이지","Next page":"다음 페이지","Copy F3GZ share link":"F3GZ 링크 복사"},
 ar:{"Discover":"استكشف","News":"الأخبار","Submit":"إرسال","Report":"إبلاغ","About":"حول","Search":"بحث","Search listings":"البحث في القوائم","Open menu":"فتح القائمة","Main navigation":"التنقل الرئيسي","Search websites or Discord servers...":"ابحث عن مواقع أو خوادم Discord...","No listings found.":"لم يتم العثور على نتائج.","View full details":"عرض التفاصيل كاملة","Open":"فتح","Featured":"مميز","Website":"موقع إلكتروني","Discord server":"خادم Discord","No websites found yet.":"لا توجد مواقع بعد.","F3GZ Settings":"إعدادات F3GZ","Manage site effects and music.":"إدارة مؤثرات الموقع والموسيقى.","Site effects":"مؤثرات الموقع","Music":"الموسيقى","Background music":"موسيقى الخلفية","New Year fireworks":"ألعاب نارية للعام الجديد","Colourful fireworks across the screen":"ألعاب نارية ملونة عبر الشاشة","Previous page":"الصفحة السابقة","Next page":"الصفحة التالية","Copy F3GZ share link":"نسخ رابط F3GZ"}
 };
 const KEY="f3gz_language";
 let installed=false,active="en",observer=null;
 const $=id=>document.getElementById(id);
 function translateText(text,lang){return (DICT[lang]&&DICT[lang][text])||text}
 function apply(lang){
  active=LANGS.some(x=>x.id===lang)?lang:"en";
  const map=DICT[active]||{};
  document.documentElement.lang=active;
  document.documentElement.dir=active==="ar"?"rtl":"ltr";
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{
   const raw=node.nodeValue,trim=raw.trim();
   if(!trim)return;
   const translated=map[trim];
   if(translated)node.nodeValue=raw.replace(trim,translated);
  });
  document.querySelectorAll("input[placeholder],input[aria-label],button[aria-label],button[title]").forEach(el=>{
   ["placeholder","aria-label","title"].forEach(attr=>{const value=el.getAttribute(attr);if(value&&map[value])el.setAttribute(attr,map[value]);});
  });
  const chosen=LANGS.find(x=>x.id===active);
  const label=$("f3gzLanguageCurrent");if(label)label.textContent=chosen.native;
  LANGS.forEach(item=>{const b=document.querySelector('[data-f3gz-lang="'+item.id+'"]');if(b)b.setAttribute("aria-checked",String(item.id===active));});
  localStorage.setItem(KEY,active);
 }
 function build(){
  if($("f3gzLanguageWrap"))return;
  const search=$("f3gzSearchToggle");if(!search)return;
  const wrap=document.createElement("div");wrap.id="f3gzLanguageWrap";wrap.className="f3gz-language-wrap";
  const toggle=document.createElement("button");toggle.id="f3gzLanguageToggle";toggle.type="button";toggle.title="Choose language";toggle.setAttribute("aria-label","Choose language");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-haspopup","true");
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  const panel=document.createElement("div");panel.id="f3gzLanguagePanel";panel.className="f3gz-language-panel";panel.hidden=true;panel.innerHTML='<div class="f3gz-language-heading">Choose language</div><div class="f3gz-language-current" id="f3gzLanguageCurrent">English</div><div class="f3gz-language-options" role="radiogroup" aria-label="Languages"></div>';
  const options=panel.querySelector(".f3gz-language-options");
  LANGS.forEach(item=>{const b=document.createElement("button");b.type="button";b.className="f3gz-language-option";b.dataset.f3gzLang=item.id;b.setAttribute("role","radio");b.textContent=item.native;b.onclick=()=>{apply(item.id);panel.hidden=true;toggle.setAttribute("aria-expanded","false")};options.append(b)});
  wrap.append(toggle,panel);const anchor=search.closest(".f3gz-search-wrap")||search;anchor.parentNode.insertBefore(wrap,anchor.nextSibling);
  toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden))};
  document.addEventListener("click",e=>{if(!wrap.contains(e.target)){panel.hidden=true;toggle.setAttribute("aria-expanded","false")}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){panel.hidden=true;toggle.setAttribute("aria-expanded","false")}});
  const style=document.createElement("style");style.textContent='#f3gzLanguageWrap{position:relative;display:inline-flex;align-items:center;margin-right:7px;flex:0 0 auto}#f3gzLanguageToggle{display:grid;place-items:center;width:48px;height:48px;min-width:48px;min-height:48px;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--panel2);color:var(--text)}#f3gzLanguageToggle svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.f3gz-language-panel{position:absolute;z-index:1002;top:calc(100% + 10px);right:0;width:220px;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--panel);box-shadow:0 14px 36px #000b}.f3gz-language-panel[hidden]{display:none}.f3gz-language-heading{font-weight:750;font-size:13px}.f3gz-language-current{font-size:11px;color:var(--muted);margin:3px 0 9px}.f3gz-language-options{display:grid;grid-template-columns:1fr 1fr;gap:6px}.f3gz-language-option{min-width:0;padding:9px 7px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--text);font-size:12px}.f3gz-language-option[aria-checked=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--panel2))}html[dir=rtl] .f3gz-language-panel{right:auto;left:0}@media(max-width:620px){#f3gzLanguageToggle{width:42px;height:42px;min-width:42px;min-height:42px}.f3gz-language-panel{position:fixed;top:calc(60px + env(safe-area-inset-top));right:12px;width:min(220px,calc(100vw - 24px))}html[dir=rtl] .f3gz-language-panel{right:auto;left:12px}}';
  document.head.append(style);
  apply(localStorage.getItem(KEY)||"en");
 }
 function setInstalled(value){installed=!!value;const wrap=$("f3gzLanguageWrap");if(installed){build();if(wrap)wrap.hidden=false}else if(wrap)wrap.hidden=true;}
 window.F3GZLanguageChooserSetInstalled=setInstalled;
 function watch(){
  let attempts=0;
  const connect=()=>{
   if(typeof db==="undefined"||!db||!db.collection){if(++attempts<80)setTimeout(connect,250);return;}
   db.collection("siteSettings").doc("addons").onSnapshot(snap=>{
   const data=snap.exists?(snap.data()||{}):{},state=data["language-chooser"]||{};
   setInstalled(state.installed===true&&state.enabled!==false);
   },err=>{console.warn("F3GZ Language Chooser state unavailable",err);setInstalled(false)});
  };
  connect();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch,{once:true});else watch();
})();