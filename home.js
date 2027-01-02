/* Home screen, tournament list, one tournament's steps, viewer link, settings and saved scorecards. */
const HOME_PAGES=['tours','hub','newm','more','adv','link','settings','sc','themes','themeedit','themeup','themeperm','quick'];
const icon=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICONS={
  cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4c0 3 1.5 4.5 3.4 4.8M17 6h3c0 3-1.5 4.5-3.4 4.8M12 14v4M8 21h8M9.5 18h5"/>',
  cam:'<rect x="2.5" y="6.5" width="13" height="11" rx="2.5"/><path d="M15.5 10.5l6-3v9l-6-3z"/>',
  link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4"/>',
  bag:'<rect x="3" y="7.5" width="18" height="13" rx="2.5"/><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3 13h18M12 11.8v2.6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'
};
const tileIn=(k,name)=>`<span class="ring">${icon(ICONS[k])}</span><span>${name}</span>`;
const tile=(k,color,name,action,more='')=>`<button class="tile ${more}" style="--a:${color}" data-a="${action}">${tileIn(k,name)}</button>`;
const version=()=>`<small style="text-align:center">${L('Version 53','সংস্করণ ৫৩')}</small>`;

/* every match of one tournament that has been started: '' is the match outside the fixtures */
const matchesOf=t=>['',...(t.fixtures||[]).map(x=>x.id)].map(fx=>{
  const m=t.id===T.cur&&fx===curFx(t.id)?M:load(t.id,fx);return {t,fx,m};
}).filter(v=>v.m.inns.length);
const unfinished=m=>!(m.cur===1&&withM(m,()=>done(inn())));
/* the match to show on the home screen: the one being scored now, if any */
function liveMatch(){
  const list=[...T.list].sort((a,b)=>(b.id===T.cur)-(a.id===T.cur));
  for(const t of list){
    const all=matchesOf(t).filter(v=>unfinished(v.m));
    if(all.length)return all.find(v=>v.fx===curFx(t.id))||all[0];
  }
  return null;
}
const scoreLine=m=>m.inns.map(I=>withM(m,()=>tname(I.bat))+' '+I.runs+'/'+I.wk+' ('+ov(I.legal)+')').join(' • ');
const versus=m=>withM(m,()=>tname(0)+' <b>VS</b> '+tname(1));
function liveCard(){
  const v=liveMatch();if(!v)return '';
  const I=v.m.inns[v.m.cur];
  return `<div class="card livebox"><div class="r"><b>${L('Match in progress','চলমান খেলা')}</b><span class="badge">● LIVE</span></div>
    <small>${tourName(v.t)} • ${versus(v.m)}</small><div class="big">${I.runs}/${I.wk}</div><small>${withM(v.m,()=>tname(I.bat))} • ${ov(I.legal)} ${L('overs','ওভার')}</small>
    <button class="goldbtn" data-a="tlive:${v.t.id}:${v.fx}">🏏 ${L('Score now','স্কোর দিন')}</button></div>`;
}
function welcomeView(){
  const owner=!TENANT&&signedIn(),camera=`camera.html?db=${encodeURIComponent(sync.db)}&code=${encodeURIComponent(sync.code)}`;
  return `<div class="hello">${document.querySelector('header svg')?.outerHTML||''}<div><h1>${panelBrand()||'GRAMEEN <span>CRICKET</span>'}</h1><p>গ্রামের ক্রিকেট, সবার জন্য লাইভ সম্প্রচার!</p></div></div>
  ${TENANT?homeExtra():''}${ADMIN.apiKey&&!signedIn()?loginCard():''}${liveCard()}
  ${tile('cup','#ffc928',L('Tournament','টুর্নামেন্ট'),'tab:tours','wide')}
  <div class="tiles ${owner?'':'three'}"><a class="tile" style="--a:#ff7a2f" href="${camera}">${tileIn('cam',L('Camera','ক্যামেরা'))}</a>${tile('link','#22d6c0',L('Viewer link','দর্শক লিংক'),'tab:link')}${owner?tile('bag','#3fe06b',L('Rental','ভাড়া'),'rent:open'):''}${tile('gear','#a760ff',L('Settings','সেটিংস'),'tab:settings')}</div>
  ${version()}`;
}
function toursView(){
  const cards=T.list.map(t=>{
    const m=t.id===T.cur?M:load(t.id),I=m.inns[m.cur];
    const state=I?withM(m,()=>tname(I.bat))+' '+I.runs+'/'+I.wk+' ('+ov(I.legal)+')':L('Match not started','ম্যাচ শুরু হয়নি');
    return `<div class="card tour${t.id===T.cur?' now':''}">
    <input aria-label="${L('Tournament name','টুর্নামেন্টের নাম')}" id="tn_${t.id}" data-tn="${t.id}" readonly value="${esc(t.name)}" placeholder="${tourName(t)}" maxlength="40">
    <small style="text-align:center;opacity:.65">${L('Double tap the name to edit','নাম বদলাতে দুইবার চাপুন')}</small>
    <div class="vsline">${versus(m)}</div><div class="gold">${state}</div>
    <div class="acts">${btn('🏏 '+L('Open','খুলুন'),'thub:'+t.id,'main')}${T.list.length>1?btn(del===t.id?L('Tap again','আবার চাপুন'):'🗑','tdel:'+t.id,'red'):''}</div></div>`}).join('');
  return `<h3>🏆 ${L('My tournaments','আমার টুর্নামেন্ট')} (${T.list.length})</h3>
  <div class="add"><input id="newt" maxlength="40" placeholder="${L('New tournament name','নতুন টুর্নামেন্টের নাম')}">${btn('➕ '+L('Add','যোগ'),'tadd','blue')}</div>
  <div class="tours">${cards}</div>${btn('📊 '+L('Tournament dashboard','টুর্নামেন্ট ড্যাশবোর্ড'),'tab:dash')}`;
}
const row=(mark,name,note,action,href='')=>{const inner=`<i class="ok">${mark}</i><span><b>${name}</b>${note?`<small>${note}</small>`:''}</span><em>›</em>`;return href?`<a class="step" href="${href}">${inner}</a>`:`<button class="step" data-a="${action}">${inner}</button>`};
function hubView(){
  const t=tour(),list=matchesOf(t),live=list.find(v=>v.fx===curFx(t.id)&&unfinished(v.m))||list.find(v=>unfinished(v.m));
  const saved=list.map(v=>`<div class="r"><span><b>${versus(v.m)}</b><small>${scoreLine(v.m)}</small></span><button class="small" data-a="tsc:${v.fx}">${L('Scorecard','স্কোরকার্ড')}</button></div>`).join('');
  return `${tpHead(t)}
  ${live?`<div class="card livebox"><small>${L('Match in progress','চলমান খেলা')}</small><div class="vsline">${versus(live.m)}</div><div class="gold">${scoreLine(live.m)}</div></div>
  <button class="tp-go" data-a="tlive:${t.id}:${live.fx}">🏏 ${L('Score now','স্কোর দিন')}</button>
  <button class="goldbtn tp-2" data-a="nmopen">➕ ${L('Start a new match','নতুন ম্যাচ শুরু করুন')}</button>`
  :`${tpNext(t)}<button class="tp-go" data-a="nmopen">🏏 ${L('Start a new match','নতুন ম্যাচ শুরু করুন')}</button>`}
  ${tpTiles(t)}
  ${isAdmin()?`<button class="step" data-q="open" data-id="${t.id}"><i class="ok">⚡</i><span><b>${L('Easy schedule','সহজ সূচি')}</b><small>${L('Write team names, get all matches','দলের নাম দিন, সব ম্যাচ তৈরি হবে')}</small></span><em>›</em></button>`:''}
  <details class="tp-more tp-sc"><summary>📋 ${L('Scorecards','স্কোরকার্ড')} (${list.filter(v=>v.m.inns.length).length})</summary>${saved||`<small>${L('No match has been played yet.','এখনো কোনো খেলা হয়নি।')}</small>`}${list.some(v=>v.m.inns.length)?scAllButtons():''}</details>
  ${tpMore(t)}
  ${isAdmin()?`<div class="tp-foot"><button data-a="tedit:${t.id}">✏️ ${L('Edit','সম্পাদনা')}</button></div>`:''}`;
}
/* ---- new match: teams, overs and toss on one page, then the players ---- */
let nm=null,nmNote='';
const nmFresh=()=>({tour:T.cur,a:'',b:'',overs:info(tour()).overs,size:11,w:'',c:''});
/* a scheduled match of the two chosen teams that nobody has started yet */
const waiting=()=>sorted().filter(x=>x.status!=='cancelled'&&!x.nr&&!x.award&&x.a&&x.b&&!started_(x));
function newmView(){
  if(!isAdmin())return `<h3>➕ ${L('New match','নতুন ম্যাচ')}</h3>${loginCard()}`;
  if(!nm||nm.tour!==T.cur)nm=nmFresh();
  const list=teams().filter(t=>t.status!=='inactive');
  const sel=(k,label)=>`<label>${label}<select id="nm_${k}" data-nm="${k}"><option value="">${L('Choose','বাছুন')}</option>${list.map(t=>`<option value="${t.id}" ${nm[k]===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></label>`;
  const num=(k,label,min,max)=>`<label>${label}<input type="number" id="nm_${k}" data-nm="${k}" inputmode="numeric" min="${min}" max="${max}" value="${nm[k]}"></label>`;
  const name=k=>nm[k]?esc(teamName(tour(),nm[k])):L(k==='a'?'Team 1':'Team 2',k==='a'?'দল ১':'দল ২');
  const pickb=(act,on,text)=>btn(text,act,on?'sel':'');
  const sched=waiting().slice(0,6).map(x=>btn('📅 '+esc(teamName(tour(),x.a))+' VS '+esc(teamName(tour(),x.b)),'nmfx:'+x.id)).join('');
  return `<h3>➕ ${L('New match','নতুন ম্যাচ')} • ${tourName(tour())}</h3>
  ${sched?`<div class="card"><small>${L('Already in the fixtures. Tap to fill it in.','সূচিতে আছে। চাপলে নিচে বসে যাবে।')}</small>${sched}</div>`:''}
  <div class="card"><h3>${L('1. Teams','১. কোন দুই দল')}</h3>${sel('a',L('Team 1','দল ১'))}${sel('b',L('Team 2','দল ২'))}
    <div class="add"><input id="nmteam" maxlength="40" placeholder="${L('New team name','নতুন দলের নাম')}">${btn('➕ '+L('Add','যোগ'),'nmadd','blue')}</div></div>
  <div class="card"><h3>${L('2. Overs','২. কত ওভার')}</h3><div class="g g2">${num('overs',L('Overs','ওভার'),1,50)}${num('size',L('Players per side','প্রতি দলে খেলোয়াড়'),2,15)}</div></div>
  <div class="card"><h3>${L('3. Toss','৩. টস')}</h3><small>${L('Who won the toss?','টস কে জিতল?')}</small>
    <div class="g g2">${pickb('nmw:a',nm.w==='a',name('a'))}${pickb('nmw:b',nm.w==='b',name('b'))}</div>
    <small>${L('What did they choose?','কী নিল?')}</small>
    <div class="g g2">${pickb('nmc:bat',nm.c==='bat','🏏 '+L('Batting','ব্যাটিং'))}${pickb('nmc:bowl',nm.c==='bowl','⚾ '+L('Bowling','বোলিং'))}</div></div>
  ${nmNote?`<div class="info gold" id="nmnote">${nmNote}</div>`:''}
  <button class="goldbtn" data-a="nmgo">${L('Next: choose the players','পরের ধাপ: খেলোয়াড় বাছুন')} ›</button>`;
}
function nmClick(a,x){
  if(a==='nmopen'){nm=nmFresh();nmNote='';tab='newm';render();scrollTo(0,0);return true}
  if(!isAdmin()||!nm)return true;
  const fail=m=>{nmNote=m;render();return true};
  nmNote='';
  if(a==='nmw'||a==='nmc')nm[a.slice(2)]=x;
  else if(a==='nmfx'){const f=fixtures().find(v=>v.id===x);if(f)Object.assign(nm,{a:f.a,b:f.b,overs:f.overs,w:f.toss?f.toss.winner:'',c:f.toss?f.toss.choice:''})}
  else if(a==='nmadd'){
    const name=val('nmteam').trim();if(!name)return fail(L('Write the team name first.','আগে দলের নাম লিখুন।'));
    let t=teams().find(v=>v.name===name);
    if(!t){t={id:'g'+newCode(),name,logo:'',players:[]};tour().teams=[...teams(),t];touchTeams()}
    nm[nm.a?'b':'a']=t.id;
  }
  else if(a==='nmgo'){
    if(!nm.a||!nm.b||nm.a===nm.b)return fail(L('Choose two different teams.','দুটি আলাদা দল বাছুন।'));
    if(!nm.w||!nm.c)return fail(L('Choose who won the toss and what they took.','টস কে জিতল আর কী নিল, বাছুন।'));
    const overs=Math.min(50,Math.max(1,parseInt(nm.overs)||info(tour()).overs)),size=Math.min(15,Math.max(2,parseInt(nm.size)||11));
    const old=waiting().find(f=>(f.a===nm.a&&f.b===nm.b)||(!f.ko&&!f.stage&&f.a===nm.b&&f.b===nm.a));
    /* the toss winner is kept as a side of the fixture, so follow the fixture if its sides are the other way round */
    const flip=old&&old.a!==nm.a,w=flip?(nm.w==='a'?'b':'a'):nm.w;
    const f=Object.assign({id:'f'+newCode(),a:nm.a,b:nm.b,date:new Date().toLocaleDateString('en-CA'),time:'',venue:'',status:'scheduled'},old);
    const A=teamOf(tour(),f.a),B=teamOf(tour(),f.b);
    f.overs=overs;f.toss={winner:w,choice:nm.c,ta:f.a,tb:f.b};
    if(!old)f.group=A&&B&&A.group&&A.group===B.group?A.group:'';
    saveFx(f);openMatch(f.id);
    if(curFx(T.cur)===f.id){M.cfg.size=size;M.cfg.sel=null;sqTeam=0;sqNote='';save();nm=null;render()}
    return true;
  }
  render();return true;
}
/* everything that has no button at the bottom of the screen */
function moreView(){
  const camera=`camera.html?db=${encodeURIComponent(sync.db)}&code=${encodeURIComponent(sync.code)}`,owner=!TENANT&&signedIn();
  return `<h3>☰ ${L('More','আরও')}</h3>
  ${row('🏆',L('Tournaments','টুর্নামেন্ট'),'','tab:tours')}
  ${row('📋',L('Scorecard','স্কোরকার্ড'),'','tab:card')}
  ${row('🥇',L('Results and points','ফলাফল ও পয়েন্ট'),'','tab:results')}
  ${row('⚙️',L('Match setup','ম্যাচ সেটআপ'),L('Names, overs, free hit','নাম, ওভার, ফ্রি হিট'),'tab:setup')}
  ${row('🎥',L('Camera','ক্যামেরা'),'','',camera)}
  ${row('🔗',L('Viewer link','দর্শক লিংক'),'','tab:link')}
  ${row('📊',L('Dashboard and backup','ড্যাশবোর্ড ও ব্যাকআপ'),'','tab:dash')}
  ${owner?row('💼',L('Rental management','ভাড়া ব্যবস্থাপনা'),'','rent:open'):''}
  ${row('🎨',L('Settings','সেটিংস'),L('Language, screen size, theme','ভাষা, লেখার মাপ, থিম'),'tab:settings')}
  ${TENANT?'':row('🔧',L('Advanced: connection','উন্নত: সংযোগ সেটিংস'),L('Change only if you must','দরকার না হলে বদলাবেন না'),'tab:adv')}`;
}
/* one saved match, shown without changing which match is being scored */
function scView(){
  const v=matchesOf(tour()).find(v=>v.fx===(panelId||''));
  return v?withM(v.m,()=>`<h3>${versus(v.m)}</h3>${cardView()}`):hubView();
}
const linkView=()=>publicCard()||`<div class="card"><h3>🔗 ${L('Viewer link','দর্শক লিংক')}</h3><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(pageUrl())}</div></div>`;
/* customers install from their own login page */
const appShareUrl=()=>new URL(TENANT?'./':'admin',location.href).href;
let appNote='';
function appClick(a){
  if(a==='appget'){
    const g=window.gcApp;
    appNote=g&&g.installed()?L('The app is already installed.','অ্যাপ আগেই ইনস্টল করা আছে।'):g&&g.install()?'':L('In Chrome press ⋮ then "Add to Home screen". On iPhone, in Safari press Share then "Add to Home Screen".','Chrome-এ ⋮ চেপে "Add to Home screen" দিন। iPhone-এ Safari-তে Share চেপে "Add to Home Screen" দিন।');
  }else{
    const u=appShareUrl(),done=()=>{appNote=L('Link copied.','লিংক কপি হয়েছে।');render()},no=()=>{appNote=L('Press and hold the link above to copy it.','ওপরের লিংকটা চেপে ধরে কপি করুন।');render()};
    if(navigator.share)navigator.share({title:'Grameen Cricket',url:u}).catch(()=>{});
    else if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,no);else no();
    return true;
  }
  render();return true;
}
function settingsView(){
  return `<div class="card"><h3>⚙️ ${L('Settings','সেটিংস')}</h3>${btn('🌐 '+L('বাংলায় দেখুন','Show in English'),'lang','blue')}
  <div class="zoomrow"><span>${L('Screen size','স্ক্রিনের মাপ')}: ${Math.round(zoom*100)}%</span>${btn('A−','zoom:down')}${btn('A+','zoom:up')}</div></div>
  ${btn('🎨 '+(TENANT?L('Theme settings','থিম সেটিং'):L('Theme Management','থিম ম্যানেজমেন্ট')),'tab:themes','purple')}
  <div class="card"><h3>📲 ${L('App','অ্যাপ')}</h3>${btn('📲 '+L('Install the app','অ্যাপ ইনস্টল করুন'),'appget','blue')}${btn('🔗 '+L('Send the app link','অ্যাপের লিংক পাঠান'),'appsend')}
  <div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appShareUrl())}</div>${appNote?`<div>${esc(appNote)}</div>`:''}</div>
  ${signedIn()?`<div class="card"><div id="cnote" class="gold">${cnote}</div>${btn(TENANT?L('Log out','লগআউট'):L('Admin log out','অ্যাডমিন লগআউট'),'aout','red')}</div>`:ADMIN.apiKey?loginCard():''}
  ${version()}`;
}
/* buttons that belong to these pages */
function homeClick(a,x,y){
  if(a.startsWith('nm'))return nmClick(a,x);
  if(a==='appget'||a==='appsend')return appClick(a);
  if(a==='thub'){openTour(x);del=null;tab='hub';}
  else if(a==='tsc'){panelId=x||'';tab='sc';}
  else if(a==='tlive'){
    openTour(x);if(y)FX[T.cur]=y;else delete FX[T.cur];keepFx();M=load(T.cur);hist=[];sheet=null;arm=false;tab='score';save();push();
  }else return false;
  render();scrollTo(0,0);return true;
}

/* the phone's screen stays on while the scoring page is open */
let screenLock=null,lockAsking=false;
async function keepAwake(){
  if(tab!=='score'){const l=screenLock;screenLock=null;if(l)l.release().catch(()=>{});return}
  if(lockAsking||!navigator.wakeLock||document.visibilityState!=='visible'||screenLock&&!screenLock.released)return;
  lockAsking=true;try{screenLock=await navigator.wakeLock.request('screen')}catch(e){}lockAsking=false;
  if(tab!=='score')keepAwake();
}
/* the phone drops the lock when the app is left, so ask again on return and on taps */
for(const n of ['visibilitychange','click','touchend','pageshow'])addEventListener(n,()=>keepAwake());
