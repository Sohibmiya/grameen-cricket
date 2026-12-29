/* Everything the scorer (or the camera controller) can put on the TV picture: the screens,
   the adverts, the panel's buttons, and the orders coming from the camera controller. */
const TV_ITEMS=[
  ['toss','🪙','Toss','টস'],['target','🎯','Target','টার্গেট'],
  ['card0','📋','1st scorecard','১ম স্কোরকার্ড'],['card1','📋','2nd scorecard','২য় স্কোরকার্ড'],
  ['squads','👥','Team lists','খেলোয়াড় তালিকা'],['result','🏆','Result','ফলাফল'],
  ['pom','⭐','Player of match','ম্যান অব দ্য ম্যাচ'],['points','📊','Points table','পয়েন্ট টেবিল'],
  ['top','🔥','Top batters, bowlers','সেরা ব্যাটার ও বোলার'],['partner','🤝','Partnership','পার্টনারশিপ'],
  ['next','📅','Next match','পরের ম্যাচ'],['break:drinks','🥤','Drinks break','ড্রিংকস বিরতি'],
  ['break:rain','🌧️','Rain stop','বৃষ্টি বিরতি'],['break:innings','⏸','Innings break','ইনিংস বিরতি']
];
/* what is on the TV now; a finished match shows its winner by itself until it is closed */
const curTv=()=>M.showToss&&curToss()?'toss':M.tv||(!M.tvOff&&result()?'result':null);
function setTv(k){M.showToss=k==='toss';M.tv=k&&k!=='toss'?k:null;M.tvOff=!k;M.tvAt=Date.now()}
function showTv(k){setTv(curTv()===k&&!k.startsWith('vid:')?'':k);save();render()}
function setBanner(id){M.banner=id||null;save();render()}
const adList=()=>T.ads||[];
const adById=id=>adList().find(a=>a.id===id);

/* ---- the screens ---- */
const teamLogoId=id=>{const v=teamOf(tour(),id);return v&&v.logo||''};
function winnerNow(){
  if(!result())return null;
  const [a,b]=M.inns;return a.runs===b.runs?-1:b.runs>a.runs?b.bat:a.bat;
}
const scoreBrief=()=>M.inns.map(I=>plain(tname(I.bat))+' '+I.runs+'/'+I.wk+' ('+ov(I.legal)+')').join('  •  ');
function partnership(){
  const I=M.inns.length?inn():null;
  if(!I||done(I)||I.s===null||I.n===null)return null;
  const last=I.fow[I.fow.length-1];let from=0;
  if(last&&last.at){const [o,b]=String(last.at).split('.');from=(+o)*6+(+b||0)}
  return {runs:I.runs-(last?last.r:0),balls:I.legal-from,men:[I.s,I.n].map(i=>{const x=I.bats[i]||{r:0,b:0};return plain(pname(I.bat,i))+' '+x.r+' ('+x.b+')'})};
}
function nextFixture(){
  const t=tour(),now=curFx(T.cur).split('~')[0];
  return sorted(t).find(x=>x.id!==now&&x.a&&x.b&&fxState(t,x)[0]==='scheduled')||null;
}
const nice=d=>{const v=new Date(d+'T00:00');return isNaN(v)?d:v.toLocaleDateString(lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'long'})};
function pointTables(){
  const t=tour(),list=fixtures(t);
  const keys=tableKeys(t,list).slice(0,4);
  return keys.map(k=>({title:keys.length>1||k?plain(tableTitle(k)):'',
    cols:[L('Team','দল'),L('P','খেলা'),L('W','জয়'),L('L','হার'),L('Pts','পয়েন্ট'),'NRR'],
    rows:table(t,k,list).rows.slice(0,8).map(r=>[plain(teamName(t,r.id)),r.p,r.w,r.l,r.pts,(r.nrr>0?'+':'')+r.nrr.toFixed(2)])
  })).filter(v=>v.rows.length);
}
function topTables(){
  const s=stats(tour()),make=(title,head,list)=>({title,cols:[L('Player','খেলোয়াড়'),L('Team','দল'),head],rows:list.map(p=>[p.name,p.team,p.value])});
  return [make(L('Most runs','সর্বোচ্চ রান'),L('Runs','রান'),s.runs),make(L('Most wickets','সর্বোচ্চ উইকেট'),L('Wkts','উইকেট'),s.wickets)].filter(v=>v.rows.length);
}
function playerOfMatch(){
  const x=activeFx(),p=x&&x.pom;if(!p||!p.name)return null;
  const team=teamOf(tour(),p.team),player=team&&team.players.find(v=>v.name===p.name),side=(M.cfg.ids||[]).indexOf(p.team);
  const line=[];
  if(side>=0)for(const I of M.inns){
    if(I.bat===side){const i=I.order.find(i=>plain(pname(side,i))===p.name),b=I.bats[i];if(b)line.push(L('Batting ','ব্যাটিং ')+b.r+' ('+b.b+')')}
    else{const i=I.bo.find(i=>plain(pname(side,i))===p.name),b=I.bowl[i];if(b)line.push(L('Bowling ','বোলিং ')+b.w+'/'+b.r+' ('+ov(b.b)+')')}
  }
  return {name:p.name,team:plain(teamName(tour(),p.team)),photo:player&&player.photo||'',logo:team&&team.logo||'',line:line.join('  •  ')};
}
/* undefined: one of the older screens, drawn by the scoring page itself; null: nothing to show */
function tvExtra(k){
  if(!k)return null;
  if(k==='squads')return {k,type:'lists',head:L('Playing teams','খেলোয়াড় তালিকা'),cols:[0,1].map(t=>({title:plain(tname(t)),logo:logoOf(t),rows:picked(t).map(i=>plain(pname(t,i)))}))};
  if(k==='result'){
    const w=winnerNow();if(w===null)return null;
    return {k,type:'win',head:w<0?L('Match tied','ম্যাচ টাই'):L('Winner','বিজয়ী'),name:w<0?plain(tname(0)+' '+L('and','ও')+' '+tname(1)):plain(tname(w)),logo:w<0?'':logoOf(w),line:plain(result()),sub:scoreBrief(),party:w>=0};
  }
  if(k==='pom'){const p=playerOfMatch();return p&&{k,type:'hero',head:'⭐ '+L('Player of the match','ম্যান অব দ্য ম্যাচ'),photo:p.photo||p.logo,big:'',name:p.name,line:p.line,sub:p.team}}
  if(k==='points'){const tables=pointTables();return tables.length?{k,type:'table',head:'📊 '+L('Points table','পয়েন্ট টেবিল'),tables}:null}
  if(k==='top'){const tables=topTables();return tables.length?{k,type:'table',head:'🔥 '+L('Tournament best','টুর্নামেন্টের সেরা'),tables}:null}
  if(k==='partner'){const p=partnership();return p&&{k,type:'hero',head:'🤝 '+L('Partnership','পার্টনারশিপ'),big:String(p.runs),name:'',line:L(p.balls+' balls',p.balls+' বলে'),sub:p.men.join('   •   ')}}
  if(k==='next'){
    const x=nextFixture();if(!x)return null;const t=tour();
    return {k,type:'versus',head:'📅 '+L('Next match','পরের ম্যাচ'),vs:L('vs','বনাম'),teams:[x.a,x.b].map(id=>({n:plain(teamName(t,id)),logo:teamLogoId(id)})),line:[x.date&&nice(x.date),x.time].filter(Boolean).join('  •  ')||L('Coming soon','শীঘ্রই'),sub:x.venue||''};
  }
  if(k.startsWith('break:')){
    const [icon,en,bn]={'break:drinks':['🥤','Drinks break','ড্রিংকস বিরতি'],'break:rain':['🌧️','Play stopped for rain','বৃষ্টির কারণে খেলা বন্ধ'],'break:innings':['⏸','Innings break','ইনিংস বিরতি']}[k]||['⏸','Break','বিরতি'];
    return {k,type:'hero',head:'',big:icon,name:L(en,bn),line:L('We will be back soon','একটু পরেই ফিরছি'),sub:scoreBrief()};
  }
  if(k.startsWith('ad:')){const a=adById(k.slice(3));return a?{k,type:'ad',name:a.name,text:a.text,img:a.img}:null}
  if(k.startsWith('vid:'))return {k,type:'video',id:k.slice(4),at:M.tvAt||0,label:L('Video advert','ভিডিও বিজ্ঞাপন')};
}
const bannerData=()=>{const a=M.banner&&adById(M.banner);return a?{name:a.name,text:a.text,img:a.img}:null};
function tvReady(k){
  if(k==='toss')return !!curToss();
  if(k==='target')return firstOver();
  if(k==='card0'||k==='card1')return !!M.inns[+k[4]];
  if(k==='squads')return [0,1].some(t=>squadLines(t).some(v=>v.trim()));
  if(k==='result')return !!result();
  if(k==='pom')return !!(activeFx()&&activeFx().pom);
  if(k==='points')return teams().length>1&&pointTables().length>0;
  if(k==='top')return topTables().length>0;
  if(k==='partner')return !!partnership();
  if(k==='next')return !!nextFixture();
  if(k==='break:innings')return firstOver();
  return true;
}
/* sent with the score, so the camera controller shows the same buttons */
function tvMenu(){
  return {now:curTv()||'',banner:M.banner||'',items:TV_ITEMS.map(([k,i,en,bn])=>[k,i,en,bn,tvReady(k)?1:0]),ads:adList().map(a=>[a.id,a.name])};
}

/* ---- the panel card ---- */
let adDraft={name:'',text:'',img:''},adNote='',adForm=false,adDel='',vids=[];
function tvCard(){
  const now=curTv();
  const b=([k,icon,en,bn])=>`<button class="${now===k?'on':''}" data-a="tvk:${k.replace(':','~')}" aria-pressed="${now===k}" ${tvReady(k)?'':'disabled'}><i>${icon}</i>${L(en,bn)}</button>`;
  const ads=adList().map(a=>`<div class="adrow">${a.img?pic(a.img,'','') :'<span class="pic">📢</span>'}<b>${esc(a.name)}</b>
    <div><button class="${now==='ad:'+a.id?'sel':'blue'}" data-a="adfull:${a.id}">${L('Full screen','পুরো স্ক্রিন')}</button><button class="${M.banner===a.id?'sel':'blue'}" data-a="adstrip:${a.id}">${M.banner===a.id?L('✖ Remove strip','✖ ছোটটা সরান'):L('Small strip','নিচে ছোট')}</button><button class="red" data-a="addel:${a.id}">${adDel===a.id?L('Tap again','আবার চাপুন'):'🗑'}</button></div></div>`).join('');
  const vrows=vids.map(([id,name])=>`<div class="adrow"><span class="pic">🎬</span><b>${esc(name)}</b><div><button class="${now==='vid:'+id?'sel':'blue'}" data-a="advid:${id}">▶ ${L('Play','চালান')}</button></div></div>`).join('');
  return `<div class="card tvcard" data-fold="tv"><h3>🖥️ ${L('Show on TV','টিভিতে দেখান')}</h3>
  <div class="tvgrid">${TV_ITEMS.map(b).join('')}</div>
  ${now?btn('✖ '+L('Close the big screen','বড় স্ক্রিন বন্ধ করুন'),'tvoff','red'):''}
  <small>${L('A screen goes away by itself at the next ball. The winner shows by itself when the match ends.','পরের বল হলে স্ক্রিন নিজে সরে যাবে। খেলা শেষ হলে বিজয়ী নিজে থেকেই দেখাবে।')}</small>
  <h3>📢 ${L('Adverts','বিজ্ঞাপন')}</h3>${ads}${vrows}
  ${adForm?`<div class="adform"><input id="ad_name" data-ad="name" maxlength="40" placeholder="${L('Name (shop or person)','নাম (দোকান বা ব্যক্তি)')}" value="${esc(adDraft.name)}">
    <input id="ad_text" data-ad="text" maxlength="90" placeholder="${L('A line of text (optional)','এক লাইন লেখা (না দিলেও হবে)')}" value="${esc(adDraft.text)}">
    <label class="filebtn">🖼️ ${adDraft.img?L('Picture chosen. Change','ছবি নেওয়া হয়েছে। বদলান'):L('Choose a picture (optional)','ছবি বাছুন (না দিলেও হবে)')}<input type="file" id="adfile" accept="image/*" hidden></label>
    ${adDraft.img?pic(adDraft.img,'','adpre'):''}
    <div class="g g2">${btn(L('Save advert','সেভ করুন'),'adsave','main')}${btn(L('Cancel','বাতিল'),'adcancel')}</div></div>`:btn('➕ '+L('New advert','নতুন বিজ্ঞাপন'),'adnew','purple')}
  ${adNote?`<div class="gold">${adNote}</div>`:''}
  <small>${L('Video adverts are added on the live phone: Camera page → Video adverts.','ভিডিও বিজ্ঞাপন যোগ করতে হয় লাইভ ফোনে: ক্যামেরা পাতা → ভিডিও বিজ্ঞাপন।')}</small></div>`;
}
function tvClick(a,x){
  if(a==='tvk'){showTv(x.replace('~',':'));return true}
  if(a==='tvoff'){setTv('');save();render();return true}
  if(a==='adfull'){showTv('ad:'+x);return true}
  if(a==='adstrip'){setBanner(M.banner===x?'':x);return true}
  if(a==='advid'){showTv('vid:'+x);return true}
  if(a==='adnew'){adForm=true;adNote='';adDraft={name:'',text:'',img:''};render();return true}
  if(a==='adcancel'){adForm=false;adNote='';render();return true}
  if(a==='adsave'){
    const name=adDraft.name.trim();
    if(!name){adNote=L('Write a name first.','আগে একটা নাম লিখুন।');render();return true}
    T.ads=[...adList(),{id:'a'+Date.now().toString(36),name,text:adDraft.text.trim(),img:adDraft.img}].slice(-20);T.adsAt=Date.now();saveT();
    adForm=false;adNote='';push();render();return true;
  }
  if(a==='addel'){
    if(adDel!==x){adDel=x;render();setTimeout(()=>{adDel=''},4000);return true}
    adDel='';T.ads=adList().filter(v=>v.id!==x);T.adsAt=Date.now();saveT();
    if(M.banner===x)M.banner=null;if(M.tv==='ad:'+x)setTv('');save();render();return true;
  }
  return false;
}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.ad;if(k)adDraft[k]=e.target.value});
document.addEventListener('change',async e=>{
  if(e.target.id!=='adfile'||!e.target.files[0])return;
  try{adDraft.img=await savePicture(e.target.files[0],'ad');adNote=''}catch(x){adNote=L('This picture cannot be used.','এই ছবিটা নেওয়া যাচ্ছে না।')}
  render();
});

/* ---- orders from the camera controller, and the videos the live phone holds ---- */
let tvKey='',tvFeed=null;const tvSeen={};
function tvOrder(k){
  if(typeof k!=='string'||k.length>40||!/^[a-z0-9~:]*$/i.test(k))return;
  if(k.startsWith('banner:'))M.banner=adById(k.slice(7))?k.slice(7):null;
  else if(!k||TV_ITEMS.some(v=>v[0]===k)||/^(ad|vid):/.test(k))setTv(k);
  else return;
  save();
  const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName);
  if(tab==='score'&&!typing)render();
}
async function tvLink(){
  if(!signedIn())return;
  try{
    const t=await token();if(!t)return;
    const r=await fetch(baseUrl()+'/admin/ctlkey.json?auth='+t,{cache:'no-store'});if(!r.ok)return;
    const key=await r.json();
    if(typeof key!=='string'||!/^[a-z0-9]{20,40}$/.test(key)||key===tvKey&&tvFeed&&tvFeed.readyState!==2)return;
    tvFeed?.close();tvKey=key;
    tvFeed=new EventSource(baseUrl()+'/tvctl/'+key+'.json');
    tvFeed.addEventListener('put',ev=>{
      const m=JSON.parse(ev.data);if(m.path!=='/')return;
      const v=m.data,at=v&&v.at||0;
      /* what was already there when this phone connected is old news */
      if(!(key in tvSeen)){tvSeen[key]=at;return}
      if(v&&at!==tvSeen[key]){tvSeen[key]=at;tvOrder(v.k)}
    });
  }catch(e){}
}
async function tvVideos(){
  if(tab!=='score'||document.hidden||!sync.db||!sync.code)return;
  try{
    const j=await (await fetch(baseUrl()+'/live/'+sync.code+'_prg.json',{cache:'no-store'})).json();
    const list=(j&&Array.isArray(j.vids)?j.vids:[]).filter(v=>Array.isArray(v)&&/^v[a-z0-9]+$/.test(v[0])).slice(0,12);
    if(JSON.stringify(list)===JSON.stringify(vids))return;
    vids=list;if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName))render();
  }catch(e){}
}
function tvStart(){tvLink();tvVideos();setInterval(tvLink,10000);setInterval(tvVideos,8000)}
