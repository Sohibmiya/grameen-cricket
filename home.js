/* Home screen, tournament list, one tournament's steps, viewer link, settings and saved scorecards. */
const HOME_PAGES=['tours','hub','link','settings','sc','themes','themeedit','themeup','themeperm'];
const icon=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICONS={
  cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4c0 3 1.5 4.5 3.4 4.8M17 6h3c0 3-1.5 4.5-3.4 4.8M12 14v4M8 21h8M9.5 18h5"/>',
  cam:'<rect x="2.5" y="6.5" width="13" height="11" rx="2.5"/><path d="M15.5 10.5l6-3v9l-6-3z"/>',
  link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4"/>',
  bag:'<rect x="3" y="7.5" width="18" height="13" rx="2.5"/><path d="M9 7.5V5.8A1.8 1.8 0 0 1 10.8 4h2.4A1.8 1.8 0 0 1 15 5.8v1.7M3 13h18M12 11.8v2.6"/>',
  theme:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.4-2.2-.7-1.4.3-2.8 1.8-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><circle cx="7.8" cy="11" r="1.2"/><circle cx="11" cy="7.5" r="1.2"/><circle cx="15.5" cy="8.8" r="1.2"/>',
  gear:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'
};
const tileIn=(k,name)=>`<span class="ring">${icon(ICONS[k])}</span><span>${name}</span>`;
const tile=(k,color,name,action,more='')=>`<button class="tile ${more}" style="--a:${color}" data-a="${action}">${tileIn(k,name)}</button>`;
const version=()=>`<small style="text-align:center">${L('Version 32','সংস্করণ ৩২')}</small>`;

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
  <div class="tiles ${owner?'three':''}"><a class="tile" style="--a:#ff7a2f" href="${camera}">${tileIn('cam',L('Camera','ক্যামেরা'))}</a>${tile('link','#22d6c0',L('Viewer link','দর্শক লিংক'),'tab:link')}${owner?tile('bag','#3fe06b',L('Rental','ভাড়া'),'rent:open'):''}${tile('theme','#ff5fa2',L('Theme','থিম'),'tab:themes')}${tile('gear','#a760ff',L('Settings','সেটিংস'),'tab:settings')}</div>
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
  <div class="tours">${cards}</div>${btn('📊 '+L('Tournament dashboard','টুর্নামেন্ট ড্যাশবোর্ড'),'tab:dash','yel')}`;
}
function hubView(){
  const t=tour(),list=matchesOf(t),live=list.some(v=>unfinished(v.m));
  const step=(mark,ok,name,note,action)=>`<button class="step" data-a="${action}"><i class="${ok?'ok':''}">${ok?'✓':mark}</i><span><b>${name}</b><small>${note}</small></span><em>${L('Open','খুলুন')} ›</em></button>`;
  const saved=list.map(v=>`<div class="r"><span><b>${versus(v.m)}</b><small>${scoreLine(v.m)}</small></span><button class="small" data-a="tsc:${v.fx}">${L('Scorecard','স্কোরকার্ড')}</button></div>`).join('');
  return `<div class="card hubhead"><h3>🏆 ${tourName(t)}</h3><small>${L('Do these from top to bottom','ওপর থেকে নিচে পরপর করুন')}</small></div>
  ${step('১',teams().length>1,L('Teams and players','দল ও খেলোয়াড়'),L('Names, logos, photos','নাম, লোগো, ছবি'),'tteams:'+t.id)}
  ${step('২',fixtures().length>0,L('Fixtures','ফিক্সচার'),L('Who plays whom, and when','কার সাথে কার খেলা, কবে'),'tfix:'+t.id)}
  ${step('৩',live,L('Match setup','ম্যাচ সেটআপ'),L('Overs, toss, players','ওভার, টস, খেলোয়াড়'),'tab:setup')}
  <button class="goldbtn" data-a="topen:${t.id}">🏏 ${live?L('Score now','স্কোর দিন'):L('Start the match','খেলা শুরু করুন')}</button>
  ${step('🏆',false,L('Results and points','ফলাফল ও পয়েন্ট'),L('Points table, knockout, statistics','পয়েন্ট টেবিল, নকআউট, পরিসংখ্যান'),'tres:'+t.id)}
  <div class="card saved"><h3>📋 ${L('Scorecards','স্কোরকার্ড')}</h3>${saved||`<small>${L('No match has been played yet.','এখনো কোনো খেলা হয়নি।')}</small>`}</div>`;
}
/* one saved match, shown without changing which match is being scored */
function scView(){
  const v=matchesOf(tour()).find(v=>v.fx===(panelId||''));
  return v?withM(v.m,()=>`<h3>${versus(v.m)}</h3>${cardView()}`):hubView();
}
const linkView=()=>publicCard()||`<div class="card"><h3>🔗 ${L('Viewer link','দর্শক লিংক')}</h3><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(pageUrl())}</div></div>`;
function settingsView(){
  return `<div class="card"><h3>⚙️ ${L('Settings','সেটিংস')}</h3>${btn('🌐 '+L('বাংলায় দেখুন','Show in English'),'lang','blue')}
  <div class="zoomrow"><span>${L('Screen size','স্ক্রিনের মাপ')}: ${Math.round(zoom*100)}%</span>${btn('A−','zoom:down')}${btn('A+','zoom:up')}</div></div>
  ${btn('🎨 '+(TENANT?L('Theme settings','থিম সেটিং'):L('Theme Management','থিম ম্যানেজমেন্ট')),'tab:themes','purple')}
  ${btn('📊 '+L('Dashboard and backup','ড্যাশবোর্ড ও ব্যাকআপ'),'tab:dash','yel')}
  ${signedIn()?`<div class="card"><div id="cnote" class="gold">${cnote}</div>${btn(TENANT?L('Log out','লগআউট'):L('Admin log out','অ্যাডমিন লগআউট'),'aout','red')}</div>`:ADMIN.apiKey?loginCard():''}
  ${version()}`;
}
/* buttons that belong to these pages */
function homeClick(a,x,y){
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
