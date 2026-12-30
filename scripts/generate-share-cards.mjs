import admin from "firebase-admin";
import fs from "node:fs";
import path from "node:path";
const root=process.cwd();
const raw=process.env.FIREBASE_SERVICE_ACCOUNT;
if(!raw) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT GitHub Actions secret.");
let serviceAccount;
try{serviceAccount=JSON.parse(raw)}catch{throw new Error("FIREBASE_SERVICE_ACCOUNT is not valid JSON.");}
if(!admin.apps.length) admin.initializeApp({credential:admin.credential.cert(serviceAccount),projectId:"orbit-e6740"});
const db=admin.firestore();
const reserved=new Set(["github","assets","backend","files","fntweaks","gamerhack","gtavmaps","install","license","ps4-host","qodes","sentrix","stradapassosera","f3gz-app-icon.svg","index.html","manifest.json","readme.md"]);
const manifestPath=path.join(root,"share-cards-manifest.json");
let previous={slugs:[],assets:[]};
if(fs.existsSync(manifestPath)){try{previous=JSON.parse(fs.readFileSync(manifestPath,"utf8"))}catch{}}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slugBase=v=>String(v||"community").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,56)||"community";
const docs=await db.collection("websites").get();
const listings=docs.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
const groups=new Map();
for(const item of listings){let base=slugBase(item.name);if(reserved.has(base))base="server-"+base;const arr=groups.get(base)||[];arr.push(item);groups.set(base,arr);}
const generatedSlugs=[],generatedAssets=[];
const assetsDir=path.join(root,"share-card-assets");
fs.mkdirSync(assetsDir,{recursive:true});
for(const [base,items] of groups){
 for(const site of items){
  const slug=items.length>1?base+"-"+String(site.id).slice(0,6):base;
  const folder=path.join(root,"cards",slug);
  if(fs.existsSync(folder)&&!previous.slugs?.includes(slug))throw new Error("Share-card URL conflicts with existing repository path: /cards/"+slug+"/");
  fs.mkdirSync(folder,{recursive:true});
  const url="https://f3gz.github.io/cards/"+slug+"/";
  let image=String(site.image||site.cardBackgroundImage||"").trim();
  const data=image.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([a-z0-9+/=]+)$/i);
  if(data){
    const ext=data[1].toLowerCase()==="jpeg"?"jpg":data[1].toLowerCase();
    const filename=slug+"."+ext;
    fs.writeFileSync(path.join(assetsDir,filename),Buffer.from(data[2],"base64"));
    image="https://f3gz.github.io/share-card-assets/"+filename;
    generatedAssets.push(filename);
  }else{
    try{const parsed=new URL(image);if(!["http:","https:"].includes(parsed.protocol))image=""}catch{image=""}
  }
  if(!image)image="https://f3gz.github.io/f3gz-app-icon.svg";
  const title=String(site.name||"F3GZ Community").slice(0,120);
  const description=String(site.description||"Discover this community on F3GZ Finder.").replace(/\s+/g," ").trim().slice(0,240);
  const verified=site.verified===true?" · Verified on F3GZ":"";
  const directory=String(site.type||"discord").toLowerCase()==="website"?"website":"discord";
  const destination="/?f3gz_card="+encodeURIComponent(site.id)+"&tab=home&directory="+directory;
  const lines=[
   "<!doctype html>","<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">",
   "<title>"+esc(title)+" | F3GZ Finder</title>","<meta name=\"description\" content=\""+esc(description)+"\">",
   "<meta property=\"og:type\" content=\"website\"><meta property=\"og:site_name\" content=\"F3GZ Finder\">",
   "<meta property=\"og:title\" content=\""+esc(title)+" | F3GZ Finder\">",
   "<meta property=\"og:description\" content=\""+esc(description+verified)+"\">",
   "<meta property=\"og:url\" content=\""+url+"\"><meta property=\"og:image\" content=\""+esc(image)+"\">",
   "<meta property=\"og:image:alt\" content=\""+esc(title)+" cover image\">",
   "<meta name=\"twitter:card\" content=\"summary_large_image\"><meta name=\"twitter:title\" content=\""+esc(title)+" | F3GZ Finder\">",
   "<meta name=\"twitter:description\" content=\""+esc(description+verified)+"\"><meta name=\"twitter:image\" content=\""+esc(image)+"\">",
   "<link rel=\"canonical\" href=\""+url+"\">",
   "<link rel=\"stylesheet\" href=\"/cards/detail.css\">",
   "<style></style></head><body><main><a class=\"back\" href=\"/\">← Back to F3GZ Finder</a><div id=\"app\" class=\"state\" data-id=\""+esc(site.id)+"\">Loading listing…</div></main><script src=\"https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js\"></script><script src=\"https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js\"></script><script src=\"/cards/detail.js\"></script></body></html>"
  ];
  fs.writeFileSync(path.join(folder,"index.html"),lines.join("\n"),"utf8");
  generatedSlugs.push(slug);
 }
}
for(const old of previous.slugs||[]){if(!generatedSlugs.includes(old)){const p=path.join(root,"cards",old);if(fs.existsSync(p)&&fs.existsSync(path.join(p,"index.html"))){const body=fs.readFileSync(path.join(p,"index.html"),"utf8");if(body.includes("F3GZ Finder"))fs.rmSync(p,{recursive:true,force:true});}}}
for(const old of previous.assets||[]){if(!generatedAssets.includes(old)){const p=path.join(assetsDir,old);if(fs.existsSync(p))fs.rmSync(p,{force:true});}}
if(fs.existsSync(assetsDir)&&fs.readdirSync(assetsDir).length===0)fs.rmdirSync(assetsDir);
fs.writeFileSync(manifestPath,JSON.stringify({slugs:generatedSlugs,assets:generatedAssets},null,2)+"\n");
console.log("Generated "+generatedSlugs.length+" F3GZ share-card pages.");
