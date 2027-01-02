/* the tournament management home page: header, numbers, featured tournament, filters, cards and recent activity */
let tlFilter='all',tlSort='new',tlFind='',tlMenu=null;
const tlCss=`<style>
.tl-top{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center}.tl-top h2{margin:0;font-size:1.2rem}.tl-top p{grid-column:1/4;margin:0;opacity:.75;font-size:.82rem}
html body .tl-ic{position:relative;width:auto;min-height:0;margin:0;padding:8px 11px;border-radius:12px;font-size:.9rem;background:#0d1f4f;color:#fff;border:1px solid #ffffff26;max-width:110px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.tl-ic sup{background:#e5142c;border-radius:9px;padding:0 5px;margin-left:3px;font-size:.65rem}
.tl-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.tl-stats div{background:#0d1f4f;border:1px solid #ffffff1f;border-radius:14px;padding:8px 2px;text-align:center;color:#fff}
.tl-stats i{font-style:normal;display:block}.tl-stats b{display:block;font-size:1.35rem;color:#ffd23f}.tl-stats span{font-size:.68rem;color:#c3d0f5}
.tl-feat{border-radius:20px;overflow:hidden;border:1px solid #f5c83888;background:linear-gradient(135deg,#17357a,#0a1740);color:#fff;margin:0 0 12px}
.tl-cover{position:relative;height:118px;background:radial-gradient(circle at 80% 0,#f5c83840,transparent 60%),linear-gradient(135deg,#0f7a2c,#0a1740)}.tl-cover img{width:100%;height:100%;object-fit:cover;display:block}
.tl-cover em{position:absolute;top:8px;left:8px;font-style:normal;font-size:.7rem;font-weight:800;background:#ffd23f;color:#1b1204;border-radius:8px;padding:2px 8px}.tl-cover .chip{position:absolute;top:8px;right:8px;color:#fff}
.tl-body{padding:10px 12px 12px}.tl-name{display:flex;gap:10px;align-items:center}.tl-name img,.tl-name i{width:44px;height:44px;border-radius:12px;object-fit:cover;flex:none;display:grid;place-items:center;font-style:normal;font-size:1.5rem;background:#ffffff14}
.tl-name div{min-width:0}.tl-name b{display:block;overflow-wrap:anywhere;font-size:1.05rem}.tl-name small{color:#a9bbe6}
.tl-facts{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin:9px 0;font-size:.8rem;color:#c3d0f5;overflow-wrap:anywhere}
.tl-acts{display:flex;gap:6px}html body .tl-acts button{min-height:0;margin:0;padding:10px 12px;font-size:.9rem;border-radius:12px;background:#ffffff12;color:#fff;border:1px solid #ffffff2e;width:auto}
html body .tl-acts button.red{border-color:#ff6b6b;color:#ff9a9a}html body .tl-acts button.arm{background:#b3121f;color:#fff;font-weight:800}
html body .tl-acts button.go{flex:1;background:linear-gradient(180deg,#27c452,#0f7a2c);border:0;font-weight:800}
.tl-menu{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}html body .tl-menu button{min-height:0;margin:0;padding:9px 6px;font-size:.82rem;border-radius:10px;background:#ffffff12;color:#fff;border:1px solid #ffffff2e}
html body .tl-menu button.red{border-color:#ff6b6b;color:#ff9a9a}.tl-menu small{grid-column:1/3;color:#a9bbe6}
#tnone[hidden]{display:none!important}
.tl-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}html body .tl-chips button{width:auto;min-height:0;margin:0;padding:7px 12px;font-size:.82rem;border-radius:20px;background:#0d1f4f;color:#fff;border:1px solid #ffffff26}
html body .tl-chips button.on{background:linear-gradient(180deg,#ffe27a,#d99a0b);color:#1b1204;font-weight:800;border-color:#ffe27a}
.tl-find{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}.tl-find input,.tl-find select{margin:0}
.tl-list{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))}.tl-list .tl-feat{margin:0;border-color:#ffffff26}.tl-list .tl-cover{height:84px}
.tl-log{margin-top:12px;border-radius:16px;padding:12px;background:#0a1740;color:#fff;border:1px solid #ffffff1f}.tl-log h3{margin:0 0 6px;font-size:1rem}
.tl-log p{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 8px;margin:0;padding:7px 0;border-top:1px solid #ffffff14;font-size:.85rem}.tl-log p i{grid-row:span 2;font-style:normal}.tl-log p small{color:#a9bbe6}
</style>`;
/* ---- activity: kept inside each tournament, so it travels with it to the other phones ---- */
function tlLog(t,k,v){if(t)t.log=[...(t.log||[]),{at:Date.now(),k,v:v||''}].slice(-20)}
const tlMergeLog=(a,b)=>[...new Map([...(a.log||[]),...(b.log||[])].map(e=>[e.at+e.k,e])).values()].sort((p,q)=>p.at-q.at).slice(-20);
const TL_LOG={new:['🆕','Tournament created','নতুন টুর্নামেন্ট তৈরি হলো'],edit:['✏️','Information updated','তথ্য হালনাগাদ হলো'],status:['🔄','Status changed','অবস্থা বদলালো'],done:['🏆','Tournament completed','টুর্নামেন্ট সম্পন্ন হলো'],
  copy:['📄','Made as a copy','কপি করে তৈরি হলো'],arch:['🗄️','Archived','আর্কাইভ করা হলো'],unarch:['📤','Brought back from the archive','আর্কাইভ থেকে ফেরানো হলো'],feat:['⭐','Chosen as featured','ফিচার্ড করা হলো']};
const tlWhen=at=>new Date(at).toLocaleString(lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const tlEvents=()=>T.list.flatMap(t=>(t.log||[]).map(e=>({t,e}))).sort((a,b)=>b.e.at-a.e.at);
const tlSeen=()=>{try{return +localStorage.getItem('gramSeenLog')||0}catch(e){return 0}};
/* ---- */
const tlBlank=t=>!!t.blank&&!t.name&&!t.info&&!(t.teams||[]).length&&!(t.fixtures||[]).length&&!(t.id===T.cur?M:load(t.id,'')).inns.length;
const tlAll=()=>T.list.filter(t=>!tlBlank(t));
const tlIs={all:i=>!i.arch,running:i=>!i.arch&&i.status==='running',upcoming:i=>!i.arch&&i.status==='upcoming',completed:i=>!i.arch&&i.status==='completed',draft:i=>!i.arch&&i.status==='draft',arch:i=>!!i.arch};
function tlFeatured(){
  const open=tlAll().filter(t=>!info(t).arch),pick=open.filter(t=>info(t).feat).sort((a,b)=>info(b).feat-info(a).feat)[0];
  return pick||open.find(t=>info(t).status==='running')||open.find(t=>t.id===T.cur)||open[0];
}
function tlCard(t,big){
  const i=info(t),m=t.id===T.cur?M:load(t.id),I=m.inns[m.cur],season=[esc(i.season),i.start?i.start.slice(0,4):''].filter(Boolean)[0]||'';
  const live=I&&unfinished(m)?withM(m,()=>plain(tname(I.bat)))+' '+I.runs+'/'+I.wk+' ('+ov(I.legal)+')':'';
  const act=(label,a,cls='')=>`<button class="${cls}" data-a="${a}">${label}</button>`;
  const menu=tlMenu===(big?'*':'')+t.id&&isAdmin()?`<div class="tl-menu">
    ${act('✏️ '+L('Edit','সম্পাদনা'),'tedit:'+t.id)}${act('📄 '+L('Duplicate','কপি করুন'),'tdup:'+t.id)}
    <small>${L('Change status','অবস্থা বদলান')}</small>
    ${Object.entries(STATUS).filter(([k])=>k!==i.status).map(([k,v])=>act(L(...v),'tstat:'+t.id+':'+k)).join('')}
    ${act(i.arch?'📤 '+L('Unarchive','ফেরত আনুন'):'🗄️ '+L('Archive','আর্কাইভ'),'tarch:'+t.id)}
    ${big?'':act('⭐ '+L('Make featured','ফিচার্ড করুন'),'tfeat:'+t.id)}</div>`:'';
  const fact=(icon,v)=>v?`<span>${icon} ${v}</span>`:'';
  return `<div class="tl-feat" data-name="${esc((t.name||'')+' '+i.season+' '+i.location+' '+i.organizer).toLowerCase()}">
    <div class="tl-cover">${i.banner?`<img alt="" data-img="${esc(i.banner)}">`:''}${big?`<em>⭐ ${L('Featured','ফিচার্ড')}</em>`:''}<span class="chip ${i.status}">${i.arch?L('Archived','আর্কাইভ'):L(...STATUS[i.status])}</span></div>
    <div class="tl-body"><div class="tl-name">${i.logo?pic(i.logo,'',''):'<i>🏆</i>'}<div><b>${tourName(t)}</b><small>${season}</small></div></div>
    ${live?`<div class="gold">🔴 ${live}</div>`:''}
    <div class="tl-facts">${fact('👥',L((t.teams||[]).length+' teams',(t.teams||[]).length+' টি দল'))}${fact('🏏',L(tpFx(t).length+' matches',tpFx(t).length+' টি ম্যাচ'))}${fact('📅',tpDay(i.start))}${fact('📍',esc(i.location))}${big?fact('🎗️',esc(i.organizer)):''}</div>
    <div class="tl-acts">${act(big?L('View tournament','টুর্নামেন্ট দেখুন'):L('View details','বিস্তারিত'),'thub:'+t.id,'go')}${isAdmin()?act('✏️','tedit:'+t.id)+act(del===t.id?'🗑 '+L('Tap again','আবার চাপুন'):'🗑','tdel:'+t.id,'red'+(del===t.id?' arm':''))+act('⋮','tmore:'+(big?'*':'')+t.id):''}</div>${menu}</div></div>`;
}
function tlRows(){
  /* the featured one is already shown above */
  const feat=tlFeatured(),list=tlAll().filter(t=>(!feat||t.id!==feat.id)&&tlIs[tlFilter](info(t)));
  const by={new:(a,b)=>T.list.indexOf(b)-T.list.indexOf(a),name:(a,b)=>(a.name||'').localeCompare(b.name||''),date:(a,b)=>(info(b).start||'').localeCompare(info(a).start||'')}[tlSort];
  return list.sort(by).map(t=>tlCard(t)).join('');
}
function toursView(){
  const all=tlAll().map(info),n=k=>all.filter(tlIs[k]).length,feat=tlFeatured(),events=tlEvents(),fresh=events.filter(x=>x.e.at>tlSeen()).length;
  const who=TENANT?panelBrand():signedIn()?L('Owner','মালিক'):L('Log in','লগইন');
  const stat=(icon,v,en,bn)=>`<div><i>${icon}</i><b>${v}</b><span>${L(en,bn)}</span></div>`;
  const chip=(k,en,bn)=>`<button class="${tlFilter===k?'on':''}" data-a="tfil:${k}">${L(en,bn)} ${n(k)}</button>`;
  const opt=(v,en,bn)=>`<option value="${v}" ${tlSort===v?'selected':''}>${L(en,bn)}</option>`;
  setTimeout(tlSearch);
  return `${tlCss}<div class="tl-top"><h2>🏆 ${L('Tournament management','টুর্নামেন্ট পরিচালনা')}</h2>
    <button class="tl-ic" data-a="tbell" aria-label="${L('Notifications','নোটিফিকেশন')}">🔔${fresh?`<sup>${fresh}</sup>`:''}</button><button class="tl-ic" data-a="tab:settings">👤 ${who}</button>
    <p>${L('All your tournaments in one place.','আপনার সব টুর্নামেন্ট এক জায়গায়।')}</p></div>
  ${isAdmin()?btn('➕ '+L('Create tournament','নতুন টুর্নামেন্ট তৈরি'),'tnew','main'):loginCard()}
  <div class="tl-stats">${stat('🏆',n('all'),'Total','মোট')}${stat('🔴',n('running'),'Live','চলমান')}${stat('📅',n('upcoming'),'Upcoming','আসন্ন')}${stat('✅',n('completed'),'Completed','সম্পন্ন')}</div>
  ${feat&&tlIs[tlFilter](info(feat))?tlCard(feat,true):''}
  <div class="tl-find"><input id="tsearch" type="search" placeholder="🔍 ${L('Search tournaments','টুর্নামেন্ট খুঁজুন')}" value="${esc(tlFind)}">
    <select id="tsort" aria-label="${L('Sort','সাজান')}">${opt('new','Newest','নতুন আগে')}${opt('name','Name','নাম')}${opt('date','Start date','শুরুর তারিখ')}</select></div>
  <div class="tl-chips">${chip('all','All','সব')}${chip('running','Live','চলমান')}${chip('upcoming','Upcoming','আসন্ন')}${chip('completed','Completed','সম্পন্ন')}${chip('draft','Draft','খসড়া')}${chip('arch','Archived','আর্কাইভ')}</div>
  <div class="tl-list" id="tlist">${tlRows()}</div><div class="card" id="tnone" hidden><small>${L('No tournament here.','এখানে কোনো টুর্নামেন্ট নেই।')}</small></div>
  <div class="tl-log" id="tlog"><h3>🕘 ${L('Recent activity','সাম্প্রতিক কার্যক্রম')}</h3>${events.slice(0,8).map(({t,e})=>{const x=TL_LOG[e.k]||TL_LOG.edit;return `<p><i>${x[0]}</i><span><b>${tourName(t)}</b>: ${L(x[1],x[2])}${e.v&&STATUS[e.v]?' → '+L(...STATUS[e.v]):''}</span><small>${tlWhen(e.at)}</small></p>`}).join('')||`<small>${L('What you do from now on will be listed here.','এখন থেকে যা করবেন তা এখানে দেখাবে।')}</small>`}</div>
  ${btn('💾 '+L('Backup and summary','ব্যাকআপ ও সারাংশ'),'tab:dash')}`;
}
/* typing only hides cards, so the keyboard stays up */
function tlSearch(){
  const box=document.getElementById('tlist');if(!box)return;let shown=0;
  for(const c of document.querySelectorAll('#view .tl-feat')){c.hidden=!c.dataset.name.includes(tlFind.trim().toLowerCase());if(!c.hidden)shown++}
  document.getElementById('tnone').hidden=shown>0;
}
document.addEventListener('input',e=>{if(e.target.id==='tsearch'){tlFind=e.target.value;tlSearch()}});
document.addEventListener('change',e=>{if(e.target.id==='tsort'){tlSort=e.target.value;render()}});
function tlClick(a,x,y){
  if(a==='tfil'){tlFilter=x;tlMenu=null;render();return true}
  if(a==='tmore'){tlMenu=tlMenu===x?null:x;del=null;render();return true}
  if(a==='tbell'){try{localStorage.setItem('gramSeenLog',Date.now())}catch(e){}render();document.getElementById('tlog')?.scrollIntoView({behavior:'smooth'});return true}
  if(!['tdup','tstat','tarch','tfeat'].includes(a))return false;
  const t=T.list.find(v=>v.id===(x||''));if(!t||!isAdmin())return true;
  const change=p=>{t.info=Object.assign(info(t),p);t.infoAt=Date.now()};
  if(a==='tdup'){
    /* the teams, players and settings are copied; matches and scores start empty */
    const now=Date.now(),copy={id:'t'+newCode(),name:((t.name||L('Tournament','টুর্নামেন্ট'))+' ('+L('copy','কপি')+')').slice(0,40),code:newCode(),at:now,infoAt:now,teamsAt:now,
      info:Object.assign(info(t),{status:'draft',winner:'',arch:false,feat:0,start:'',end:''}),teams:JSON.parse(JSON.stringify(t.teams||[])),groups:JSON.parse(JSON.stringify(t.groups||null))||undefined};
    T.list.push(copy);tlLog(copy,'copy');tlFilter='all'}
  if(a==='tstat'&&STATUS[y]){change({status:y});tlLog(t,y==='completed'?'done':'status',y)}
  if(a==='tarch'){const on=!info(t).arch;change({arch:on});tlLog(t,on?'arch':'unarch')}
  if(a==='tfeat'){for(const v of T.list)if(info(v).feat){v.info=Object.assign(info(v),{feat:0});v.infoAt=Date.now()}change({feat:Date.now()});tlLog(t,'feat')}
  tlMenu=null;saveT();render();return true;
}
