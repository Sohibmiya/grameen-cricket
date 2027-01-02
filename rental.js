/* Renting panels. The owner creates customers here; a customer's panel is this same app at ?c=<id>.
   Uses helpers from admin.html (L, esc, btn, token, render …) and tenant.js. */
let rent=null,rentPage='list',rentNote='',rentBusy=false,rentFind='',rentDone=null,rentDraft=null,rentForm=null,rentFilter='all',rentArm='';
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
const newDraft=()=>({name:'',mobile:'',user:'',pass:'',panel:'Grameen Cricket',logo:'',amount:'',days:'30',start:todayText(),paid:'',method:'cash',txn:'',status:'active'});
const METHODS={cash:['Cash','নগদ টাকা'],bkash:['bKash','বিকাশ'],nagad:['Nagad','নগদ (Nagad)'],rocket:['Rocket','রকেট'],bank:['Bank','ব্যাংক'],other:['Other','অন্যান্য']};
const KINDS={create:['Started','শুরু'],renew:['Renewed','নবায়ন'],date:['Last day changed','শেষ দিন বদল'],block:['Blocked','ব্লক'],unblock:['Unblocked','আনব্লক'],edit:['Edited','তথ্য বদল'],login:['Login changed','লগইন বদল'],delete:['Deleted','মুছে ফেলা'],restore:['Restored','ফিরিয়ে আনা']};
/* money: what was charged against what was actually received */
const money=n=>'৳ '+(+n||0);
const payments=id=>Object.entries(rent&&rent.payments&&rent.payments[id]||{}).map(([key,p])=>Object.assign({key},p)).sort((a,b)=>b.at-a.at);
/* customers made before payments were recorded: "paid" meant the whole rent */
const legacyPaid=c=>c.billed===undefined&&c.pay==='paid'?+c.amount||0:0;
const billedOf=c=>+(c.billed!==undefined?c.billed:c.amount)||0;
const paidOf=c=>legacyPaid(c)+payments(c.id).reduce((a,p)=>a+(p.void?0:+p.amount||0),0);
const dueOf=c=>Math.max(0,billedOf(c)-paidOf(c));
const payState=c=>!dueOf(c)?'paid':Date.now()>=c.expiry?'due':paidOf(c)?'partial':'unpaid';
const dayInput=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const midnight=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
const addDays=(ms,n)=>{const d=new Date(ms);d.setDate(d.getDate()+n);return d.getTime()};
/* more days go on top of a running rental; a finished one starts again today */
function renewSpan(c,days){
  if(!Number.isInteger(+days)||+days<1||+days>36500)return null;
  const running=c.expiry>Date.now(),start=running?c.start:midnight();
  return {start,expiry:addDays(running?c.expiry:start,+days)};
}
const daysBetween=(a,b)=>Math.round((b-a)/DAY);
const entryId=()=>Date.now().toString(36)+newCode().slice(1,7);
const rulesMsg=()=>L('Permission refused. Publish the new Firebase rules first.','অনুমতি নেই। আগে Firebase-এ নতুন Rules বসিয়ে Publish করুন।');

async function rentLoad(){
  try{
    const t=await token();if(!t)throw 0;
    const r=await fetch(DB_ROOT+'/rent.json?auth='+t,{cache:'no-store'});if(!r.ok)throw r.status;
    rent=await r.json()||{};rentNote='';
  }catch(e){rentNote=e===401||e===403?rulesMsg():L('No connection. Try again.','সংযোগ নেই। আবার চেষ্টা করুন।')}
  if(tab==='rent')render();
}
/* going to the page we came from steps back, so the Back button never returns to a finished form */
function rentGo(page){
  if(nav&&nav.d>0&&nav.from===page){history.back();return}
  rentPage=page;render();scrollTo(0,0);
}
function rentOpen(page){rentPage=page||'list';rentDone=null;tab='rent';render();scrollTo(0,0);rentLoad()}
const rentAll=()=>Object.entries(rent&&rent.tenants||{}).map(([id,c])=>Object.assign({id},c)).sort((a,b)=>b.at-a.at);
const rentList=()=>rentAll().filter(c=>!c.deleted);
const FILTERS={all:['All','সব'],active:['Active','সক্রিয়'],soon7:['Ending soon','শেষ হচ্ছে'],expired:['Expired','মেয়াদ শেষ'],blocked:['Blocked','ব্লক'],due:['Owes money','বাকি আছে'],deleted:['Deleted','মুছে ফেলা']};
const inFilter=(c,f)=>f==='deleted'?!!c.deleted:c.deleted?false:f==='all'?true:f==='due'?dueOf(c)>0:f==='soon7'?rentState(c)==='active'&&leftDays(c)<=7:rentState(c)===f;
const used=c=>Math.min(100,Math.max(0,(Date.now()-c.start)*100/(c.expiry-c.start)));
const meter=c=>`<div class="meter${leftDays(c)<=3?' low':''}"><i style="width:${used(c)}%"></i></div>`;
const initialOf=n=>esc([...String(n||'?').trim()][0]||'?');
const rentRows=()=>{const q=rentFind.trim().toLowerCase(),l=rentAll().filter(c=>inFilter(c,rentFilter)).filter(c=>!q||[c.name,c.mobile,c.user,c.panel,c.cid].join(' ').toLowerCase().includes(q));
  return l.map(c=>{const k=rentState(c),s=RENT_STATE[k];return `<div class="card cust"><div class="top"><span class="avatar">${initialOf(c.name)}</span><div><b>${esc(c.name)}</b><small>${esc(c.cid)} • ${esc(c.mobile)}</small></div><span class="chip ${s[2]}">${L(s[0],s[1])}</span></div>
    ${meter(c)}<div class="r"><small>${L('Last day','শেষ দিন')}: ${lastDay(c)}</small><small class="gold">${dueOf(c)?L('Due ','বাকি ')+money(dueOf(c)):k==='active'?L(leftDays(c)+' days left','আর '+leftDays(c)+' দিন'):money(c.amount)}</small></div>${btn(L('Details','বিস্তারিত')+' ➜','rent:see:'+c.id,'blue')}</div>`}).join('')||`<div class="card" style="text-align:center"><div style="font-size:2rem">👥</div><small>${L('No customers found.','কোনো গ্রাহক নেই।')}</small></div>`};
/* what each home screen shows under its title */
function homeExtra(){
  if(!TENANT)return signedIn()?btn('💼 '+L('Rental management','ভাড়া ব্যবস্থাপনা'),'rent:open','yel'):'';
  const c=panelInfo;if(!c||!c.expiry)return '';
  return `<div class="rentstrip"><div class="r"><small>${L('Rental','ভাড়ার মেয়াদ')}: ${L('until','শেষ দিন')} ${lastDay(c)}</small><b class="gold">${L(leftDays(c)+' days left','আর '+leftDays(c)+' দিন')}</b></div>${meter(c)}</div>`;
}
const line=(k,v)=>`<div class="r"><small>${k}</small><b style="text-align:right;overflow-wrap:anywhere">${v}</b></div>`;
function copyBox(label,url){return `<small>${label}</small><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(url)}</div>${btn('📋 '+L('Copy','কপি'),'rent:copy:'+encodeURIComponent(url).replace(/:/g,'%3A'),'blue')}`}
/* one message with everything a customer needs to get in */
const loginText=(user,pass)=>L('Login link','লগইন লিংক')+': '+appUrl('./')+'\n'+L('Username','ইউজারনেম')+': '+user+(pass?'\n'+L('Password','পাসওয়ার্ড')+': '+pass:'');
const coded=t=>encodeURIComponent(t);
const sendBox=(text,label)=>`<div class="g g2">${btn('📋 '+label,'rent:copy:'+coded(text),'blue')}${btn('📤 '+L('Send','পাঠান'),'rent:share:'+coded(text),'main')}</div>`;
const loginBox=()=>`<div class="card control"><h3>🔗 ${L('Customer login link','গ্রাহকের লগইন লিংক')}</h3><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appUrl('./'))}</div><small>${L('The same link for every customer. Each logs in with their own username and password.','সব গ্রাহকের জন্য একই লিংক। প্রত্যেকে নিজের ইউজারনেম ও পাসওয়ার্ডে ঢুকবে।')}</small>${sendBox(appUrl('./'),L('Copy link','লিংক কপি'))}</div>`;
function toast(text){
  document.getElementById('toast')?.remove();
  const n=document.createElement('div');n.id='toast';n.textContent=text;n.style.cssText='position:fixed;left:16px;right:16px;bottom:24px;z-index:98;background:#17a84a;color:#fff;font-weight:700;text-align:center;padding:12px;border-radius:12px';
  document.body.appendChild(n);setTimeout(()=>n.remove(),2000);
}
const field=(d,k,en,bn,type='text',more='')=>`<label>${L(en,bn)}<input id="r_${k}" data-r="${k}" type="${type}" value="${esc(d[k])}" ${more}></label>`;
const pick=(d,k,en,bn,o)=>`<label>${L(en,bn)}<select id="r_${k}" data-r="${k}">${o.map(([v,a,b])=>`<option value="${v}" ${d[k]===v?'selected':''}>${L(a,b)}</option>`).join('')}</select></label>`;
const methodPick=d=>pick(d,'method','Paid by','কীভাবে দিল',Object.entries(METHODS).map(([k,v])=>[k,...v]));
const rentHead=()=>`<div class="rbanner"><i>💼</i><div><b>${L('Rental management','ভাড়া ব্যবস্থাপনা')}</b><span>${L('Customers, rentals and logins in one place','গ্রাহক, ভাড়া ও লগইন এক জায়গায়')}</span></div></div>${rentNote?`<div class="card gold">${rentNote}</div>`:''}`;
const saveRow=(go,label,back)=>`<div class="g g2">${btn(rentBusy?L('Saving…','সেভ হচ্ছে…'):label,go,'main')}${btn(L('Cancel','বাতিল'),back)}</div>`;
function payRow(p,who){
  return `<div class="kv"${p.void?' style="opacity:.55"':''}><div class="r"><b>${money(p.amount)}${p.void?' ('+L('removed','বাতিল')+')':''}</b><small>${dayText(p.at)}</small></div>
  ${who?`<div class="r"><small>${esc(who.name)} • ${esc(who.cid)}</small></div>`:''}<small>${L(...(METHODS[p.method]||METHODS.other))}${p.txn?' • TrxID: '+esc(p.txn):''}${p.note?' • '+esc(p.note):''}</small>
  ${!who&&!p.void?btn(rentArm==='void'+p.key?L('Tap again to remove','বাতিল করতে আবার চাপুন'):L('Remove (mistake)','ভুল হয়েছে, বাতিল'),'rent:void:'+p.key,'red small'):''}</div>`;
}
function newView(){
  const d=rentDraft||(rentDraft=newDraft()),span=rentSpan(d.start,d.days);
  const step=(n,en,bn)=>`<div class="step"><i>${n}</i>${L(en,bn)}</div>`;
  return rentHead()+`<div class="card control"><h3>➕ ${L('New customer','নতুন গ্রাহক')}</h3>
  ${step(1,'Customer','গ্রাহক')}${field(d,'name','Customer name','গ্রাহকের নাম','text','maxlength="60"')}${field(d,'mobile','Mobile number','মোবাইল নম্বর','tel','maxlength="20"')}
  ${step(2,'Login and panel','লগইন ও প্যানেল')}${field(d,'user','Username (small English letters, numbers)','ইউজারনেম (ছোট ইংরেজি অক্ষর, সংখ্যা)','text','maxlength="20" autocapitalize="none" autocomplete="off"')}${field(d,'pass','Password (6 or more)','পাসওয়ার্ড (কমপক্ষে ৬টি)','text','maxlength="40" autocapitalize="none" autocomplete="off"')}
  ${field(d,'panel','Panel name','প্যানেলের নাম','text','maxlength="40"')}
  ${d.logo?`<img class="pic big" alt="" src="${d.logo}">`:''}${btn('📷 '+L('Customer logo','গ্রাহকের লোগো'),'rent:logo','blue')}
  ${step(3,'Rental and payment','ভাড়া ও পেমেন্ট')}${field(d,'amount','Rental amount (Tk)','ভাড়ার টাকা','number','min="0" inputmode="numeric"')}${field(d,'days','Duration (days, any number)','কত দিন (যেকোনো সংখ্যা)','number','min="1" inputmode="numeric"')}${field(d,'start','Start date','শুরুর তারিখ','date')}
  <div class="r"><small>${L('Last day (automatic)','শেষ দিন (নিজে হিসাব হয়)')}</small><b class="gold" id="r_end">${span?dayText(span.expiry-1):'—'}</b></div>
  ${field(d,'paid','Money received now (Tk, empty if none)','এখন কত টাকা পেলেন (না পেলে খালি)','number','min="0" inputmode="numeric"')}${methodPick(d)}${field(d,'txn','Transaction ID (if any)','ট্রানজেকশন আইডি (থাকলে)','text','maxlength="40"')}
  ${pick(d,'status','Account status','অ্যাকাউন্ট অবস্থা',[['active','Active','চালু'],['blocked','Blocked','ব্লক']])}
  ${saveRow('rent:create',L('Create customer','গ্রাহক তৈরি করুন'),'rent:list')}</div>`;
}
/* the small forms opened from a customer's page */
const freshForm=(c,sub)=>sub==='renew'?{days:'30',amount:String(c.amount||''),paid:'',method:'cash',txn:''}
  :sub==='pay'?{paid:dueOf(c)?String(dueOf(c)):'',method:'cash',txn:'',note:''}
  :sub==='date'?{last:dayInput(c.expiry-1)}
  :sub==='edit'?{name:c.name,mobile:c.mobile,panel:c.panel,amount:String(c.amount||0),logo:''}
  :{user:c.user,pass:''};
function subView(c,sub){
  if(!rentForm||rentForm.key!==rentPage)rentForm=Object.assign(freshForm(c,sub),{key:rentPage});
  const d=rentForm,back='rent:see:'+c.id,top=t=>`<div class="card control"><h3>${t}</h3><small>${esc(c.name)} • ${esc(c.cid)}</small>`;
  if(sub==='renew'){const span=renewSpan(c,d.days);
    return rentHead()+top('🔁 '+L('Renew / add days','নবায়ন / দিন বাড়ান'))+`
    <small>${c.expiry>Date.now()?L('The days are added after '+lastDay(c)+'.','দিনগুলো '+lastDay(c)+' এর পরে যোগ হবে।'):L('The rental has ended, so it starts again today.','মেয়াদ শেষ, তাই আজ থেকে নতুন করে শুরু হবে।')}</small>
    ${field(d,'days','How many days','কত দিন','number','min="1" inputmode="numeric"')}<div class="r"><small>${L('New last day','নতুন শেষ দিন')}</small><b class="gold" id="r_end">${span?dayText(span.expiry-1):'—'}</b></div>
    ${field(d,'amount','Rent for these days (Tk)','এই দিনগুলোর ভাড়া','number','min="0" inputmode="numeric"')}${field(d,'paid','Money received now (empty if none)','এখন কত টাকা পেলেন (না পেলে খালি)','number','min="0" inputmode="numeric"')}${methodPick(d)}${field(d,'txn','Transaction ID (if any)','ট্রানজেকশন আইডি (থাকলে)','text','maxlength="40"')}
    ${saveRow('rent:dorenew',L('Renew','নবায়ন করুন'),back)}</div>`}
  if(sub==='pay')return rentHead()+top('💰 '+L('Add payment','পেমেন্ট যোগ'))+`<div class="r"><small>${L('Due now','এখন বাকি')}</small><b class="gold">${money(dueOf(c))}</b></div>
    ${field(d,'paid','Money received (Tk)','কত টাকা পেলেন','number','min="1" inputmode="numeric"')}${methodPick(d)}${field(d,'txn','Transaction ID (if any)','ট্রানজেকশন আইডি (থাকলে)','text','maxlength="40"')}${field(d,'note','Note','মন্তব্য','text','maxlength="60"')}
    ${saveRow('rent:dopay',L('Save payment','পেমেন্ট সেভ'),back)}</div>`;
  if(sub==='date')return rentHead()+top('📅 '+L('Set the last day','শেষ দিন ঠিক করুন'))+`${field(d,'last','Last day of the rental','ভাড়ার শেষ দিন','date')}<small>${L('An earlier date than today closes the panel now. The rent amount does not change.','আজকের আগের তারিখ দিলে প্যানেল এখনই বন্ধ হবে। ভাড়ার টাকা বদলায় না।')}</small>
    ${saveRow('rent:dodate',L('Save date','তারিখ সেভ'),back)}</div>`;
  if(sub==='edit')return rentHead()+top('✏️ '+L('Edit customer','তথ্য বদলান'))+`${field(d,'name','Customer name','গ্রাহকের নাম','text','maxlength="60"')}${field(d,'mobile','Mobile number','মোবাইল নম্বর','tel','maxlength="20"')}${field(d,'panel','Panel name','প্যানেলের নাম','text','maxlength="40"')}
    ${field(d,'amount','Rental amount (Tk)','ভাড়ার টাকা','number','min="0" inputmode="numeric"')}${d.logo?`<img class="pic big" alt="" src="${d.logo}">`:''}${btn('📷 '+L('Change logo','লোগো বদলান'),'rent:logo','blue')}
    <small>${L('Changing the amount corrects the total charged for this customer.','টাকা বদলালে এই গ্রাহকের মোট ভাড়ার হিসাবও সেই অনুযায়ী ঠিক হবে।')}</small>${saveRow('rent:doedit',L('Save','সেভ করুন'),back)}</div>`;
  return rentHead()+top('🔑 '+L('New username or password','নতুন ইউজারনেম বা পাসওয়ার্ড'))+`<small>${L('The old login stops working. All data stays.','পুরোনো লগইন বন্ধ হবে। সব তথ্য থাকবে।')}</small>
    ${field(d,'user','Username','ইউজারনেম','text','maxlength="20" autocapitalize="none" autocomplete="off"')}${field(d,'pass','New password (6 or more)','নতুন পাসওয়ার্ড (কমপক্ষে ৬টি)','text','maxlength="40" autocapitalize="none" autocomplete="off"')}
    ${saveRow('rent:dologin',L('Change login','লগইন বদলান'),back)}</div>`;
}
function detailView(c){
  const k=rentState(c),s=c.deleted?['Deleted','মুছে ফেলা','completed']:RENT_STATE[k],go=(sub,t,cls)=>btn(t,'rent:sub:'+c.id+':'+sub,cls);
  const pays=payments(c.id),hist=Object.values(rent.history&&rent.history[c.id]||{}).sort((a,b)=>b.at-a.at);
  const actions=c.deleted?btn('♻️ '+L('Restore customer','গ্রাহক ফিরিয়ে আনুন'),'rent:restore','main')
    :`<div class="g g2">${go('renew','🔁 '+L('Renew','নবায়ন'),'main')}${go('pay','💰 '+L('Payment','পেমেন্ট'),'yel')}${go('date','📅 '+L('Last day','শেষ দিন'),'blue')}${go('edit','✏️ '+L('Edit','এডিট'),'purple')}${go('login','🔑 '+L('Login','লগইন বদল'),'blue')}${btn(c.blocked?'🔓 '+L('Unblock','আনব্লক'):'⛔ '+L('Block','ব্লক'),'rent:block',c.blocked?'main':'orange')}</div>`;
  return rentHead()+`<div class="card control">${c.logo?pic(c.logo,'','big').replace('data-img',`data-tid="${c.id}" data-logo`):''}<h3>${esc(c.name)}</h3>
    <span class="chip ${s[2]}">${L(s[0],s[1])}</span>${meter(c)}${actions}
    <div class="step">${L('Customer','গ্রাহক')}</div><div class="kv">${line(L('Customer ID','গ্রাহক আইডি'),esc(c.cid))}${line(L('Mobile','মোবাইল'),esc(c.mobile))}${line(L('Username','ইউজারনেম'),esc(c.user))}${line(L('Panel name','প্যানেলের নাম'),esc(c.panel))}</div>
    <div class="step">${L('Rental','ভাড়া')}</div><div class="kv">${line(L('Start','শুরু'),dayText(c.start))}${line(L('Last day','শেষ দিন'),lastDay(c))}${line(L('Days left','বাকি দিন'),leftDays(c))}${line(L('Current rent','বর্তমান ভাড়া'),money(c.amount))}</div>
    <div class="step">${L('Money','টাকার হিসাব')}</div><div class="kv">${line(L('Total charged','মোট ভাড়া'),money(billedOf(c)))}${line(L('Received','পেয়েছেন'),money(paidOf(c)))}${line(L('Due','বাকি'),money(dueOf(c)))}${line(L('Payment status','পেমেন্ট অবস্থা'),L(...RENT_PAY[payState(c)]))}</div>
    ${pays.map(p=>payRow(p)).join('')}
    <div class="step">${L('Links','লিংক')}</div>
    <small>${L('Login link and username','লগইন লিংক ও ইউজারনেম')}</small><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appUrl('./'))}</div>${sendBox(loginText(c.user),L('Copy','কপি'))}${copyBox(L('This customer\'s viewer link','এই গ্রাহকের দর্শক লিংক'),appUrl('public.html')+'?c='+c.id)}
    <details><summary>🕘 ${L('History','ইতিহাস')} (${hist.length})</summary><div style="display:grid;gap:6px;margin-top:8px">${hist.map(h=>`<div class="kv"><div class="r"><b>${L(...(KINDS[h.kind]||KINDS.edit))}${h.days?' • '+h.days+' '+L('days','দিন'):''}</b><small>${dayText(h.at)}</small></div>${h.expiry?`<small>${L('Last day','শেষ দিন')}: ${dayText(h.expiry-1)}</small>`:''}</div>`).join('')||`<small>${L('Nothing yet.','এখনো কিছু নেই।')}</small>`}</div></details>
    ${c.deleted?'':btn(rentArm==='delete'?L('Tap again to delete','মুছতে আবার চাপুন'):'🗑 '+L('Delete customer','গ্রাহক মুছুন'),'rent:delete','red')}
    ${btn('← '+L('All customers','সব গ্রাহক'),'rent:list')}</div>`;
}
function paysView(){
  const all=rentAll().flatMap(c=>payments(c.id).map(p=>[p,c])).sort((a,b)=>b[0].at-a[0].at);
  return rentHead()+`<div class="card"><h3>💰 ${L('All payments','সব পেমেন্ট')}</h3>${all.map(([p,c])=>payRow(p,c)).join('')||`<small>${L('No payments recorded yet.','এখনো কোনো পেমেন্ট লেখা হয়নি।')}</small>`}${btn('← '+L('All customers','সব গ্রাহক'),'rent:list')}</div>`;
}
function rentView(){
  if(TENANT||!signedIn())return `<div class="card"><small>${L('Only the owner can use this.','শুধু মালিক এটি ব্যবহার করতে পারবেন।')}</small></div>`;
  if(rentDone){const d=rentDone;return rentHead()+`<div class="card control"><h3>✅ ${d.changed?L('Login changed','লগইন বদলানো হয়েছে'):L('Customer created','গ্রাহক তৈরি হয়েছে')}</h3>${line('ID',d.cid)}${line(L('Username','ইউজারনেম'),esc(d.user))}${line(L('Password','পাসওয়ার্ড'),esc(d.pass))}
    <small>${L('The password is shown only now. Send it to the customer.','পাসওয়ার্ড শুধু এখনই দেখা যাচ্ছে। গ্রাহককে পাঠিয়ে দিন।')}</small><small>${L('Customer login link','গ্রাহকের লগইন লিংক')}</small><div class="gold" style="overflow-wrap:anywhere;user-select:all">${esc(appUrl('./'))}</div>${sendBox(loginText(d.user,d.pass),L('Copy all','সব কপি'))}${btn(L('Done','ঠিক আছে'),'rent:list','main')}</div>`}
  if(rentPage==='new')return newView();
  if(rentPage==='pays'&&rent)return paysView();
  const [id,sub]=rentPage.split('/'),c=rentAll().find(v=>v.id===id);
  if(c)return sub&&!c.deleted?subView(c,sub):detailView(c);
  const list=rentList(),n=k=>list.filter(v=>rentState(v)===k).length;
  const stat=(v,en,bn,cls='')=>`<div class="stat ${cls}"><b>${v}</b><span>${L(en,bn)}</span></div>`;
  /* money already received still counts after a customer is deleted */
  const revenue=rentAll().reduce((a,v)=>a+paidOf(v),0),owed=list.reduce((a,v)=>a+dueOf(v),0);
  return rentHead()+`<div class="stats">${stat(list.length,'Total','মোট গ্রাহক')}${stat(n('active'),'Active','সক্রিয়','g1')}${stat(n('expired'),'Expired','মেয়াদ শেষ','r1')}${stat(n('blocked'),'Blocked','ব্লক','r1')}${stat(list.filter(v=>inFilter(v,'soon7')).length,'Ending in 7 days','৭ দিনে শেষ')}${stat('৳'+revenue,'Received','মোট আয়','g1')}${stat('৳'+owed,'Due','মোট বাকি',owed?'r1':'')}</div>
  ${loginBox()}<div class="g g2">${btn('➕ '+L('New customer','নতুন গ্রাহক'),'rent:new','main')}${btn('💰 '+L('All payments','সব পেমেন্ট'),'rent:pays','yel')}</div><input id="r_find" value="${esc(rentFind)}" placeholder="🔍 ${L('Search name, mobile, ID','নাম, মোবাইল বা আইডি খুঁজুন')}">
  <div class="g g3">${Object.entries(FILTERS).map(([k,v])=>btn(L(...v),'rent:filter:'+k,rentFilter===k?'sel':'')).join('')}</div>
  <div id="r_list" style="display:grid;gap:10px">${rent?rentRows():`<div class="card"><small>${L('Loading…','আনা হচ্ছে…')}</small></div>`}</div>${btn('← '+L('Dashboard','ড্যাশবোর্ড'),'tab:dash')}`;
}
/* the logo lives in the customer's own space, so it is fetched from there */
function rentLogos(){document.querySelectorAll('img[data-logo]:not([src])').forEach(async e=>{try{const v=await(await fetch(DB_ROOT+'/t/'+e.dataset.tid+'/live/'+e.dataset.logo+'.json')).json();if(typeof v==='string'&&v.startsWith('data:image/'))e.src=v}catch(x){}})}
async function rentLogo(f){
  try{
    const url=URL.createObjectURL(f),img=new Image();img.src=url;await img.decode();URL.revokeObjectURL(url);
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);
    const k=Math.min(128/img.width,128/img.height),w=img.width*k,h=img.height*k;g.drawImage(img,(128-w)/2,(128-h)/2,w,h);
    (rentPage.includes('/')?rentForm:rentDraft).logo=c.toDataURL('image/jpeg',.75);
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
    :!(+d.amount>=0)||d.amount===''?L('Write the rental amount.','ভাড়ার টাকা লিখুন।'):d.paid!==''&&!(+d.paid>=0)?L('Check the money received.','পাওয়া টাকার অঙ্ক দেখুন।'):!span?L('Write the number of days and the start date.','দিনের সংখ্যা ও শুরুর তারিখ দিন।'):'';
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
    const rec={cid,name:d.name.trim(),mobile:d.mobile.trim(),user,panel,logo,amount:+d.amount,days:+d.days,start:span.start,expiry:span.expiry,billed:+d.amount,blocked:d.status==='blocked',at:Date.now()};
    const w=await fetch(DB_ROOT+'/rent.json?auth='+t,{method:'PATCH',body:JSON.stringify({['tenants/'+tid]:rec,['users/'+uid]:tid,['logins/'+user]:1,seq,['history/'+tid+'/'+entryId()]:{at:Date.now(),kind:'create',days:+d.days,expiry:span.expiry},
      ...(+d.paid>0?{['payments/'+tid+'/'+entryId()]:{at:Date.now(),amount:+d.paid,method:d.method,txn:d.txn.trim()}}:{})})});if(!w.ok)throw w.status;
    rentDone={cid,user,pass:d.pass};rentDraft=null;rentBusy=false;rentGo('list');rentLoad();
  }catch(e){
    const m=e&&e.message||'';
    stop(e===401||e===403?rulesMsg():/OPERATION_NOT_ALLOWED|ADMIN_ONLY/.test(m)?L('Firebase does not allow new accounts. Turn on Email/Password sign-up in Firebase Authentication.','Firebase নতুন অ্যাকাউন্ট খুলতে দিচ্ছে না। Firebase Authentication-এ Email/Password sign-up চালু করুন।')
      :L('Not created. Check the internet and try again.','তৈরি হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'));
  }
}
/* one write for a change and its history, then read everything again */
async function rentSave(changes){
  const t=await token();if(!t)throw 0;
  const w=await fetch(DB_ROOT+'/rent.json?auth='+t,{method:'PATCH',body:JSON.stringify(changes)});if(!w.ok)throw w.status;
  await rentLoad();
}
const logged=(c,kind,more)=>({['history/'+c.id+'/'+entryId()]:Object.assign({at:Date.now(),kind},more)});
/* before the first change to an old record, write down what it already meant */
function upgrade(c){
  if(c.billed!==undefined)return {};
  const o={['tenants/'+c.id+'/billed']:+c.amount||0,['tenants/'+c.id+'/pay']:null};
  if(legacyPaid(c))o['payments/'+c.id+'/'+entryId()]={at:c.at,amount:legacyPaid(c),method:'other',note:L('paid at the start','শুরুতে পরিশোধ')};
  return o;
}
const fail=e=>e===401||e===403?rulesMsg():L('Not saved. Check the internet and try again.','সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।');
async function rentAct(what,arg){
  if(rentBusy||!signedIn()||TENANT)return;
  const [id]=rentPage.split('/');
  const stop=m=>{rentBusy=false;rentNote=m;render();scrollTo(0,0)};
  rentBusy=true;rentNote='';
  try{
    await rentLoad();if(rentNote)return stop(rentNote);
    const c=rentAll().find(v=>v.id===id);if(!c)return stop(L('Customer not found.','গ্রাহক পাওয়া যায়নি।'));
    const d=rentForm||{},T='tenants/'+id+'/';
    const done=m=>{rentBusy=false;rentForm=null;rentGo(id);toast(m||L('✓ Saved','✓ সেভ হয়েছে'))};
    render();
    if(what==='block'){const to=!c.blocked;await rentSave({[T+'blocked']:to,...logged(c,to?'block':'unblock')});return done()}
    if(what==='delete'){await rentSave({[T+'deleted']:true,...logged(c,'delete')});return done(L('✓ Deleted. Data is kept.','✓ মুছে ফেলা হয়েছে। ডেটা রাখা আছে।'))}
    if(what==='restore'){await rentSave({[T+'deleted']:false,...logged(c,'restore')});return done()}
    if(what==='void'){await rentSave({['payments/'+id+'/'+arg+'/void']:true});return done(L('✓ Payment removed','✓ পেমেন্ট বাতিল হয়েছে'))}
    const badMoney=v=>v!==''&&!(+v>=0),paid=+d.paid||0;
    const payment=()=>({['payments/'+id+'/'+entryId()]:{at:Date.now(),amount:paid,method:d.method,txn:(d.txn||'').trim(),note:(d.note||'').trim()}});
    if(what==='renew'){
      const span=renewSpan(c,d.days);
      if(!span)return stop(L('Write the number of days.','কত দিন, তা লিখুন।'));
      if(d.amount===''||badMoney(d.amount)||badMoney(d.paid))return stop(L('Check the amounts.','টাকার অঙ্ক দেখুন।'));
      await rentSave({...upgrade(c),[T+'start']:span.start,[T+'expiry']:span.expiry,[T+'days']:daysBetween(span.start,span.expiry),[T+'amount']:+d.amount,[T+'billed']:billedOf(c)+ +d.amount,
        ...(paid>0?payment():{}),...logged(c,'renew',{days:+d.days,expiry:span.expiry,amount:+d.amount})});
      return done(L('✓ Renewed','✓ নবায়ন হয়েছে'));
    }
    if(what==='pay'){
      if(!(paid>0))return stop(L('Write how much you received.','কত টাকা পেলেন লিখুন।'));
      await rentSave({...upgrade(c),...payment()});return done(L('✓ Payment saved','✓ পেমেন্ট সেভ হয়েছে'));
    }
    if(what==='date'){
      const [y,m,day]=String(d.last).split('-').map(Number),expiry=y&&m&&day?new Date(y,m-1,day+1).getTime():0;
      if(!(expiry>c.start))return stop(L('Pick a date on or after the start date.','শুরুর তারিখ বা তার পরের তারিখ দিন।'));
      await rentSave({[T+'expiry']:expiry,[T+'days']:daysBetween(c.start,expiry),...logged(c,'date',{expiry})});return done();
    }
    if(what==='edit'){
      if(!d.name.trim()||!d.panel.trim()||!/^[0-9+\- ]{6,20}$/.test(d.mobile.trim())||d.amount===''||badMoney(d.amount))return stop(L('Check the name, mobile, panel name and amount.','নাম, মোবাইল, প্যানেলের নাম ও টাকা ঠিক করে লিখুন।'));
      const t=await token(),put=async(path,v)=>{const w=await fetch(DB_ROOT+'/'+path+'.json?auth='+t,{method:'PUT',body:JSON.stringify(v)});if(!w.ok)throw w.status};
      let logo=c.logo||'';
      if(d.logo){logo='i'+newCode()+newCode();await put('t/'+id+'/live/'+logo,d.logo)}
      const panel=d.panel.trim();await put('t/'+id+'/live/panelbrand0',{name:panel,logo});
      const up=upgrade(c),change=+d.amount-(+c.amount||0);
      await rentSave({...up,[T+'name']:d.name.trim(),[T+'mobile']:d.mobile.trim(),[T+'panel']:panel,[T+'logo']:logo,[T+'amount']:+d.amount,[T+'billed']:Math.max(0,billedOf(c)+change),...logged(c,'edit')});
      return done();
    }
    if(what==='login'){
      const user=d.user.trim().toLowerCase();
      if(!/^[a-z0-9_]{3,20}$/.test(user))return stop(L('Username: 3 to 20 English letters, numbers or _.','ইউজারনেম: ৩ থেকে ২০টি ইংরেজি অক্ষর, সংখ্যা বা _'));
      if(d.pass.length<6)return stop(L('Password needs 6 or more.','পাসওয়ার্ড কমপক্ষে ৬টি দিন।'));
      if(user!==c.user&&rent.logins&&rent.logins[user])return stop(L('That username is taken.','এই ইউজারনেম আগে থেকেই আছে।'));
      /* a password cannot be changed from here, so the customer gets a new account and the old one is cut off */
      let uid='',n=(rent.logins&&rent.logins[user]||0)+1;
      for(let tries=0;!uid;tries++,n++){
        try{uid=await authCall('signUp',user+'.'+n+'@rent.grameencricket.app',d.pass)}
        catch(e){if(!/EMAIL_EXISTS/.test(e.message)||tries>20)throw e;continue}
        break;
      }
      const old=Object.entries(rent.users||{}).filter(([,v])=>v===id).map(([k])=>['users/'+k,null]);
      await rentSave({...Object.fromEntries(old),['users/'+uid]:id,['logins/'+user]:n,...(user!==c.user?{['logins/'+c.user]:null}:{}),[T+'user']:user,...logged(c,'login')});
      rentBusy=false;rentForm=null;rentPage=id;rentDone={cid:c.cid,user,pass:d.pass,changed:true};rentGo(id);return;
    }
    rentBusy=false;
  }catch(e){stop(fail(e))}
}
function rentClick(x,y){
  if(TENANT||!signedIn())return;
  if(x==='open')rentOpen('list');
  else if(x==='sub'){const [id,sub]=y;rentForm=null;rentNote='';rentPage=id+'/'+sub;render();scrollTo(0,0)}
  else if(x==='filter'){rentFilter=y;render()}
  else if(x==='pays'){rentPage='pays';render();scrollTo(0,0)}
  else if(x==='block'||x==='restore')rentAct(x);
  else if(x==='delete'){if(rentArm!=='delete'){rentArm='delete';render();setTimeout(()=>rentArm='',5000)}else{rentArm='';rentAct(x)}}
  else if(x==='void'){if(rentArm!=='void'+y){rentArm='void'+y;render();setTimeout(()=>rentArm='',5000)}else{rentArm='';rentAct(x,y)}}
  else if(/^do(renew|pay|date|edit|login)$/.test(x))rentAct(x.slice(2));
  else if(x==='new'){rentDraft=rentDraft||newDraft();rentNote='';rentPage='new';render();scrollTo(0,0)}
  else if(x==='list'){rentDone=null;rentNote='';rentGo('list')}
  else if(x==='see'){rentForm=null;rentNote='';rentArm='';rentGo(y)}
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
  const [id,sub]=rentPage.split('/'),d=sub?rentForm:rentDraft;
  if(k&&d){d[k]=e.target.value;const c=sub==='renew'&&rentAll().find(v=>v.id===id),s=c?renewSpan(c,d.days):sub?null:rentSpan(d.start,d.days),n=document.getElementById('r_end');if(n)n.textContent=s?dayText(s.expiry-1):'—'}
  else if(e.target.id==='r_find'){rentFind=e.target.value;const n=document.getElementById('r_list');if(n)n.innerHTML=rentRows()}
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
  if(!signedIn()){location.replace('./');return}
  panelPaint();panelCheck();setInterval(panelCheck,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)panelCheck()});
}
