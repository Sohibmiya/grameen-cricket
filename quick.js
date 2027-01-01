/* Easy schedule: type the team names group by group, one press makes teams, groups and all matches.
   Also the whole schedule as a picture. */
let qs={tour:'',g:['',''],l:['A','B'],date:'',time:'09:00',perDay:'2',venue:'',note:''};
const qsReset=()=>{if(qs.tour!==T.cur)qs={tour:T.cur,g:['',''],l:['A','B'],date:'',time:'09:00',perDay:'2',venue:'',note:''}};
const qsBtn=(t,a,c='')=>`<button class="${c}" data-q="${a}">${t}</button>`;
const GL=[...'ABCDEFGH'];
/* the letter of a group, chosen from a list */
const glSelect=(cur,attr)=>`<label>${L('Group letter','গ্রুপের নাম')}<select ${attr}>${[...new Set([...GL,cur])].map(c=>`<option value="${c}" ${c===cur?'selected':''}>${L('Group ','গ্রুপ ')}${c}</option>`).join('')}</select></label>`;
const qsNames=s=>s.split(/[,\n،]/).map(v=>v.trim().slice(0,30)).filter(Boolean);
function quickView(){
  qsReset();
  if(!isAdmin())return loginCard();
  const head=`<h3>⚡ ${L('Easy schedule','সহজ সূচি')} — ${tourName(tour())}</h3>`;
  /* a schedule that is already there is never changed from this page */
  if(fixtures().length)return head+`<div class="card">${L('This tournament already has a schedule. Make a new tournament, or change matches on the Fixtures page.','এই টুর্নামেন্টে আগে থেকেই সূচি আছে। নতুন টুর্নামেন্ট তৈরি করুন, অথবা সূচি পেজে ম্যাচ বদলান।')}</div>${btn('📅 '+L('See the schedule','সূচি দেখুন'),'tfix:'+T.cur,'main')}`;
  const f=(k,en,bn,type)=>`<label>${L(en,bn)}<input data-qf="${k}" type="${type}" value="${esc(qs[k])}"></label>`;
  return head+`<div class="card"><small>${L('Write the team names with a comma or on separate lines.','দলের নাম কমা দিয়ে অথবা আলাদা লাইনে লিখুন।')}</small>
  ${qs.g.map((v,i)=>`${glSelect(qs.l[i],`data-ql="${i}"`)}<label>${L('Teams','দল')}<textarea data-qg="${i}" rows="3" style="width:100%;box-sizing:border-box;font:inherit;border-radius:10px;padding:8px">${esc(v)}</textarea></label>`).join('')}
  ${qs.g.length<8?qsBtn('➕ '+L('One more group','আরেকটি গ্রুপ'),'more','blue'):''}</div>
  <div class="card">${f('date','First match date (optional)','প্রথম ম্যাচের তারিখ (ইচ্ছা হলে)','date')}${f('time','First match time','প্রথম ম্যাচের সময়','time')}${f('perDay','Matches per day','দিনে কয়টি ম্যাচ','number')}${f('venue','Ground (optional)','মাঠ (ইচ্ছা হলে)','text')}</div>
  <div class="gold">${esc(qs.note)}</div>${qsBtn(L('Make the schedule','সূচি তৈরি করুন'),'make','main')}`;
}
function quickMake(){
  if(!isAdmin()||fixtures().length)return;
  const filled=qs.g.map((v,i)=>[qs.l[i],qsNames(v)]).filter(x=>x[1].length).sort((a,b)=>a[0].localeCompare(b[0])),sets=filled.map(x=>x[1]),fail=m=>{qs.note=m;render()};
  if(!sets.length)return fail(L('Write the team names first.','আগে দলের নাম লিখুন।'));
  if(sets.some(a=>a.length<2))return fail(L('Each group needs at least 2 teams.','প্রতি গ্রুপে অন্তত ২টি দল লাগবে।'));
  const all=sets.flat().map(v=>v.toLowerCase());
  if(new Set(all).size!==all.length)return fail(L('A team name is written twice.','একটি দলের নাম দুইবার লেখা হয়েছে।'));
  const per=Math.max(1,parseInt(qs.perDay)||1),t=tour();
  if(qs.date&&qs.time&&mins(qs.time)+(per-1)*dur(info(t).overs)>=24*60)return fail(L('That many matches do not fit in one day.','এক দিনে এতগুলো ম্যাচ ধরবে না।'));
  const list=[...teams()],letters=filled.map(x=>x[0]);
  list.forEach(x=>x.group='');
  sets.forEach((names,i)=>names.forEach(n=>{
    let x=list.find(v=>v.name.toLowerCase()===n.toLowerCase());
    if(!x){x={id:'g'+newCode(),name:n,logo:'',players:[]};list.push(x)}
    x.group=letters[i];x.status='active';
  }));
  t.teams=list;t.groups=letters;
  const format=sets.length>1?(info(t).format==='gk'?'gk':'group'):'league';
  t.info=Object.assign(info(t),{format,teamCount:all.length});t.infoAt=Date.now();touchTeams();
  /* only the teams written here play */
  const others=list.filter(x=>!letters.includes(x.group)&&x.status!=='inactive');
  others.forEach(x=>x.status='inactive');
  Object.assign(auto,{rounds:1,date:qs.date,time:qs.time,perDay:per,venue:qs.venue,overs:''});
  autoFixtures();
  others.forEach(x=>x.status='active');touchTeams();
  qs.note='';fxDraft=null;fxToss='';tab='fix';render();scrollTo(0,0);
}
/* another letter for a group that already exists; if that letter is taken, the two change places */
function renameGroup(from,to){
  if(!isAdmin()||from===to)return;
  const t=tour(),swap=g=>g===from?to:g===to?from:g;
  t.groups=[...new Set(groups().map(swap))].sort();
  teams().forEach(x=>{if(x.group)x.group=swap(x.group)});
  (t.fixtures||[]).forEach(x=>{if(x.group&&swap(x.group)!==x.group){x.group=swap(x.group);x.at=Date.now()}});
  del=null;touchTeams();render();
}
document.addEventListener('change',e=>{
  const d=e.target.dataset||{};
  if(d.grl)renameGroup(d.grl,e.target.value);
  else if(d.ql!==undefined){
    const i=+d.ql,j=qs.l.indexOf(e.target.value);
    if(j>=0)qs.l[j]=qs.l[i];
    qs.l[i]=e.target.value;render();
  }
});
/* the whole schedule as one picture */
function schedulePicture(){
  const t=tour(),list=sorted(t).filter(x=>x.status!=='cancelled'),W=1080,H=150;
  const c=document.createElement('canvas');c.width=W;c.height=190+list.length*H;
  const g=c.getContext('2d');g.fillStyle='#06142f';g.fillRect(0,0,W,c.height);
  const text=(s,x,y,size,color,max=W-80)=>{g.font='700 '+size+'px sans-serif';g.fillStyle=color;g.textAlign='center';g.fillText(plain(s),x,y,max)};
  text('GRAMEEN CRICKET',W/2,70,46,'#ffd23a');
  text(tourName(t)+' — '+L('Schedule','ম্যাচ সূচি'),W/2,130,34,'#fff');
  list.forEach((x,i)=>{
    const y=165+i*H;g.fillStyle='#12306b';g.fillRect(40,y,W-80,H-14);
    text([L('Match ','ম্যাচ ')+fxNo(x),x.group?L('Group ','গ্রুপ ')+x.group:'',x.ko?koName(x):''].filter(Boolean).join(' • '),W/2,y+34,24,'#ffd23a');
    text(sideName(t,x,0)+'   VS   '+sideName(t,x,1),W/2,y+80,36,'#fff');
    text([x.date,x.time,x.venue?esc(x.venue):''].filter(Boolean).join('  •  ')||L('Date not set','তারিখ নেই'),W/2,y+118,24,'#a9bbe0');
  });
  return c;
}
const scheduleButtons=()=>`<div class="g g2">${qsBtn('💾 '+L('Save schedule','সূচি সেভ করুন'),'save','blue')}${qsBtn('📤 '+L('Share schedule','সূচি শেয়ার'),'share')}</div>`;
document.addEventListener('input',e=>{
  const d=e.target.dataset||{};
  if(d.qg!==undefined)qs.g[+d.qg]=e.target.value;else if(d.qf)qs[d.qf]=e.target.value;
});
document.addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('[data-q]');if(!el)return;
  const a=el.dataset.q;
  if(a==='open'){openTour(el.dataset.id);qsReset();tab='quick';render();scrollTo(0,0)}
  else if(a==='more'){qs.l.push(GL.find(c=>!qs.l.includes(c)));qs.g.push('');render()}
  else if(a==='make')quickMake();
  else if(a==='save'||a==='share')schedulePicture().toBlob(blob=>{
    if(!blob)return alert('ছবি বানানো যায়নি / Could not make the picture');
    const f=new File([blob],'schedule '+plain(tourName(tour())).replace(/[^\p{L}\p{M}\p{N} _-]/gu,'')+'.png',{type:'image/png'});
    if(a==='share'&&navigator.canShare&&navigator.canShare({files:[f]}))return void navigator.share({files:[f]}).catch(()=>{});
    scDownload(f);
  },'image/png');
});
