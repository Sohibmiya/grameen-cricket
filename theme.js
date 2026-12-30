/* Themes, shared by every page. A theme is only a list of colours and a few named design choices,
   each checked here before use, so nothing a file or the database holds can run as code or inject CSS. */
(()=>{
const COLOR_KEYS=[
  ['primary','Primary','প্রধান রং'],['secondary','Secondary','দ্বিতীয় রং'],['bg','Background','পেছনের রং'],['sidebar','Sidebar','সাইডবার / মেনু'],
  ['header','Header','হেডার'],['card','Card background','কার্ডের রং'],['button','Button','বাটন'],['buttonText','Button text','বাটনের লেখা'],
  ['text','Main text','মূল লেখা'],['text2','Secondary text','হালকা লেখা'],['border','Border','বর্ডার'],['accent','Accent','হাইলাইট'],
  ['success','Success','সফল'],['warning','Warning','সতর্কতা'],['error','Error','ভুল / বিপদ']];
const DESIGN={
  appearance:['Light / dark','লাইট / ডার্ক',{theme:['As the theme','থিম অনুযায়ী'],light:['Light','লাইট'],dark:['Dark','ডার্ক']}],
  font:['Font size','লেখার মাপ',{normal:['Normal','সাধারণ'],small:['Small','ছোট'],large:['Large','বড়']}],
  corners:['Cards','কার্ডের কোণা',{rounded:['Rounded','গোল'],square:['Square','চৌকো']}],
  button:['Button shape','বাটনের আকার',{rounded:['Rounded','গোল কোণা'],pill:['Pill','লম্বা গোল'],square:['Square','চৌকো']}],
  layout:['Dashboard layout','ড্যাশবোর্ড সাজ',{grid:['Grid','ঘর আকারে'],list:['List','তালিকা আকারে'],compact:['Tight','ঘন']}],
  sidebar:['Sidebar / menu','সাইডবার / মেনু',{expanded:['Expanded','বড়'],compact:['Compact','ছোট']}],
  shadow:['Card shadow','কার্ডের ছায়া',{on:['On','চালু'],off:['Off','বন্ধ']}],
  border:['Border style','বর্ডারের ধরন',{thin:['Thin','চিকন'],thick:['Thick','মোটা'],none:['None','নেই']}]};
const plainDesign=()=>Object.fromEntries(Object.entries(DESIGN).map(([k,v])=>[k,Object.keys(v[2])[0]]));
const palette=list=>Object.fromEntries(COLOR_KEYS.map(([k],i)=>[k,list.split(' ')[i]]));
const made=(name,desc,colors)=>({name,desc,colors:palette(colors)});
/* order: primary secondary bg sidebar header card button buttonText text text2 border accent success warning error */
const BUILTIN={
  blackgold:made('Black Gold','Black with gold','#b8860b #5c4a12 #0a0a0a #121212 #141414 #191919 #2a2414 #ffe9a8 #f7f3e8 #b8ae93 #5a4a18 #d4af37 #1f9d55 #e08a12 #d9363e'),
  ocean:made('Ocean Blue','Deep sea blue','#1677d2 #0e9fb3 #04172b #06213d #07294a #0a2747 #10467a #ffffff #eef7ff #9cc3e6 #1d5c92 #46d5ff #17a673 #f29d1f #e5484d'),
  emerald:made('Emerald Green','Green field','#0f9d63 #0b7285 #03180f #05261a #063020 #0a2e1f #0f5c3c #ffffff #effcf5 #a3cfba #1c6b49 #f2c94c #22c55e #f08c00 #e5484d'),
  purple:made('Royal Purple','Royal purple','#7c3aed #c026d3 #12062b #1b0a3d #220d4a #231047 #45207f #ffffff #f6f0ff #bba8e0 #52308f #f5c451 #16a368 #f59e0b #ef4458'),
  light:made('Pure Light','White, easy to read in sunlight','#1d5fd1 #6d3fc4 #eef2f8 #ffffff #ffffff #ffffff #e3ebfa #0b2a63 #0b1636 #4a5a80 #b9c7e3 #8a5d00 #127a3a #a85400 #c1121f'),
  midnight:made('Midnight Dark','Soft dark grey','#3b82f6 #64748b #0b0f17 #111722 #111722 #151c29 #232d40 #e8eefc #e6eaf2 #8f9bb3 #2a3447 #93c5fd #22a06b #d9901a #e2555f')};
const CLASSIC={name:'Original',desc:'The design the panel came with'};
const HEX=/^#[0-9a-f]{6}$/i;
/* a complete set of colours, or null when anything in it is not a plain #rrggbb colour */
function cleanColors(c){
  if(!c||typeof c!=='object')return null;
  const out={};
  for(const [k] of COLOR_KEYS){if(typeof c[k]!=='string'||!HEX.test(c[k]))return null;out[k]=c[k].toLowerCase()}
  return out;
}
/* only the named choices above survive */
function cleanDesign(d){
  const out={};
  for(const k in DESIGN)if(d&&typeof d[k]==='string'&&Object.prototype.hasOwnProperty.call(DESIGN[k][2],d[k]))out[k]=d[k];
  return out;
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('');
const on=h=>contrast(h,'#ffffff')>=contrast(h,'#111111')?'#ffffff':'#111111';
/* the same hue, moved lighter or darker until it can be read on the given surface */
function readable(c,surface){
  const toward=lum(surface)>.35?'#000000':'#ffffff';
  for(let t=0;t<=1;t+=.1){const m=mix(c,toward,t);if(contrast(m,surface)>=4.2)return m}
  return toward;
}
const LIGHT={bg:'#eef2f8',sidebar:'#ffffff',header:'#ffffff',card:'#ffffff',text:'#0b1636',text2:'#4a5a80',border:'#c3cfe6',button:'#e3ebfa',buttonText:'#0b2a63'};
const DARK={bg:'#0b1020',sidebar:'#10172b',header:'#10172b',card:'#141c33',text:'#ffffff',text2:'#a9b6d3',border:'#2b3a63',button:'#1d2a4d',buttonText:'#ffffff'};

function colorVars(colors,appearance){
  let c=colors;
  if(appearance==='light'&&lum(c.bg)<.35)c=Object.assign({},c,LIGHT);
  if(appearance==='dark'&&lum(c.bg)>=.35)c=Object.assign({},c,DARK);
  const v={};
  for(const [k] of COLOR_KEYS)v['--t-'+k]=c[k];
  for(const k of ['primary','secondary','accent','success','warning','error','header','sidebar','card'])v['--on-'+k]=on(c[k]);
  for(const k of ['accent','success','error'])v['--'+k+'-text']=readable(c[k],c.card);
  v['--t-field']=mix(c.card,c.bg,.5);v['--t-raise']=mix(c.card,c.text,.07);
  Object.assign(v,{'--bg':c.bg,'--fg':c.text,'--card':c.card,'--line':c.border,'--mut':c.text2,'--gold':v['--accent-text'],'--green':c.success,'--red':c.error});
  return {vars:v,light:lum(c.bg)>=.35,c};
}

/* one rule list for the four pages; each selector simply matches nothing where a page has no such part */
function sheet(){
  const C='html[data-colors]';
  const R=(sel,body)=>sel.split(',').map(s=>s.startsWith('body')?C+' '+s:C+' '+s).join(',')+'{'+body+'}';
  const grad=v=>`linear-gradient(var(${v}),color-mix(in srgb,var(${v}) 80%,#000))`;
  const solid=(sel,k)=>R(sel,`background:${grad('--t-'+k)};border-color:var(--t-${k});color:var(--on-${k})`);
  return [
  R('body','background:var(--t-bg);color:var(--t-text)'),
  R('header,#head','background:var(--t-header);color:var(--on-header);border-color:var(--t-accent)'),
  R('header .brand,header .slogan,header small,header #status','color:var(--on-header)'),
  R('#tabs button,#tabs a,nav,nav button,.sub button','background:var(--t-sidebar);color:var(--on-sidebar);border-color:var(--t-border)'),
  R('body:not(.playing) #tabs','background:var(--t-sidebar);border-color:var(--t-border)'),
  R('nav button.on,.sub button.on','color:var(--on-sidebar);border-color:var(--t-accent);text-shadow:none'),
  R('button,a.btn,.linkbtn,#set button,#pick button',`background:${grad('--t-button')};color:var(--t-buttonText);border-color:var(--t-border)`),
  solid('button.sel,button.main,#tabs button.sel,#view .sqrow.on .tick,#set button.big,#go','success'),
  solid('button.blue,.fb,#set button.big.alt,.big.alt','primary'),
  solid('button.purple','secondary'),
  solid('button.orange','warning'),
  solid('button.red,.badge,.tag.live,#view .livebox .badge','error'),
  solid('button.yel,#view .goldbtn,.seg button.on,.chips button.on,#pick button.on,button.on,.avatar,.sqrow>b,#view .step i,.ball.s','accent'),
  solid('#view .step i.ok,.tag.done','success'),
  R('input,select,textarea,#set input,#set #home,#ctlback,#set #lang,#lang,#menu','background:var(--t-field);color:var(--t-text);border-color:var(--t-border)'),
  R('select:disabled','color:var(--t-text)'),
  R('.card,.bar:not(header .bar),.info,#view .step,#view .tile,.rentstrip,.kv,.plist,.stat,form,.cl,#set details,#view .zoomrow',
    'background:var(--t-card);color:var(--t-text);border-color:var(--t-border)'),
  R('header .bar','background:none;color:var(--on-header)'),
  R('#view .tile','background:linear-gradient(165deg,var(--t-raise),var(--t-card) 70%);border-color:var(--t-accent)'),
  R('.ring','background:var(--t-primary);border-color:var(--t-accent);box-shadow:none'),
  R('.ring svg','stroke:var(--on-primary)!important'),
  R('.control,.livebox,.hubhead,.hello,.rbanner,#view .livebox,.tour.now,.head','border-color:var(--t-accent)'),
  R('.hello,.rbanner,.hero,.head','background:linear-gradient(120deg,var(--t-raise),var(--t-card));color:var(--t-text)'),
  R('.hello p,.hello h1,.rbanner span','color:var(--t-text)'),
  R('.hello h1 span,.brand span,h1 span','color:var(--success-text)'),
  R('.team',`background:${grad('--t-primary')};border-color:var(--t-primary);color:var(--on-primary)`),
  R('.team.b',`background:${grad('--t-secondary')};border-color:var(--t-secondary);color:var(--on-secondary)`),
  R('.team .sc,.team small','color:var(--on-primary)'),
  R('.team.b .sc,.team.b small','color:var(--on-secondary)'),
  R('h3,.gold,.sc,.tname,.vs,.stat b,.prow .no,.vsline b,.hero .score,#view .livebox .big,label.who,.who,.cup','color:var(--accent-text)'),
  R('small,label,.slogan,th,#sub,.note,.cup span,#set label,.cap','color:var(--t-text2)'),
  R('h1,h2,label span,summary,.saved b','color:var(--t-text)'),
  R('th,.prow.head,.cap,.cup','background:var(--t-raise)'),
  R('td,th,.prow,.row','border-color:var(--t-border)'),
  R('.prow:nth-child(odd)','background:var(--t-raise)'),
  R('.prow.head','color:var(--t-text)'),
  R('.prow .shot small','color:var(--t-text)'),
  R('#view .step em,.pill','background:var(--t-field);color:var(--accent-text);border-color:var(--t-accent)'),
  R('.pic,.ph','background:var(--t-field);color:var(--t-text);border-color:var(--t-accent)'),
  R('#set,#ctl','background:var(--t-bg);color:var(--t-text)'),
  R('body.playing #top,body.playing.menu #tabs','background:var(--t-bg);border-color:var(--t-border)'),
  R('#mlive','color:var(--t-text2)'),R('#mlive.on,#netsum.bad','color:var(--error-text)'),R('#netsum.ok','color:var(--success-text)'),
  R('.meter i','background:linear-gradient(90deg,var(--t-success),var(--t-accent))'),
  R('.meter','background:var(--t-raise)'),
  /* design choices work with or without a colour theme */
  ...['square'].map(()=>'html[data-corners=square] :is(.card,.tile,.step,.team,.bar,.info,input,select,textarea,.stat,.plist,.hello,.rentstrip,.rbanner,.kv,.cl,form,.head,#set details,#tabs button,#tabs a){border-radius:3px!important}'),
  'html[data-button=pill] :is(button:not(nav button,.sub button,.tile,.step,.card),a.btn,.linkbtn){border-radius:999px!important}',
  'html[data-button=square] :is(button:not(.card),a.btn,.linkbtn){border-radius:3px!important}',
  'html[data-font=small] :is(main,form){zoom:.92}',
  'html[data-font=large] :is(main,form){zoom:1.12}',
  'html[data-shadow=off] :is(.card,.tile,.step,button,a.btn,.hello,.rbanner,header,nav,form,.cl,.head,.stat){box-shadow:none!important;text-shadow:none!important}',
  'html[data-border=thick] :is(.card,.tile,.step,.info,.bar:not(header .bar),input,select,textarea,.cl,form){border-width:2.5px!important;border-style:solid}',
  'html[data-border=none] :is(.card,.tile,.step,.info,.cl,form){border-color:transparent!important}',
  'html[data-layout=list] #view .tiles{grid-template-columns:minmax(0,1fr)}',
  'html[data-layout=list] #view .tiles .tile{flex-direction:row;gap:14px;padding:10px 18px;text-align:left}',
  'html[data-layout=compact] :is(.card,#view .step){padding:6px 8px!important;gap:5px}',
  'html[data-layout=compact] :is(main,#view){gap:5px!important}',
  'html[data-layout=compact] #view .tile{padding-block:8px}html[data-layout=compact] .ring{width:40px;height:40px}',
  'html[data-sidebar=compact] #tabs button,html[data-sidebar=compact] #tabs a{font-size:.62rem!important;min-height:28px!important;padding:2px!important}',
  'html[data-sidebar=compact] nav button{font-size:.6rem;padding:2px}html[data-sidebar=compact] nav button b{font-size:.95rem}',
  '@media(min-width:640px){html[data-sidebar=compact] body:not(.homepg,.welcome,.playing) .shell{grid-template-columns:104px minmax(0,1fr)}}'
  ].join('\n');
}

/* snap: {id, colors or null, design} */
function apply(snap){
  const root=document.documentElement;
  const design=Object.assign(plainDesign(),cleanDesign(snap&&snap.design));
  /* the original design is dark, so asking it to be light borrows the light colours */
  const colors=snap&&cleanColors(snap.colors)||(design.appearance==='light'?cleanColors(BUILTIN.light.colors||BUILTIN.light):null);
  let el=document.getElementById('gc-theme');
  if(!el){el=document.createElement('style');el.id='gc-theme';document.head.appendChild(el);el.textContent=sheet()}
  for(const k of [...root.style])if(k.startsWith('--'))if(/^--(t-|on-|accent-text|success-text|error-text|bg$|fg$|card$|line$|mut$|gold$|green$|red$)/.test(k))root.style.removeProperty(k);
  root.toggleAttribute('data-colors',!!colors);
  if(colors){
    const {vars,light,c}=colorVars(colors,design.appearance);
    for(const k in vars)root.style.setProperty(k,vars[k]);
    root.style.colorScheme=light?'light':'dark';root.style.background=c.bg;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',c.header);
  }else{root.style.colorScheme='';root.style.background=''}
  for(const k in DESIGN)if(k!=='appearance'){
    if(design[k]===plainDesign()[k])root.removeAttribute('data-'+k);else root.setAttribute('data-'+k,design[k]);
  }
}

/* every theme there is: the ready-made ones, with the owner's changes and additions on top */
function all(list){
  list=list||{};
  const out=[{id:'classic',builtin:true,name:CLASSIC.name,desc:CLASSIC.desc,colors:null,design:{},active:true,users:true}];
  const ids=[...Object.keys(BUILTIN),...Object.keys(list).filter(id=>!BUILTIN[id]&&id!=='classic').sort((a,b)=>(list[a].createdAt||0)-(list[b].createdAt||0))];
  for(const id of ids){
    if(!/^[a-z0-9]{3,20}$/.test(id))continue;
    const base=BUILTIN[id],o=list[id]||{};
    const colors=cleanColors(o.colors)||(base&&base.colors);
    if(!colors)continue;
    out.push({id,builtin:!!base,edited:!!(base&&o.colors),name:String(o.name||base&&base.name||id).slice(0,40),desc:String(o.desc!==undefined?o.desc:base&&base.desc||'').slice(0,120),
      colors,design:cleanDesign(o.design),active:o.active!==false,users:o.users!==false,by:o.by||(base?'Grameen Cricket':''),createdAt:o.createdAt||0,updatedAt:o.updatedAt||0,
      preview:/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(o.preview||'')?o.preview:''});
  }
  return out;
}
/* which theme a person sees. who: 'main' is the owner's panel, otherwise a rented panel */
function resolve(data,tenant){
  const themes=all(data&&data.list),g=data&&data.global||{},p=tenant&&data&&data.perm||{},c=data&&data.choice||{};
  const usable=id=>{const t=themes.find(x=>x.id===id);return !!t&&(id==='classic'||t.active&&(!tenant||t.users&&(!p.only||!!p.only[id])))};
  const forced=tenant&&p.forced&&usable(p.forced)?p.forced:'';
  const canChoose=!tenant||g.choice!==false&&p.choice!==false&&!forced;
  const def=usable(g.default)?g.default:'classic';
  const id=forced||(canChoose&&c.id&&usable(c.id)?c.id:def);
  const t=themes.find(x=>x.id===id);
  return {snap:{id,colors:t.colors,design:Object.assign({},t.design,cleanDesign(c.design))},id,def,forced,canChoose,usable,themes};
}
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* pages without the panel's login: take the snapshot the panel published, or the owner's default */
async function follow(root,sub,key){
  const get=async url=>{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw 0;return r.json()};
  try{
    let snap=sub===null?null:await get(root+sub+'/live/paneltheme0.json');
    if(!snap){const [list,global]=await Promise.all([get(root+'/theme/list.json'),get(root+'/theme/global.json')]);snap=resolve({list,global},false).snap}
    keep(key,snap);apply(snap);
  }catch(e){}
}
window.Theme={COLOR_KEYS,DESIGN,BUILTIN,HEX,cleanColors,cleanDesign,colorVars,apply,all,resolve,follow,read,keep,lum,on,plainDesign};
})();
