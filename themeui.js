/* The panel's theme pages: choosing a theme (everyone) and managing themes (owner only).
   Uses helpers from index.html (L, esc, btn, token, render …), theme.js and tenant.js. */
Theme.apply(Theme.read('gramTheme'));
const THEME_PAGES=['themes','themeedit','themeup','themeperm'];
let themeData=Theme.read('gramThemeData')||{},themeNote='',themeEd=null,themeTry='',themeArm='',themeUser=null,themeCustomers=null,themeSent='';
const themeWho=()=>TENANT||'main';
const themeOwner=()=>!TENANT&&signedIn();
const themeNow=()=>Theme.resolve(themeData,!!TENANT);
const themeById=id=>themeNow().themes.find(t=>t.id===id);
const themeName=t=>t.id==='classic'?L('Original','আসল ডিজাইন'):esc(t.name);
const themeRulesMsg=()=>L('The database refused. Publish the new Firebase rules first.','ডেটাবেজ অনুমতি দেয়নি। আগে Firebase-এ নতুন Rules বসিয়ে Publish করুন।');

async function themeDb(path,value,method){
  const t=signedIn()?await token():'';
  const url=DB_ROOT+'/'+path+'.json'+(t?'?auth='+t:'');
  const r=await fetch(url,method?{method,body:JSON.stringify(value)}:{cache:'no-store'});
  if(!r.ok)throw r.status;
  return r.json();
}
/* a write that reports its own failure */
async function themeWrite(path,value,method='PUT'){
  try{if(!await token())throw 0;await themeDb(path,value,method);themeNote='';return true}
  catch(e){themeNote=e===401||e===403?themeRulesMsg():L('Could not save. Check the internet and the login.','সেভ হয়নি। ইন্টারনেট ও লগইন দেখুন।');return false}
}
function themeShow(){
  Theme.keep('gramThemeData',themeData);
  const snap=themeNow().snap;
  if(!themeTry){Theme.apply(snap);Theme.keep('gramTheme',snap)}
  themePublish(snap);
}
/* the viewer page has no login, so the panel leaves it a copy of the colours in use */
async function themePublish(snap){
  const s=JSON.stringify(snap);
  if(!signedIn()||s===themeSent)return;
  themeSent=s;
  try{await themeDb((TENANT?'t/'+TENANT+'/':'')+'live/paneltheme0',snap,'PUT')}catch(e){themeSent=''}
}
async function themeLoad(){
  try{
    const [list,global]=await Promise.all([themeDb('theme/list'),themeDb('theme/global')]);
    const next={list:list||{},global:global||{},perm:{},choice:themeData.choice||{}};
    if(signedIn()){
      if(TENANT)next.perm=await themeDb('theme/perm/'+TENANT)||{};
      next.choice=await themeDb('theme/choice/'+themeWho())||{};
    }
    themeData=next;themeNote='';
  }catch(e){if(e===401||e===403)themeNote=themeRulesMsg()}
  themeShow();
  if(THEME_PAGES.includes(tab)&&!themeTyping())render();
}
const themeTyping=()=>!!(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.th);
/* called after every screen draw: a login or logout brings another person's theme */
function themeTick(){
  const who=signedIn()?themeWho():'';
  if(who===themeUser)return;
  themeUser=who;themeSent='';themeLoad();
}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')themeLoad()});

/* ---- the list ---- */
const CLASSIC_LOOK={bg:'#05102b',header:'#06391d',card:'#0f2458',button:'#153d8c',buttonText:'#ffffff',text:'#ffffff',text2:'#9fb2da',border:'#23498f',accent:'#ffd23a',success:'#17a84a',primary:'#2379ee',error:'#e3141c'};
function themeMini(colors,preview){
  const c=colors||CLASSIC_LOOK;
  if(preview)return `<img class="thmini" alt="" src="${preview}">`;
  return `<div class="thmini" style="background:${c.bg};color:${c.text}">
    <i style="background:${c.header};color:${Theme.on(c.header)};border-bottom:2px solid ${c.accent}">GRAMEEN CRICKET</i>
    <div style="background:${c.card};border:1px solid ${c.border}"><b style="color:${c.text}">86/3</b><small style="color:${c.text2}">9.2 overs</small>
    <span style="background:${c.success};color:${Theme.on(c.success)}">4</span><span style="background:${c.button};color:${c.buttonText}">1</span><span style="background:${c.error};color:${Theme.on(c.error)}">W</span></div></div>`;
}
const themeDots=c=>`<div class="thdots">${['primary','secondary','bg','card','accent','success','error'].map(k=>`<i style="background:${(c||CLASSIC_LOOK)[k]||'#7d35d9'}"></i>`).join('')}</div>`;
const tb=(label,action,cls='')=>`<button type="button" class="${cls}" data-th="${action}">${label}</button>`;
function themeCard(t,r){
  const owner=themeOwner(),mine=r.id===t.id,isDef=(themeData.global&&themeData.global.default||'classic')===t.id;
  const tags=[mine?L('In use','চালু আছে'):'',owner&&isDef?L('Default','ডিফল্ট'):'',owner&&!t.active?L('Switched off','বন্ধ'):'',owner&&!t.users?L('Hidden from customers','কাস্টমার পাবে না'):'',owner&&t.edited?L('Edited','বদলানো'):''].filter(Boolean);
  return `<div class="card thcard${mine?' mine':''}">${themeMini(t.colors,t.preview)}<b>${themeName(t)}</b>
    <small>${esc(t.id==='classic'?L(t.desc,'প্যানেলের শুরুর ডিজাইন'):t.desc)}</small>${themeDots(t.colors)}
    ${tags.length?`<div class="thtags">${tags.map(v=>`<span>${v}</span>`).join('')}</div>`:''}
    <div class="g g2">${tb(L('Preview','প্রিভিউ'),'try:'+t.id)}${tb(L('Apply','ব্যবহার করুন'),'use:'+t.id,'main')}</div>
    ${owner?`<div class="g g2">
      ${t.id==='classic'?'':tb('✏️ '+L('Edit','এডিট'),'edit:'+t.id)+tb('📄 '+L('Duplicate','কপি বানান'),'dup:'+t.id)+tb('⬇️ '+L('Export','এক্সপোর্ট'),'export:'+t.id)+tb(t.active?L('Deactivate','বন্ধ করুন'):L('Activate','চালু করুন'),'active:'+t.id,t.active?'orange':'main')+tb(t.users?L('Hide from customers','কাস্টমার থেকে লুকান'):L('Give to customers','কাস্টমারকে দিন'),'users:'+t.id)}
      ${tb(isDef?'★ '+L('Is default','ডিফল্ট আছে'):'☆ '+L('Make default','ডিফল্ট করুন'),'default:'+t.id,isDef?'sel':'')}
      ${!t.builtin?tb(themeArm===t.id?L('Tap again','আবার চাপুন'):'🗑 '+L('Delete','ডিলিট'),'del:'+t.id,'red'):t.edited?tb(themeArm===t.id?L('Tap again','আবার চাপুন'):'↺ '+L('Undo edits','বদল মুছুন'),'del:'+t.id,'red'):''}
    </div>`:''}</div>`;
}
function themeSettings(r){
  const d=Object.assign(Theme.plainDesign(),r.snap.design);
  return `<div class="card"><h3>🛠 ${L('Design settings','ডিজাইন সেটিং')}</h3>${Object.entries(Theme.DESIGN).map(([k,[en,bn,opts]])=>
    `<label>${L(en,bn)}<select id="thd_${k}" data-th="pick:${k}">${Object.entries(opts).map(([v,n])=>`<option value="${v}" ${d[k]===v?'selected':''}>${L(n[0],n[1])}</option>`).join('')}</select></label>`).join('')}</div>`;
}
function themeList(){
  const r=themeNow(),owner=themeOwner();
  const themes=r.themes.filter(t=>owner||r.usable(t.id));
  const blocked=!!TENANT&&!r.canChoose;
  return `<h3>🎨 ${owner?L('Theme Management','থিম ম্যানেজমেন্ট'):L('Theme settings','থিম সেটিং')}</h3>
  ${themeNote?`<div class="card gold">${themeNote}</div>`:''}
  ${!signedIn()?`<div class="card"><small>${L('Log in to keep the theme on every phone.','সব ফোনে থিম রাখতে লগইন করুন।')}</small></div>`:''}
  ${owner?`<div class="g g2">${tb('➕ '+L('Create new theme','নতুন থিম বানান'),'new','main')}${tb('⬆️ '+L('Upload theme','থিম আপলোড'),'upload','blue')}</div>
    <div class="g g2">${tb('👥 '+L('Customer themes','কাস্টমারের থিম'),'perm','purple')}${tb((themeData.global&&themeData.global.choice===false?'✗ ':'✓ ')+L('Customers may choose','কাস্টমার বাছতে পারবে'),'choice',themeData.global&&themeData.global.choice===false?'red':'sel')}</div>`:''}
  ${blocked?`<div class="card gold">${L('Your theme is set by the main admin.','আপনার থিম মূল অ্যাডমিন ঠিক করে দিয়েছেন।')}</div>`:''}
  <div class="thgrid">${themes.filter(t=>!blocked||t.id===r.id).map(t=>themeCard(t,r)).join('')}</div>
  ${themeSettings(r)}
  ${tb('↺ '+L('Reset to default theme','ডিফল্ট থিমে ফিরুন'),'reset','yel')}`;
}

/* ---- builder: also the confirm step of an upload ---- */
const newThemeId=()=>'c'+Array.from(crypto.getRandomValues(new Uint8Array(9)),x=>(x%36).toString(36)).join('');
function themeDraft(t,isCopy){
  return {id:t&&!isCopy?t.id:'',name:t?(isCopy?freeName(t.name+' copy'):t.name):'',desc:t?t.desc:'',colors:Object.assign({},t&&t.colors||Theme.BUILTIN.midnight.colors),design:Object.assign({},t&&t.design),preview:t&&t.preview||'',
    hex:{},note:''};
}
function freeName(base){
  const names=themeNow().themes.map(t=>t.name.toLowerCase());
  let n=base.slice(0,40),i=2;
  while(names.includes(n.toLowerCase()))n=base.slice(0,36)+' '+i++;
  return n;
}
/* the reason a theme cannot be saved, or '' */
function themeProblem(e){
  if(!e.name.trim())return L('Give the theme a name.','থিমের একটা নাম দিন।');
  if(Object.keys(e.hex).length||!Theme.cleanColors(e.colors))return L('A colour code is not right. Use the form #16A34A.','রঙের কোড ঠিক নেই। #16A34A এভাবে লিখুন।');
  const others=themeNow().themes.filter(t=>t.id!==e.id&&t.colors);
  if(e.name.trim().toLowerCase()==='original'||others.some(t=>t.name.toLowerCase()===e.name.trim().toLowerCase()))return L('A theme with this name already exists.','এই নামে থিম আগেই আছে।');
  const key=(c,d)=>JSON.stringify([Theme.cleanColors(c),Object.assign(Theme.plainDesign(),Theme.cleanDesign(d))]);
  const same=others.find(t=>key(t.colors,t.design)===key(e.colors,e.design));
  if(same)return L('This is the same as "'+same.name+'". Change a colour first.','"'+same.name+'" থিমের সাথে হুবহু মিল। আগে কোনো রং বদলান।');
  return '';
}
function themeBuilder(){
  const e=themeEd;
  return `<h3>🎨 ${e.id?L('Edit theme','থিম এডিট'):L('New theme','নতুন থিম')}</h3>
  <div id="thmini">${themeMini(e.colors,'')}</div>
  <div class="card">${e.preview?`<small>${L('Picture that came with the file:','ফাইলের সাথে আসা ছবি:')}</small><img class="thmini" alt="" src="${e.preview}">`:''}
    <label>${L('Theme name','থিমের নাম')}<input id="th_name" data-th="name" maxlength="40" value="${esc(e.name)}"></label>
    <label>${L('Description','বিবরণ')}<input id="th_desc" data-th="desc" maxlength="120" value="${esc(e.desc)}"></label></div>
  <div class="card"><h3>${L('Colours','রং')}</h3>${Theme.COLOR_KEYS.map(([k,en,bn])=>`<div class="thcolor"><span>${L(en,bn)}</span><input type="color" id="thc_${k}" data-th="color:${k}" value="${e.colors[k]}" aria-label="${L(en,bn)}"><input id="thx_${k}" data-th="hex:${k}" maxlength="7" autocapitalize="off" spellcheck="false" value="${esc(e.hex[k]!==undefined?e.hex[k]:e.colors[k].toUpperCase())}" aria-label="${L(en,bn)} HEX"></div>`).join('')}</div>
  <div class="card"><h3>${L('Design','ডিজাইন')}</h3>${Object.entries(Theme.DESIGN).map(([k,[en,bn,opts]])=>`<label>${L(en,bn)}<select id="the_${k}" data-th="design:${k}">${Object.entries(opts).map(([v,n])=>`<option value="${v}" ${(e.design[k]||Object.keys(opts)[0])===v?'selected':''}>${L(n[0],n[1])}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="gold" id="thmsg">${e.note||themeNote}</div>
  <div class="g g2">${tb('👁 '+L('Preview on panel','প্যানেলে দেখুন'),'tryed')}${tb('💾 '+L('Save theme','থিম সেভ করুন'),'save','main')}</div>
  ${tb(L('Cancel','বাতিল'),'close')}`;
}
async function themeSave(){
  const e=themeEd,problem=themeProblem(e);
  if(problem){e.note=problem;render();return}
  const id=e.id||newThemeId(),old=themeData.list&&themeData.list[id]||{};
  const entry={name:e.name.trim(),desc:e.desc.trim(),colors:Theme.cleanColors(e.colors),design:Theme.cleanDesign(e.design),preview:e.preview||'',by:'Master Admin',
    active:old.active!==false,users:old.users!==false,createdAt:old.createdAt||Date.now(),updatedAt:Date.now()};
  if(await themeWrite('theme/list/'+id,entry)){
    themeData.list=Object.assign({},themeData.list,{[id]:entry});themeEd=null;themeEndTry();tab='themes';themeShow();themeSpread();
  }
  render();
}

/* ---- uploads: a theme file is read for its colours and choices, never run or inserted as it is ---- */
const FILE_LIMIT=600000;
const bad=(en,bn)=>{throw new Error(L(en,bn))};
function themeFromData(o){
  if(!o||typeof o!=='object'||Array.isArray(o))bad('This is not a theme file.','এটা থিমের ফাইল নয়।');
  for(const k in o)if(!['format','name','description','colors','design'].includes(k))bad('Unknown part in the file: '+k,'ফাইলে অজানা অংশ আছে: '+k);
  const c=o.colors;
  if(!c||typeof c!=='object')bad('The file has no colours.','ফাইলে কোনো রং নেই।');
  const keys=Theme.COLOR_KEYS.map(x=>x[0]);
  for(const k in c){
    if(!keys.includes(k))bad('Unknown colour name: '+k,'অজানা রঙের নাম: '+k);
    if(typeof c[k]!=='string'||!Theme.HEX.test(c[k]))bad('Not a colour code: '+k,'রঙের কোড ভুল: '+k);
  }
  for(const k of ['primary','bg','card','text'])if(!c[k])bad('The colour "'+k+'" is missing.','"'+k+'" রংটা নেই।');
  const d=o.design||{};
  if(typeof d!=='object'||Object.keys(Theme.cleanDesign(d)).length!==Object.keys(d).length)bad('A design setting in the file is not known.','ফাইলের কোনো ডিজাইন সেটিং চেনা যায়নি।');
  const base=Theme.BUILTIN[Theme.lum(c.bg)>=.35?'light':'midnight'].colors;
  return {name:String(o.name||'').slice(0,40),desc:String(o.description||'').slice(0,120),colors:Theme.cleanColors(Object.assign({},base,c)),design:Theme.cleanDesign(d),preview:''};
}
function themeFromJson(text){
  let o;try{o=JSON.parse(text)}catch(e){bad('The JSON is not valid.','JSON ফাইলটা ঠিক নেই।')}
  return themeFromData(o);
}
/* a CSS theme is one :root block of the theme's own variables, nothing else */
function themeFromCss(text){
  const name=(/\/\*\s*name\s*:\s*([^*\n]{1,40}?)\s*\*\//i.exec(text)||[])[1]||'';
  const m=/^\s*:root\s*\{([^{}]*)\}\s*$/.exec(text.replace(/^\uFEFF/,'').replace(/\/\*[\s\S]*?\*\//g,''));
  if(!m)bad('Only one :root { } block with colour variables is accepted.','শুধু একটা :root { } অংশ, ভেতরে রঙের ভ্যারিয়েবল, এটুকুই নেওয়া হয়।');
  const alias={background:'bg','button-text':'buttonText','text-secondary':'text2'},colors={},design={};
  for(const line of m[1].split(';')){
    if(!line.trim())continue;
    const d=/^\s*--([a-z0-9-]+)\s*:\s*([^\s:]+)\s*$/i.exec(line);
    if(!d)bad('This line is not accepted: '+line.trim().slice(0,40),'এই লাইনটা নেওয়া যাবে না: '+line.trim().slice(0,40));
    const k=alias[d[1].toLowerCase()]||d[1];
    if(Theme.DESIGN[k])design[k]=d[2];else colors[k]=d[2];
  }
  return themeFromData({name,colors,design});
}
/* reads a ZIP by its own index; only the theme file and one preview picture may be inside */
async function themeFromZip(buf){
  const v=new DataView(buf),n=buf.byteLength,broken=()=>bad('The ZIP file is damaged.','ZIP ফাইলটা নষ্ট।');
  let end=-1;for(let i=n-22;i>=0&&i>n-65600;i--)if(v.getUint32(i,true)===0x06054b50){end=i;break}
  if(end<0)broken();
  const count=v.getUint16(end+10,true);let p=v.getUint32(end+16,true);
  if(count>10)bad('The ZIP has too many files.','ZIP-এ অনেক বেশি ফাইল।');
  let theme=null,pic=null;
  for(let i=0;i<count;i++){
    if(p+46>n||v.getUint32(p,true)!==0x02014b50)broken();
    const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),packed=v.getUint32(p+20,true),size=v.getUint32(p+24,true),
      nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),at=v.getUint32(p+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl));p+=46+nl+xl+cl;
    if(name.endsWith('/'))continue;
    const file=name.split('/').pop().toLowerCase();
    const isTheme=file==='theme.json'||file==='theme.css',isPic=/^preview\.(png|jpe?g|webp)$/.test(file);
    if(!isTheme&&!isPic)bad('Not allowed in a theme ZIP: '+name.slice(0,40),'থিম ZIP-এ এই ফাইল চলবে না: '+name.slice(0,40));
    if(isTheme&&theme||isPic&&pic)bad('The ZIP has two files of the same kind.','ZIP-এ একই ধরনের দুটো ফাইল আছে।');
    if(flags&1||method!==0&&method!==8||size>FILE_LIMIT)bad('A file in the ZIP cannot be used.','ZIP-এর কোনো ফাইল ব্যবহার করা যাচ্ছে না।');
    if(at+30>n||v.getUint32(at,true)!==0x04034b50)broken();
    const start=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);
    let bytes=new Uint8Array(buf,start,packed);
    if(method===8){
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let got=0;
      for(;;){const x=await reader.read();if(x.done)break;got+=x.value.length;if(got>FILE_LIMIT)bad('A file in the ZIP is too big.','ZIP-এর কোনো ফাইল অনেক বড়।');parts.push(x.value)}
      bytes=new Uint8Array(await new Blob(parts).arrayBuffer());
    }
    if(isTheme)theme={file,text:new TextDecoder().decode(bytes)};else pic={file,bytes};
  }
  if(!theme)bad('The ZIP has no theme.json or theme.css.','ZIP-এ theme.json বা theme.css নেই।');
  const out=theme.file==='theme.json'?themeFromJson(theme.text):themeFromCss(theme.text);
  if(pic){
    const b=pic.bytes,type=b[0]===0x89&&b[1]===0x50?'png':b[0]===0xff&&b[1]===0xd8?'jpeg':b[0]===0x52&&b[8]===0x57?'webp':'';
    if(!type||b.length>150000)bad('The preview picture must be PNG, JPG or WebP under 150 KB.','প্রিভিউ ছবি ১৫০ KB-র কম PNG, JPG বা WebP হতে হবে।');
    let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
    out.preview='data:image/'+type+';base64,'+btoa(s);
  }
  return out;
}
async function themeFile(f){
  try{
    if(f.size>FILE_LIMIT)bad('The file is too big.','ফাইলটা অনেক বড়।');
    const kind=f.name.split('.').pop().toLowerCase();
    const t=kind==='json'?themeFromJson(await f.text()):kind==='css'?themeFromCss(await f.text()):kind==='zip'?await themeFromZip(await f.arrayBuffer()):bad('Choose a .json, .css or .zip file.','.json, .css বা .zip ফাইল দিন।');
    themeEd=Object.assign(themeDraft(null),t,{id:'',name:t.name||freeName(f.name.replace(/\.[^.]*$/,'')),hex:{},note:L('Checked. Look at it, then press Save theme.','যাচাই হয়েছে। দেখে নিয়ে "থিম সেভ করুন" চাপুন।')});
    themeNote='';tab='themeedit';
  }catch(e){themeNote=e&&e.message||L('The file could not be read.','ফাইলটা পড়া যায়নি।')}
  render();scrollTo(0,0);
}
const themeChooser=Object.assign(document.createElement('input'),{type:'file',accept:'.json,.css,.zip,application/json,text/css,application/zip',id:'thfile',hidden:true});
document.body.appendChild(themeChooser);
themeChooser.onchange=()=>{const f=themeChooser.files[0];themeChooser.value='';if(f&&themeOwner())themeFile(f)};
function themeUploadPage(){
  return `<h3>⬆️ ${L('Upload a theme','থিম আপলোড')}</h3>
  <div class="card"><small>${L('JSON, CSS or ZIP. A ZIP holds theme.json or theme.css, and may hold preview.png. A CSS file is one :root { } block of colour variables. Scripts and other code are refused.','JSON, CSS বা ZIP। ZIP-এর ভেতরে theme.json বা theme.css থাকবে, চাইলে preview.png। CSS ফাইলে শুধু একটা :root { } অংশে রঙের ভ্যারিয়েবল থাকবে। স্ক্রিপ্ট বা অন্য কোড নেওয়া হয় না।')}</small>
  ${themeNote?`<div class="gold">${themeNote}</div>`:''}${tb('📁 '+L('Choose file','ফাইল বাছুন'),'file','blue')}</div>
  <small>${L('To get a sample file, press Export on any theme.','নমুনা ফাইল চাইলে যেকোনো থিমে "এক্সপোর্ট" চাপুন।')}</small>
  ${tb(L('Back to themes','থিমে ফিরুন'),'close')}`;
}
function themeExport(t){
  const data={format:'grameen-theme',name:t.name,description:t.desc,colors:t.colors,design:t.design};
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),download:(t.name.replace(/[^\p{L}\p{M}\p{N} _.-]/gu,'').trim()||'theme')+'.json'});
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}

/* ---- what each rented panel may use ---- */
async function themeOpenPerm(){
  themeCustomers=null;tab='themeperm';render();scrollTo(0,0);
  try{
    const [tenants,perm]=await Promise.all([themeDb('rent/tenants'),themeDb('theme/perm')]);
    themeData.perms=perm||{};
    themeCustomers=Object.entries(tenants||{}).filter(([,c])=>!c.deleted).map(([id,c])=>({id,name:c.name||c.user||id,user:c.user||''}));
    themeNote='';
  }catch(e){themeNote=e===401||e===403?themeRulesMsg():L('No connection. Try again.','সংযোগ নেই। আবার চেষ্টা করুন।');themeCustomers=[]}
  if(tab==='themeperm')render();
}
function themePermPage(){
  const themes=themeNow().themes.filter(t=>t.id!=='classic'&&t.active&&t.users);
  const one=c=>{
    const p=themeData.perms&&themeData.perms[c.id]||{};
    return `<details class="card" data-cust="${c.id}"><summary>${esc(c.name)} <small>${esc(c.user)}</small></summary>
    <label>${L('Fixed theme for this customer','এই কাস্টমারের জন্য নির্দিষ্ট থিম')}<select id="thf_${c.id}" data-th="nothing"><option value="">${L('None','নেই')}</option>${themeNow().themes.filter(t=>t.active&&(t.users||t.id==='classic')).map(t=>`<option value="${t.id}" ${p.forced===t.id?'selected':''}>${themeName(t)}</option>`).join('')}</select></label>
    <label class="thcheck"><input type="checkbox" id="thm_${c.id}" data-th="nothing" ${p.choice===false?'':'checked'}>${L('May change theme','থিম বদলাতে পারবে')}</label>
    <small>${L('Themes this customer can use:','যে থিমগুলো এই কাস্টমার পাবে:')}</small>
    ${themes.map(t=>`<label class="thcheck"><input type="checkbox" data-th="nothing" data-only="${t.id}" ${!p.only||p.only[t.id]?'checked':''}>${themeName(t)}</label>`).join('')}
    ${tb(L('Save','সেভ'),'saveperm:'+c.id,'main')}</details>`;
  };
  return `<h3>👥 ${L('Customer themes','কাস্টমারের থিম')}</h3>${themeNote?`<div class="card gold">${themeNote}</div>`:''}
  ${themeCustomers===null?`<div class="card">${L('Loading…','আসছে…')}</div>`:themeCustomers.map(one).join('')||`<div class="card">${L('No customers yet.','এখনো কোনো কাস্টমার নেই।')}</div>`}
  ${tb(L('Back to themes','থিমে ফিরুন'),'close')}`;
}
async function themeSavePerm(tid){
  const box=document.querySelector(`[data-cust="${tid}"]`),boxes=[...box.querySelectorAll('[data-only]')];
  const p={},forced=box.querySelector('select').value;
  if(forced)p.forced=forced;
  if(!document.getElementById('thm_'+tid).checked)p.choice=false;
  if(boxes.some(b=>!b.checked)){p.only={classic:true};for(const b of boxes)if(b.checked)p.only[b.dataset.only]=true}
  if(await themeWrite('theme/perm/'+tid,Object.keys(p).length?p:null)){
    themeData.perms=Object.assign({},themeData.perms,{[tid]:p});themeNote=L('✓ Saved.','✓ সেভ হয়েছে।');themeSpread([tid]);
  }
  render();
}
/* after the owner changes something, refresh the copy each customer's viewer page reads */
async function themeSpread(only){
  if(!themeOwner())return;
  try{
    const [tenants,perm,choice]=await Promise.all([themeDb('rent/tenants'),themeDb('theme/perm'),themeDb('theme/choice')]);
    for(const tid of only||Object.keys(tenants||{})){
      const snap=Theme.resolve({list:themeData.list,global:themeData.global,perm:perm&&perm[tid],choice:choice&&choice[tid]},true).snap;
      await themeDb('t/'+tid+'/live/paneltheme0',snap,'PUT');
    }
  }catch(e){}
}

/* ---- preview: try on the whole panel before deciding ---- */
function themeStartTry(id,snap){
  themeTry=id;Theme.apply(snap);
  let bar=document.getElementById('thbar');
  if(!bar){bar=document.createElement('div');bar.id='thbar';document.body.appendChild(bar)}
  bar.innerHTML=`<span>👁 ${L('Preview','প্রিভিউ')}</span>${id==='*'?'':tb(L('Apply','ব্যবহার করুন'),'use:'+id,'main')}${tb(L('Close preview','প্রিভিউ বন্ধ'),'endtry','red')}`;
}
function themeEndTry(){
  themeTry='';document.getElementById('thbar')?.remove();Theme.apply(themeNow().snap);
}
async function themeUse(id){
  const r=themeNow();
  if(!r.usable(id)){themeNote=L('Switch this theme on first.','আগে থিমটা চালু করুন।');themeEndTry();render();return}
  if(!r.canChoose){themeNote=L('Your theme is set by the main admin.','আপনার থিম মূল অ্যাডমিন ঠিক করে দিয়েছেন।');themeEndTry();render();return}
  const before=themeData.choice;
  themeData.choice=Object.assign({},before,{id});themeTry='';document.getElementById('thbar')?.remove();themeShow();render();
  if(signedIn()&&!await themeWrite('theme/choice/'+themeWho()+'/id',id)){themeData.choice=before;themeShow();render()}
}
async function themeDesign(design){
  const before=themeData.choice;
  themeData.choice=Object.assign({},before,{design});themeShow();render();
  if(signedIn()&&!await themeWrite('theme/choice/'+themeWho()+'/design',Object.keys(design).length?design:null)){themeData.choice=before;themeShow();render()}
}
async function themeSet(id,change){
  if(await themeWrite('theme/list/'+id,Object.assign({updatedAt:Date.now()},change),'PATCH')){
    themeData.list=Object.assign({},themeData.list);themeData.list[id]=Object.assign({},themeData.list[id],change);themeShow();themeSpread();
  }
  render();
}
async function themeGlobal(change){
  if(await themeWrite('theme/global',change,'PATCH')){themeData.global=Object.assign({},themeData.global,change);themeShow();themeSpread()}
  render();
}

function themeView(){
  const owner=themeOwner();
  if(owner&&tab==='themeedit'&&themeEd)return themeBuilder();
  if(owner&&tab==='themeup')return themeUploadPage();
  if(owner&&tab==='themeperm')return themePermPage();
  return themeList();
}
async function themeClick(a,x){
  if(a==='try'){const t=themeById(x);themeStartTry(x,{id:x,colors:t.colors,design:Object.assign({},t.design,Theme.cleanDesign(themeData.choice&&themeData.choice.design))});return}
  if(a==='endtry'){themeEndTry();return}
  if(a==='use')return themeUse(x);
  if(a==='reset'){
    themeEndTry();
    const before=themeData.choice,r=themeNow();
    themeData.choice={};themeShow();render();
    if(signedIn()){
      const ok=(!r.canChoose||await themeWrite('theme/choice/'+themeWho()+'/id',null))&&await themeWrite('theme/choice/'+themeWho()+'/design',null);
      if(!ok){themeData.choice=before;themeShow();render()}
    }
    return;
  }
  if(!themeOwner())return;
  if(a!=='del')themeArm='';
  if(a==='new'){themeEd=themeDraft(null);themeNote='';tab='themeedit'}
  else if(a==='edit'){themeEd=themeDraft(themeById(x));themeNote='';tab='themeedit'}
  else if(a==='dup'){themeEd=themeDraft(themeById(x),true);themeEd.note=L('This is a copy. Change a colour, then save.','এটা কপি। কোনো রং বদলে সেভ করুন।');themeNote='';tab='themeedit'}
  else if(a==='upload'){themeNote='';tab='themeup'}
  else if(a==='file'){themeChooser.click();return}
  else if(a==='close'){themeEd=null;themeNote='';themeEndTry();tab='themes'}
  else if(a==='tryed'){
    if(!Theme.cleanColors(themeEd.colors))return;
    themeStartTry('*',{id:'preview',colors:themeEd.colors,design:themeEd.design});return;
  }
  else if(a==='save')return themeSave();
  else if(a==='export'){themeExport(themeById(x));return}
  else if(a==='perm')return themeOpenPerm();
  else if(a==='saveperm')return themeSavePerm(x);
  else if(a==='choice')return themeGlobal({choice:!!(themeData.global&&themeData.global.choice===false)});
  else if(a==='active'){
    const t=themeById(x);
    if(t.active&&themeData.global&&themeData.global.default===x)await themeGlobal({default:'classic'});
    return themeSet(x,{active:!t.active});
  }
  else if(a==='users')return themeSet(x,{users:!themeById(x).users});
  else if(a==='default'){
    const t=themeById(x);
    if(!t.active||!t.users){themeNote=L('A default theme must be switched on and given to customers.','ডিফল্ট থিম চালু ও কাস্টমারের জন্য খোলা থাকতে হবে।');render();return}
    return themeGlobal({default:x});
  }
  else if(a==='del'){
    if(themeArm!==x){themeArm=x;render();return}
    themeArm='';
    if(await themeWrite('theme/list/'+x,null)){
      themeData.list=Object.assign({},themeData.list);delete themeData.list[x];
      if(!Theme.BUILTIN[x]&&themeData.global&&themeData.global.default===x)await themeGlobal({default:'classic'});
      themeShow();themeSpread();
    }
  }
  render();scrollTo(0,a==='del'?scrollY:0);
}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('button[data-th]');if(!el)return;
  const [a,x]=el.dataset.th.split(':');themeClick(a,x);
});
/* builder fields update the small picture without redrawing the page */
function themeInput(el){
  if(!el.dataset.th||!themeEd||el.tagName==='BUTTON')return;
  const [a,k]=el.dataset.th.split(':');
  if(a==='name')themeEd.name=el.value;
  else if(a==='desc')themeEd.desc=el.value;
  else if(a==='design')themeEd.design[k]=el.value;
  else if(a==='color'){themeEd.colors[k]=el.value;delete themeEd.hex[k];document.getElementById('thx_'+k).value=el.value.toUpperCase()}
  else if(a==='hex'){
    let v=el.value.trim();if(v&&v[0]!=='#')v='#'+v;
    if(Theme.HEX.test(v)){themeEd.colors[k]=v.toLowerCase();delete themeEd.hex[k];document.getElementById('thc_'+k).value=v.toLowerCase()}
    else themeEd.hex[k]=el.value;
  }else return;
  const mini=document.getElementById('thmini');if(mini)mini.innerHTML=themeMini(themeEd.colors,'');
}
document.addEventListener('input',ev=>themeInput(ev.target));
document.addEventListener('change',ev=>{
  const el=ev.target,[a,k]=(el.dataset.th||'').split(':');
  if(a==='pick'){themeDesign(Object.assign({},themeData.choice&&themeData.choice.design,{[k]:el.value}));return}
  themeInput(el);
});
