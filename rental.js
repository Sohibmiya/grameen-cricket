/* Renting panels. The owner creates customers here; a customer's panel is this same app at ?c=<id>.
   Uses helpers from index.html (L, esc, btn, token, render …) and tenant.js. */
let rent=null,rentPage='list',rentNote='',rentBusy=false,rentFind='',rentDone=null,rentDraft=null;
const DAY=86400000;
const RENT_PAY={paid:['Paid','পরিশোধ'],unpaid:['Unpaid','বাকি (দেয়নি)'],partial:['Partial','আংশিক'],due:['Due','বকেয়া']};
const RENT_STATE={active:['Active','সক্রিয়','running'],soon:['Not started','শুরু হয়নি','upcoming'],expired:['Expired','মেয়াদ শেষ','completed'],blocked:['Blocked','ব্লক','completed']};
const rentState=c=>c.blocked||c.deleted?'blocked':Date.now()<c.start?'soon':Date.now()>=c.expiry?'expired':'active';
const dayText=ms=>new Date(ms).toLocaleDateString(lang==='en'?'en-GB':'bn-BD',{day:'numeric',month:'short',year:'numeric'});
/* a rental covers whole days: start 00:00 up to the midnight after its last day */
function rentSpan(start,days){
  const [y,m,d]=String(start).split('-').map(Number);
  if(!y||!m||!d||!Number.isInteger(+days)||+days<1||+days>36500)return null;
  return {start:new Date(y,m-1,d).getTime(),expiry:new Date(y,m-1,d+ +days).getTime()};
}
const lastDay=c=>dayText(c.expiry-1);
const leftDays=c=>Math.max(0,Math.ceil((c.expiry-Date.now())/DAY));
const appUrl=f=>new URL(f,location.href.split(/[?#]/)[0]).href;
const todayText=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const newDraft=()=>({name:'',mobile:'',user:'',pass:'',panel:'Grameen Cricket',logo:'',amount:'',days:'30',start:todayText(),pay:'unpaid',status:'active'});
const rulesMsg=()=>L('Permission refused. Publish the new Firebase rules first.','অনুমতি নেই। আগে Firebase-এ নতুন Rules বসিয়ে Publish করুন।');

async function rentLoad(){
  try{
    const t=await token();if(!t)throw 0;
    const r=await fetch(DB_ROOT+'/rent.json?auth='+t,{cache:'no-store'});if(!r.ok)throw r.status;
    rent=await r.json()||{};rentNote='';
  }catch(e){rentNote=e===401||e===403?rulesMsg():L('No connection. Try again.','সংযোগ নেই। আবার চেষ্টা করুন।')}
  if(tab==='rent')render();
}
function rentOpen(page){rentPage=page||'list';rentDone=null;tab='rent';render();scrollTo(0,0);rentLoad()}
const rentList=()=>Object.entries(rent&&rent.tenants||{}).map(([id,c])=>Object.assign({id},c)).filter(c=>!c.deleted).sort((a,b)=>b.at-a.at);
const used=c=>Math.min(100,Math.max(0,(Date.now()-c.start)*100/(c.expiry-c.start)));
const meter=c=>`<div class="meter${leftDays(c)<=3?' low':''}"><i style="width:${used(c)}%"></i></div>`;
const initialOf=n=>esc([...String(n||'?').trim()][0]||'?');
const rentRows=list=>{const q=rentFind.trim().toLowerCase(),l=list.filter(c=>!q||[c.name,c.mobile,c.user,c.panel,c.cid].join(' ').toLowerCase().includes(q));
  return l.map(c=>{const k=rentState(c),s=RENT_STATE[k];return `<div class="card cust"><div class="top"><span class="avatar">${initialOf(c.name)}</span><div><b>${esc(c.name)}</b><small>${esc(c.cid)} • ${esc(c.mobile)}</small></div><span class="chip ${s[2]}">${L(s[0],s[1])}</span></div>
    ${meter(c)}<div class="r"><small>${L('Last day','শেষ দিন')}: ${lastDay(c)}</small><small class="gold">${k==='active'?L(leftDays(c)+' days left','আর '+leftDays(c)+' দিন'):'৳ '+(+c.amount||0)}</small></div>${btn(L('Details','বিস্তারিত')+' ➜','rent:see:'+c.id,'blue')}</div>`}).join('')||`<div class="card" style="text-align:center"><div style="font-size:2rem">👥</div><small>${L('No customers found.','কোনো গ্রাহক নেই।')}</small></div>`};
/* what each home screen shows under its title */
function homeExtra(){
  if(!TENANT)return signedIn()?btn('💼 '+L('Rental management','ভাড়া ব্যবস্থাপনা'),'rent:open','yel'):'';
  const c=panelInfo;if(!c||!c.expiry)return '';
  return `<div class="rentstrip"><div class="r"><small>${L('Rental','ভাড়ার মেয়াদ')}: ${L('until','শেষ দিন')} ${lastDay(c)}</small><b class="gold">${L(leftDays(c)+' days left','আর '+leftDays(c)+' দিন')}</b></div>${meter(c)}</div>`;
}
const line=(k,v)=>`<div class="r"><small>${k}</small><b style="text-align:right;overflow-wrap:anywhere">${v}</b></div>`;
function copyBox(label,url){return `<small>${label}</small><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(url)}</div>${btn('📋 '+L('Copy','কপি'),'rent:copy:'+encodeURIComponent(url).replace(/:/g,'%3A'),'blue')}`}
/* one message with everything a customer needs to get in */
const loginText=(user,pass)=>L('Login link','লগইন লিংক')+': '+appUrl('panel.html')+'\n'+L('Username','ইউজারনেম')+': '+user+(pass?'\n'+L('Password','পাসওয়ার্ড')+': '+pass:'');
const coded=t=>encodeURIComponent(t);
const sendBox=(text,label)=>`<div class="g g2">${btn('📋 '+label,'rent:copy:'+coded(text),'blue')}${btn('📤 '+L('Send','পাঠান'),'rent:share:'+coded(text),'main')}</div>`;
const loginBox=()=>`<div class="card control"><h3>🔗 ${L('Customer login link','গ্রাহকের লগইন লিংক')}</h3><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appUrl('panel.html'))}</div><small>${L('The same link for every customer. Each logs in with their own username and password.','সব গ্রাহকের জন্য একই লিংক। প্রত্যেকে নিজের ইউজারনেম ও পাসওয়ার্ডে ঢুকবে।')}</small>${sendBox(appUrl('panel.html'),L('Copy link','লিংক কপি'))}</div>`;
function toast(text){
  document.getElementById('toast')?.remove();
  const n=document.createElement('div');n.id='toast';n.textContent=text;n.style.cssText='position:fixed;left:16px;right:16px;bottom:24px;z-index:98;background:#17a84a;color:#fff;font-weight:700;text-align:center;padding:12px;border-radius:12px';
  document.body.appendChild(n);setTimeout(()=>n.remove(),2000);
}
function rentView(){
  if(TENANT||!signedIn())return `<div class="card"><small>${L('Only the owner can use this.','শুধু মালিক এটি ব্যবহার করতে পারবেন।')}</small></div>`;
  const head=`<div class="rbanner"><i>💼</i><div><b>${L('Rental management','ভাড়া ব্যবস্থাপনা')}</b><span>${L('Customers, rentals and logins in one place','গ্রাহক, ভাড়া ও লগইন এক জায়গায়')}</span></div></div>${rentNote?`<div class="card gold">${rentNote}</div>`:''}`;
  if(rentDone){const d=rentDone;return head+`<div class="card control"><h3>✅ ${L('Customer created','গ্রাহক তৈরি হয়েছে')}</h3>${line('ID',d.cid)}${line(L('Username','ইউজারনেম'),esc(d.user))}${line(L('Password','পাসওয়ার্ড'),esc(d.pass))}
    <small>${L('The password is shown only now. Send it to the customer.','পাসওয়ার্ড শুধু এখনই দেখা যাচ্ছে। গ্রাহককে পাঠিয়ে দিন।')}</small><small>${L('Customer login link','গ্রাহকের লগইন লিংক')}</small><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appUrl('panel.html'))}</div>${sendBox(loginText(d.user,d.pass),L('Copy all','সব কপি'))}${btn(L('Done','ঠিক আছে'),'rent:list','main')}</div>`}
  if(rentPage==='new'){
    const d=rentDraft||(rentDraft=newDraft()),span=rentSpan(d.start,d.days);
    const f=(k,en,bn,type='text',more='')=>`<label>${L(en,bn)}<input id="r_${k}" data-r="${k}" type="${type}" value="${esc(d[k])}" ${more}></label>`;
    const sel=(k,en,bn,o)=>`<label>${L(en,bn)}<select id="r_${k}" data-r="${k}">${o.map(([v,a,b])=>`<option value="${v}" ${d[k]===v?'selected':''}>${L(a,b)}</option>`).join('')}</select></label>`;
    const step=(n,en,bn)=>`<div class="step"><i>${n}</i>${L(en,bn)}</div>`;
    return head+`<div class="card control"><h3>➕ ${L('New customer','নতুন গ্রাহক')}</h3>
    ${step(1,'Customer','গ্রাহক')}${f('name','Customer name','গ্রাহকের নাম','text','maxlength="60"')}${f('mobile','Mobile number','মোবাইল নম্বর','tel','maxlength="20"')}
    ${step(2,'Login and panel','লগইন ও প্যানেল')}${f('user','Username (small English letters, numbers)','ইউজারনেম (ছোট ইংরেজি অক্ষর, সংখ্যা)','text','maxlength="20" autocapitalize="none" autocomplete="off"')}${f('pass','Password (6 or more)','পাসওয়ার্ড (কমপক্ষে ৬টি)','text','maxlength="40" autocapitalize="none" autocomplete="off"')}
    ${f('panel','Panel name','প্যানেলের নাম','text','maxlength="40"')}
    ${d.logo?`<img class="pic big" alt="" src="${d.logo}">`:''}${btn('📷 '+L('Customer logo','গ্রাহকের লোগো'),'rent:logo','blue')}
    ${step(3,'Rental','ভাড়া')}${f('amount','Rental amount (Tk)','ভাড়ার টাকা','number','min="0" inputmode="numeric"')}${f('days','Duration (days, any number)','কত দিন (যেকোনো সংখ্যা)','number','min="1" inputmode="numeric"')}${f('start','Start date','শুরুর তারিখ','date')}
    <div class="r"><small>${L('Last day (automatic)','শেষ দিন (নিজে হিসাব হয়)')}</small><b class="gold" id="r_end">${span?dayText(span.expiry-1):'—'}</b></div>
    ${sel('pay','Payment status','পেমেন্ট অবস্থা',Object.entries(RENT_PAY).map(([k,v])=>[k,...v]))}${sel('status','Account status','অ্যাকাউন্ট অবস্থা',[['active','Active','চালু'],['blocked','Blocked','ব্লক']])}
    <div class="g g2">${btn(rentBusy?L('Creating…','তৈরি হচ্ছে…'):L('Create customer','গ্রাহক তৈরি করুন'),'rent:create','main')}${btn(L('Cancel','বাতিল'),'rent:list')}</div></div>`;
  }
  const c=rentList().find(v=>v.id===rentPage);
  if(c){const s=RENT_STATE[rentState(c)];return head+`<div class="card control">${c.logo?pic(c.logo,'','big').replace('data-img',`data-tid="${c.id}" data-logo`):''}<h3>${esc(c.name)}</h3>
    <span class="chip ${s[2]}">${L(s[0],s[1])}</span>${meter(c)}
    <div class="step">${L('Customer','গ্রাহক')}</div><div class="kv">${line(L('Customer ID','গ্রাহক আইডি'),esc(c.cid))}${line(L('Mobile','মোবাইল'),esc(c.mobile))}${line(L('Username','ইউজারনেম'),esc(c.user))}${line(L('Panel name','প্যানেলের নাম'),esc(c.panel))}</div>
    <div class="step">${L('Rental','ভাড়া')}</div><div class="kv">${line(L('Amount','ভাড়া'),'৳ '+(+c.amount||0))}${line(L('Payment','পেমেন্ট'),L(...(RENT_PAY[c.pay]||RENT_PAY.unpaid)))}${line(L('Duration','মেয়াদ'),+c.days+' '+L('days','দিন'))}${line(L('Start','শুরু'),dayText(c.start))}${line(L('Last day','শেষ দিন'),lastDay(c))}${line(L('Days left','বাকি দিন'),leftDays(c))}</div>
    <div class="step">${L('Links','লিংক')}</div>
    <small>${L('Login link and username','লগইন লিংক ও ইউজারনেম')}</small><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appUrl('panel.html'))}</div>${sendBox(loginText(c.user),L('Copy','কপি'))}${copyBox(L('This customer\'s viewer link','এই গ্রাহকের দর্শক লিংক'),appUrl('public.html')+'?c='+c.id)}${btn('← '+L('All customers','সব গ্রাহক'),'rent:list')}</div>`}
  const list=rentList(),n=k=>list.filter(v=>rentState(v)===k).length;
  const stat=(v,en,bn,cls='')=>`<div class="stat ${cls}"><b>${v}</b><span>${L(en,bn)}</span></div>`;
  return head+`<div class="stats">${stat(list.length,'Total','মোট গ্রাহক')}${stat(n('active'),'Active','সক্রিয়','g1')}${stat(n('expired'),'Expired','মেয়াদ শেষ','r1')}${stat(n('blocked'),'Blocked','ব্লক','r1')}${stat(list.filter(v=>rentState(v)==='active'&&leftDays(v)<=7).length,'Ending in 7 days','৭ দিনে শেষ')}${stat('৳'+list.reduce((a,c)=>a+(c.pay==='paid'?+c.amount||0:0),0),'Paid rent','পরিশোধিত ভাড়া','g1')}</div>
  ${loginBox()}${btn('➕ '+L('New customer','নতুন গ্রাহক'),'rent:new','main')}<input id="r_find" value="${esc(rentFind)}" placeholder="🔍 ${L('Search name, mobile, ID','নাম, মোবাইল বা আইডি খুঁজুন')}">
  <div id="r_list" style="display:grid;gap:10px">${rent?rentRows(list):`<div class="card"><small>${L('Loading…','আনা হচ্ছে…')}</small></div>`}</div>${btn('← '+L('Dashboard','ড্যাশবোর্ড'),'tab:dash')}`;
}
/* the logo lives in the customer's own space, so it is fetched from there */
function rentLogos(){document.querySelectorAll('img[data-logo]:not([src])').forEach(async e=>{try{const v=await(await fetch(DB_ROOT+'/t/'+e.dataset.tid+'/live/'+e.dataset.logo+'.json')).json();if(typeof v==='string'&&v.startsWith('data:image/'))e.src=v}catch(x){}})}
async function rentLogo(f){
  try{
    const url=URL.createObjectURL(f),img=new Image();img.src=url;await img.decode();URL.revokeObjectURL(url);
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);
    const k=Math.min(128/img.width,128/img.height),w=img.width*k,h=img.height*k;g.drawImage(img,(128-w)/2,(128-h)/2,w,h);
    rentDraft.logo=c.toDataURL('image/jpeg',.75);
  }catch(e){rentNote=L('That picture could not be opened.','ছবিটা খোলা যায়নি।')}
  render();
}
async function authCall(method,email,password){
  const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+method+'?key='+ADMIN.apiKey,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
  const j=await r.json();if(!r.ok)throw new Error(j.error&&j.error.message||'');return j.localId;
}
async function rentCreate(){
  if(rentBusy||!signedIn()||TENANT)return;
  const d=rentDraft,span=rentSpan(d.start,d.days),user=d.user.trim().toLowerCase();
  const bad=!d.name.trim()?L('Write the customer name.','গ্রাহকের নাম লিখুন।'):!/^[0-9+\- ]{6,20}$/.test(d.mobile.trim())?L('Write the mobile number in English digits.','মোবাইল নম্বর ইংরেজি সংখ্যায় লিখুন।')
    :!/^[a-z0-9_]{3,20}$/.test(user)?L('Username: 3 to 20 English letters, numbers or _.','ইউজারনেম: ৩ থেকে ২০টি ইংরেজি অক্ষর, সংখ্যা বা _')
    :d.pass.length<6?L('Password needs 6 or more.','পাসওয়ার্ড কমপক্ষে ৬টি দিন।'):!d.panel.trim()?L('Write the panel name.','প্যানেলের নাম লিখুন।')
    :!(+d.amount>=0)||d.amount===''?L('Write the rental amount.','ভাড়ার টাকা লিখুন।'):!span?L('Write the number of days and the start date.','দিনের সংখ্যা ও শুরুর তারিখ দিন।'):'';
  const stop=m=>{rentBusy=false;rentNote=m;render();scrollTo(0,0)};
  if(bad)return stop(bad);
  rentBusy=true;rentNote='';render();
  try{
    const t=await token();if(!t)throw 0;
    const r=await fetch(DB_ROOT+'/rent.json?auth='+t,{cache:'no-store'});if(!r.ok)throw r.status;
    rent=await r.json()||{};
    if(rent.logins&&rent.logins[user])return stop(L('That username is taken.','এই ইউজারনেম আগে থেকেই আছে।'));
    const email=user+'.1@rent.grameencricket.app';let uid;
    try{uid=await authCall('signUp',email,d.pass)}
    catch(e){
      if(!/EMAIL_EXISTS/.test(e.message))throw e;
      /* an earlier try stopped half way: the same password finishes it */
      try{uid=await authCall('signInWithPassword',email,d.pass)}catch(x){return stop(L('That username was used before. Choose another.','এই ইউজারনেম আগে ব্যবহার হয়েছে। অন্য একটি দিন।'))}
      if(rent.users&&rent.users[uid])return stop(L('That username is taken.','এই ইউজারনেম আগে থেকেই আছে।'));
    }
    const tid='c'+newCode().slice(1),seq=(rent.seq||0)+1,cid='GC-'+String(seq).padStart(4,'0'),panel=d.panel.trim();
    let logo='';
    const put=async(path,v)=>{const w=await fetch(DB_ROOT+'/'+path+'.json?auth='+t,{method:'PUT',body:JSON.stringify(v)});if(!w.ok)throw w.status};
    if(d.logo){logo='i'+newCode()+newCode();await put('t/'+tid+'/live/'+logo,d.logo)}
    await put('t/'+tid+'/live/panelbrand0',{name:panel,logo});
    const rec={cid,name:d.name.trim(),mobile:d.mobile.trim(),user,panel,logo,amount:+d.amount,days:+d.days,start:span.start,expiry:span.expiry,pay:d.pay,blocked:d.status==='blocked',at:Date.now()};
    const w=await fetch(DB_ROOT+'/rent.json?auth='+t,{method:'PATCH',body:JSON.stringify({['tenants/'+tid]:rec,['users/'+uid]:tid,['logins/'+user]:1,seq})});if(!w.ok)throw w.status;
    rentDone={cid,user,pass:d.pass};rentDraft=null;rentPage='list';rentBusy=false;render();scrollTo(0,0);rentLoad();
  }catch(e){
    const m=e&&e.message||'';
    stop(e===401||e===403?rulesMsg():/OPERATION_NOT_ALLOWED|ADMIN_ONLY/.test(m)?L('Firebase does not allow new accounts. Turn on Email/Password sign-up in Firebase Authentication.','Firebase নতুন অ্যাকাউন্ট খুলতে দিচ্ছে না। Firebase Authentication-এ Email/Password sign-up চালু করুন।')
      :L('Not created. Check the internet and try again.','তৈরি হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'));
  }
}
function rentClick(x,y){
  if(TENANT||!signedIn())return;
  if(x==='open')rentOpen('list');
  else if(x==='new'){rentDraft=rentDraft||newDraft();rentNote='';rentPage='new';render();scrollTo(0,0)}
  else if(x==='list'){rentPage='list';rentDone=null;rentNote='';render();scrollTo(0,0)}
  else if(x==='see'){rentPage=y;render();scrollTo(0,0)}
  else if(x==='logo'){photoFor=['rent'];chooser.click()}
  else if(x==='create')rentCreate();
  else if(x==='copy'||x==='share'){
    const u=decodeURIComponent(y);
    if(x==='share'&&navigator.share){navigator.share({text:u}).catch(()=>{});return}
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast(L('✓ Copied','✓ কপি হয়েছে')),()=>prompt('',u));else prompt('',u)
  }
}
addEventListener('input',e=>{
  const k=e.target.dataset&&e.target.dataset.r;
  if(k&&rentDraft){rentDraft[k]=e.target.value;const s=rentSpan(rentDraft.start,rentDraft.days),n=document.getElementById('r_end');if(n)n.textContent=s?dayText(s.expiry-1):'—'}
  else if(e.target.id==='r_find'){rentFind=e.target.value;const n=document.getElementById('r_list');if(n)n.innerHTML=rentRows(rentList())}
});

/* ---- inside a rented panel ---- */
let panelInfo=null;
try{panelInfo=TENANT?JSON.parse(localStorage.getItem('gramRent')):null}catch(e){}
const panelBrand=()=>TENANT?esc(panelInfo&&panelInfo.panel||'…'):'';
function panelPaint(){
  if(!TENANT)return;
  const b=document.querySelector('header .brand');if(b&&panelInfo){b.textContent=panelInfo.panel;b.style.overflowWrap='anywhere';document.title=panelInfo.panel}
  const s=panelInfo?rentState(panelInfo):'',lost=panelInfo&&panelInfo.lost;
  let g=document.getElementById('gate');
  if(!lost&&(!s||s==='active')){g?.remove();return}
  if(!g){g=document.createElement('div');g.id='gate';g.style.cssText='position:fixed;inset:0;z-index:99;background:#04102a;display:grid;place-content:center;gap:14px;padding:24px;text-align:center';document.body.appendChild(g)}
  g.innerHTML=`<div style="font-size:3rem">🔒</div><h2>${s==='expired'?L('Your rental has ended','আপনার ভাড়ার মেয়াদ শেষ'):s==='soon'?L('Your rental has not started yet','আপনার মেয়াদ এখনো শুরু হয়নি'):L('This account is closed','এই অ্যাকাউন্ট বন্ধ আছে')}</h2>
  <p>${s==='expired'?L('Ask the owner to renew it. Your data is kept.','নবায়নের জন্য মালিকের সাথে যোগাযোগ করুন। আপনার সব তথ্য রাখা আছে।'):L('Contact the owner.','মালিকের সাথে যোগাযোগ করুন।')}</p>${btn(L('Try again','আবার দেখুন'),'rent:recheck','main')}${btn(L('Log out','লগআউট'),'aout')}`;
}
async function panelCheck(){
  try{
    const t=await token();
    if(t){const r=await fetch(DB_ROOT+'/rent/tenants/'+TENANT+'.json?auth='+t,{cache:'no-store'});
      if(r.ok){const v=await r.json();panelInfo=v||{lost:true,panel:''};localStorage.setItem('gramRent',JSON.stringify(panelInfo))}
      else if(r.status===401||r.status===403)panelInfo=Object.assign({},panelInfo,{lost:true})}
  }catch(e){}
  panelPaint();
}
function panelStart(){
  if(!TENANT)return;
  if(!signedIn()){location.replace('panel.html');return}
  panelPaint();panelCheck();setInterval(panelCheck,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)panelCheck()});
}
