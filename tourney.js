/* Grameen Cricket: results, points tables, qualification, knockout, statistics, public page data and backup.
   Everything here is calculated from the saved match scores, so a result can never be counted twice. */
const koCache=new Map();
const bust=()=>koCache.clear();
const ROUNDS={R16:['Round of 16','শেষ ষোলো'],QF:['Quarter final','কোয়ার্টার ফাইনাল'],SF:['Semi final','সেমি ফাইনাল'],F:['Final','ফাইনাল']};
const ROUND_ORDER={R16:1,QF:2,SF:3,F:4};
const rank_=x=>x.ko?10+ROUND_ORDER[x.ko]:x.stage==='L'?5:0;
const rawMatch=(t,id)=>t.id===T.cur&&curFx(t.id)===id?M:readMatch(mkey(t.id,id));
const withM=(m,fn)=>{const hold=M;M=m;try{return fn()}finally{M=hold}};
const tGroups=t=>t.groups||[];
const koName=x=>x.ko?L(...ROUNDS[x.ko])+(x.ko==='F'?'':' '+x.n):'';

/* ---- one match ---- */
/* result of a single innings pair; team 0 is side "a", team 1 is side "b" */
function scoreOf(m){
  if(!m||!m.inns.length)return null;
  return withM(m,()=>{
    const inns=m.inns.map(I=>{
      const allOut=I.wk>=m.cfg.size-1||((I.s===null||I.n===null)&&I.order.length>0&&!canBat(I).length);
      return {side:I.bat?'b':'a',runs:I.runs,wk:I.wk,legal:I.legal,faced:allOut?m.cfg.overs*6:I.legal};
    });
    const done_=m.cur===1&&m.inns.length>1&&done(m.inns[1]);
    let winner='';
    if(done_){const [p,q]=inns;winner=p.runs===q.runs?'':p.runs>q.runs?p.side:q.side}
    return {inns,done:done_,winner,tie:done_&&!winner,text:done_?result():''};
  });
}
function outcome(t,x){
  const main=scoreOf(rawMatch(t,x.id));
  const o={started:!!main,done:false,winner:'',tie:false,nr:false,walk:false,adv:'',inns:main?main.inns:[],so:null};
  if(x.status==='cancelled')return o;
  if(x.nr){o.done=true;o.nr=true}
  else if(x.award){o.done=true;o.walk=true;o.winner=x.award}
  else if(main&&main.done){o.done=true;o.winner=main.winner;o.tie=main.tie}
  o.adv=o.winner;
  if(x.ko&&o.done&&!o.winner){
    o.so=scoreOf(rawMatch(t,x.id+'~so'));
    o.adv=o.so&&o.so.done&&o.so.winner?o.so.winner:x.tb||'';
  }
  return o;
}
function outcomeText(t,x,o){
  const name=s=>teamName(t,s==='a'?x.a:x.b);
  if(o.nr)return L('No result','ফলাফল হয়নি');
  if(o.walk)return L(name(o.winner)+' won by walkover',name(o.winner)+' ওয়াকওভারে জয়ী');
  let text='';
  if(o.done&&!o.tie)text=withM(rawMatch(t,x.id),result);
  else if(o.tie)text=L('Match tied','ম্যাচ টাই');
  if(x.ko&&o.done&&!o.winner&&o.adv)text+=' • '+(o.so&&o.so.winner===o.adv?L(name(o.adv)+' won the Super Over',name(o.adv)+' সুপার ওভারে জয়ী'):L(name(o.adv)+' goes through',name(o.adv)+' পরের রাউন্ডে'));
  return plain(text);
}

/* ---- points tables ---- */
function stageList(t,list,key){
  return list.filter(x=>{
    if(x.ko||x.status==='cancelled')return false;
    if(key==='L')return x.stage==='L';
    if(x.stage==='L')return false;
    if(!key)return true;
    const A=teamOf(t,x.a),B=teamOf(t,x.b);return !!(A&&B&&A.group===key&&B.group===key);
  });
}
function table(t,key,list){
  const games=stageList(t,list,key),rows=new Map();
  const row=id=>{if(!rows.has(id))rows.set(id,{id,p:0,w:0,l:0,tie:0,nr:0,pts:0,rf:0,of:0,ra:0,ob:0,nrr:0});return rows.get(id)};
  if(key!=='L')for(const v of t.teams||[])if(v.status!=='inactive'&&(!key||v.group===key))row(v.id);
  const played=[];
  for(const x of games){
    if(!teamOf(t,x.a)||!teamOf(t,x.b))continue;
    const A=row(x.a),B=row(x.b),o=outcome(t,x);if(!o.done)continue;
    A.p++;B.p++;played.push({a:x.a,b:x.b,winner:o.winner==='a'?x.a:o.winner==='b'?x.b:''});
    if(o.nr){A.nr++;B.nr++;A.pts++;B.pts++;continue}
    if(o.winner){const [W,Lo]=o.winner==='a'?[A,B]:[B,A];W.w++;W.pts+=2;Lo.l++}
    else{A.tie++;B.tie++;A.pts++;B.pts++}
    if(o.walk)continue;
    for(const i of o.inns){const [f,g]=i.side==='a'?[A,B]:[B,A];f.rf+=i.runs;f.of+=i.faced;g.ra+=i.runs;g.ob+=i.faced}
  }
  for(const r of rows.values())r.nrr=(r.of?r.rf*6/r.of:0)-(r.ob?r.ra*6/r.ob:0);
  const same=(p,q)=>p.pts===q.pts&&Math.abs(p.nrr-q.nrr)<1e-9;
  /* points, then NRR; teams still level are split by the matches between them */
  const list_=[...rows.values()].sort((p,q)=>q.pts-p.pts||q.nrr-p.nrr);
  for(let i=0;i<list_.length;){
    let j=i+1;while(j<list_.length&&same(list_[i],list_[j]))j++;
    if(j-i>1){
      const set=new Set(list_.slice(i,j).map(r=>r.id)),h=id=>played.reduce((n,g)=>n+(set.has(g.a)&&set.has(g.b)?g.winner===id?2:!g.winner&&(g.a===id||g.b===id)?1:0:0),0);
      list_.splice(i,j-i,...list_.slice(i,j).sort((p,q)=>h(q.id)-h(p.id)||teamName(t,p.id).localeCompare(teamName(t,q.id))));
    }
    i=j;
  }
  return {rows:list_,complete:games.length>0&&games.every(x=>outcome(t,x).done)};
}
function tableKeys(t,list=fixtures(t)){
  const f=info(t).format;
  if(f==='knockout')return [];
  const keys=['group','gk','glk'].includes(f)&&tGroups(t).length?[...tGroups(t)]:[''];
  if(list.some(x=>x.stage==='L'))keys.push('L');
  return keys;
}
const tableTitle=k=>k==='L'?L('League stage','লিগ পর্ব'):k?L('Group ','গ্রুপ ')+k:L('Points table','পয়েন্ট টেবিল');

/* ---- places in the draw that fill themselves ---- */
function slotName(t,s,list){
  if(!s)return '—';
  if(s.t)return teamName(t,s.t);
  if(s.w){const x=list.find(v=>v.id===s.w);return x?L('Winner of ','জয়ী: ')+koName(x):'—'}
  const pos=s.pos===1?L('winner','চ্যাম্পিয়ন'):s.pos===2?L('runner-up','রানার-আপ'):L('No. '+s.pos,s.pos+' নম্বর');
  return (s.g==='L'?L('League','লিগ'):s.g?L('Group ','গ্রুপ ')+s.g:L('Table','টেবিল'))+' '+pos;
}
/* the fixtures of a tournament with waiting places filled in from results so far */
function koView(t){
  if(koCache.has(t.id))return koCache.get(t.id);
  const list=(t.fixtures||[]).map(x=>Object.assign({},x));
  koCache.set(t.id,list);
  for(const x of [...list].sort((p,q)=>rank_(p)-rank_(q))){
    if(!x.src)continue;
    const m=rawMatch(t,x.id);
    if(m&&m.inns.length&&m.cfg.ids){[x.a,x.b]=m.cfg.ids;continue}
    [x.a,x.b]=x.src.map(s=>{
      if(!s)return '';
      if(s.t)return teamOf(t,s.t)?s.t:'';
      if(s.w){const f=list.find(v=>v.id===s.w);if(!f||f===x)return '';const o=outcome(t,f);return o.adv==='a'?f.a:o.adv==='b'?f.b:''}
      const r=table(t,s.g,list);return r.complete&&r.rows[s.pos-1]?r.rows[s.pos-1].id:'';
    });
    /* a toss only stands for the two teams it was made between */
    if(x.toss&&(x.toss.ta!==x.a||x.toss.tb!==x.b))x.toss=null;
  }
  return list;
}
const sideName=(t,x,i)=>{const id=i?x.b:x.a;return id||!x.src?teamName(t,id):slotName(t,x.src[i],koView(t))};
function champion(t){
  const i=info(t);if(i.winner&&i.status==='completed')return i.winner;
  const list=koView(t),f=list.find(x=>x.ko==='F'&&x.status!=='cancelled');
  if(f){const o=outcome(t,f);return o.adv==='a'?f.a:o.adv==='b'?f.b:''}
  if(['league','group'].includes(i.format)){const k=tableKeys(t,list);if(k.length===1){const r=table(t,k[0],list);if(r.complete&&r.rows.length)return r.rows[0].id}}
  return '';
}

/* ---- making the knockout bracket and the league stage ---- */
function seedOrder(n){let a=[1];while(a.length<n){const m=a.length*2+1;a=a.flatMap(s=>[s,m-s])}return a}
function qualifierSlots(t,list,per){
  const f=info(t).format;
  if(f==='knockout'){
    const ids=(t.teams||[]).filter(v=>v.status!=='inactive').map(v=>v.id);
    for(let i=ids.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
    return ids.map(id=>({t:id}));
  }
  let keys=list.some(x=>x.stage==='L')?['L']:tableKeys(t,list);
  const out=[];
  for(let pos=1;pos<=per;pos++)for(const g of keys)if(g==='L'||(t.teams||[]).filter(v=>(!g||v.group===g)&&v.status!=='inactive').length>=pos&&!g||(t.teams||[]).filter(v=>v.group===g&&v.status!=='inactive').length>=pos)out.push({g,pos});
  return out;
}
function makeKnockout(per){
  const t=tour(),list=fixtures(t),fail=m=>{xmsg=m;render()};
  if(list.some(x=>x.ko))return fail(L('A bracket is already there. Delete it first.','ব্র্যাকেট আগেই আছে। আগে সেটা মুছুন।'));
  const slots=qualifierSlots(t,list,per),n=slots.length;
  if(n<2)return fail(L('At least 2 teams are needed.','কমপক্ষে ২টি দল লাগবে।'));
  if(n>16)return fail(L('At most 16 teams can enter the knockout.','নকআউটে সর্বোচ্চ ১৬টি দল যেতে পারে।'));
  let size=2;while(size<n)size*=2;
  let order=seedOrder(size).map(s=>slots[s-1]||null);
  /* the usual cross-over: A winner v B runner-up, B winner v A runner-up */
  const g=slots.filter(s=>s.pos===1).map(s=>s.g);
  if(per===2&&n===size&&g.length>=2&&g.length%2===0&&g[0]!=='L'){
    const top=[],bot=[];
    for(let i=0;i<g.length;i+=2){top.push({g:g[i],pos:1},{g:g[i+1],pos:2});bot.push({g:g[i+1],pos:1},{g:g[i],pos:2})}
    order=[...top,...bot];
  }
  const i=info(t),made=[];let level=order;
  while(level.length>1){
    const pairsN=level.length/2,ko=pairsN===1?'F':pairsN===2?'SF':pairsN===4?'QF':'R16',next=[];let k=0;
    for(let p=0;p<pairsN;p++){
      const a=level[p*2],b=level[p*2+1];
      if(!a||!b){next.push(a||b);continue}
      const x={id:'f'+newCode(),ko,n:++k,src:[a,b],a:'',b:'',date:'',time:'',venue:'',overs:i.overs,group:'',status:'scheduled',toss:null,at:Date.now()};
      made.push(x);next.push({w:x.id});
    }
    level=next;
  }
  t.fixtures=[...(t.fixtures||[]),...made];saveT();xmsg=L('Knockout bracket made. Set dates in Fixtures.','নকআউট ব্র্যাকেট তৈরি হয়েছে। সূচিতে গিয়ে তারিখ দিন।');render();
}
function makeLeagueStage(per){
  const t=tour(),list=fixtures(t),fail=m=>{xmsg=m;render()};
  if(list.some(x=>x.stage==='L'||x.ko))return fail(L('Delete the league stage and bracket first.','আগে লিগ পর্ব ও ব্র্যাকেট মুছুন।'));
  if(!tGroups(t).length)return fail(L('Make the groups first.','আগে গ্রুপ তৈরি করুন।'));
  const slots=qualifierSlots(t,list,per);
  if(slots.length<2)return fail(L('At least 2 teams are needed.','কমপক্ষে ২টি দল লাগবে।'));
  const i=info(t),made=pairs(slots.map((s,k)=>k+1)).map(([p,q])=>({id:'f'+newCode(),stage:'L',src:[slots[p-1],slots[q-1]],a:'',b:'',date:'',time:'',venue:'',overs:i.overs,group:'',status:'scheduled',toss:null,at:Date.now()}));
  t.fixtures=[...(t.fixtures||[]),...made];saveT();xmsg=L(made.length+' league stage matches added.',made.length+'টি লিগ পর্বের ম্যাচ যোগ হয়েছে।');render();
}
function deleteStage(test){
  const t=tour(),gone=(t.fixtures||[]).filter(test);
  if(gone.some(x=>{const m=rawMatch(t,x.id);return m&&m.inns.length})){xmsg=L('A match there already has a score. It cannot be deleted.','ওখানকার কোনো ম্যাচে স্কোর আছে, তাই মোছা যাবে না।');return}
  t.fxGone=t.fxGone||{};for(const x of gone)t.fxGone[x.id]=Date.now();
  t.fixtures=t.fixtures.filter(x=>!test(x));saveT();xmsg='';
}

/* ---- statistics ---- */
function stats(t){
  const bats=new Map(),bowls=new Map(),poms=new Map();let high=null;
  const get=(map,team,name,init)=>{const k=team+'|'+name;if(!map.has(k))map.set(k,Object.assign({team,name},init));return map.get(k)};
  for(const x of koView(t)){
    if(x.status==='cancelled')continue;
    if(x.pom&&x.pom.name)get(poms,x.pom.team,x.pom.name,{n:0}).n++;
    const m=rawMatch(t,x.id);if(!m||!m.inns.length)continue;
    withM(m,()=>{
      for(const I of m.inns){
        const bt=I.bat?x.b:x.a,ft=I.bat?x.a:x.b;
        if(!high||I.runs>high.runs)high={team:bt,runs:I.runs,wk:I.wk,overs:ov(I.legal)};
        for(const i of I.order){const b=I.bats[i],s=get(bats,bt,plain(pname(I.bat,i)),{r:0,b:0,f:0,x:0});s.r+=b.r;s.b+=b.b;s.f+=b.f;s.x+=b.x}
        for(const i of I.bo){const b=I.bowl[i],s=get(bowls,ft,plain(pname(1-I.bat,i)),{w:0,r:0,best:null});s.w+=b.w;s.r+=b.r;if(!s.best||b.w>s.best.w||(b.w===s.best.w&&b.r<s.best.r))s.best={w:b.w,r:b.r}}
      }
    });
  }
  const top=(map,val,tie=()=>0)=>[...map.values()].filter(s=>val(s)>0).sort((p,q)=>val(q)-val(p)||tie(p,q)).slice(0,5);
  const list=(rows,fmt)=>rows.map(s=>({name:s.name,team:teamName(t,s.team),value:fmt(s)}));
  return {
    runs:list(top(bats,s=>s.r,(p,q)=>p.b-q.b),s=>s.r+' ('+s.b+')'),
    wickets:list(top(bowls,s=>s.w,(p,q)=>p.r-q.r),s=>String(s.w)),
    best:list([...bowls.values()].filter(s=>s.best&&s.best.w>0).sort((p,q)=>q.best.w-p.best.w||p.best.r-q.best.r).slice(0,5),s=>s.best.w+'/'+s.best.r),
    sixes:list(top(bats,s=>s.x),s=>String(s.x)),
    fours:list(top(bats,s=>s.f),s=>String(s.f)),
    pom:list(top(poms,s=>s.n),s=>String(s.n)),
    high:high?{team:teamName(t,high.team),value:high.runs+'/'+high.wk+' ('+high.overs+')'}:null
  };
}
const STATS=[['runs','Highest run scorers','সর্বোচ্চ রান'],['wickets','Highest wicket takers','সর্বোচ্চ উইকেট'],['best','Best bowling','সেরা বোলিং'],['sixes','Most sixes','সবচেয়ে বেশি ছক্কা'],['fours','Most fours','সবচেয়ে বেশি চার'],['pom','Player of the match awards','ম্যাচ সেরার পুরস্কার']];

/* ---- result controls on a fixture card ---- */
function resultBox(t,x,can){
  if(x.status==='cancelled'||!x.a||!x.b)return '';
  const o=outcome(t,x),name=s=>esc(teamName(t,s==='a'?x.a:x.b));
  let h=x.pom&&x.pom.name?`<div class="gold">⭐ ${L('Player of the match','ম্যাচ সেরা')}: ${esc(x.pom.name)}</div>`:'';
  if(!can)return h;
  if(o.done&&o.started){
    const cur=x.pom?x.pom.team+'|'+x.pom.name:'';
    h+=`<label>⭐ ${L('Player of the match','ম্যাচ সেরা')}<select id="pom_${x.id}" data-pom="${x.id}"><option value="">—</option>${[x.a,x.b].map(id=>{const v=teamOf(t,id);return v?`<optgroup label="${esc(v.name)}">${v.players.map(p=>`<option value="${esc(id+'|'+p.name)}" ${cur===id+'|'+p.name?'selected':''}>${esc(p.name)}</option>`).join('')}</optgroup>`:''}).join('')}</select></label>`;
  }
  if(x.ko&&o.done&&!o.winner){
    h+=`<div class="card control"><b>${o.adv?L('Decided: ','ঠিক হয়েছে: ')+name(o.adv):L('No winner yet. Play a Super Over or choose who goes through.','জয়ী ঠিক হয়নি। সুপার ওভার খেলান, অথবা কে যাবে বাছুন।')}</b>
    ${o.tie?btn('⚡ '+L('Super Over','সুপার ওভার'),'rso:'+x.id,'orange'):''}<div class="g g2">${btn(name('a')+' ➜','rtb:'+x.id+':a','blue')}${btn(name('b')+' ➜','rtb:'+x.id+':b','main')}</div></div>`;
  }
  h+=`<details><summary><small>${L('Abandoned or walkover','খেলা বাতিল বা ওয়াকওভার')}</small></summary><div class="g g2">
  ${btn(L('No result','ফলাফল হয়নি'),'rnr:'+x.id,x.nr?'sel':'')}${btn(L('Use the score','স্কোর অনুযায়ী'),'rclr:'+x.id,x.nr||x.award?'':'sel')}
  ${btn(L('Walkover: ','ওয়াকওভার: ')+name('a'),'rwo:'+x.id+':a',x.award==='a'?'sel':'')}${btn(L('Walkover: ','ওয়াকওভার: ')+name('b'),'rwo:'+x.id+':b',x.award==='b'?'sel':'')}</div></details>`;
  return h;
}
function startSuperOver(id){
  const x=fixtures().find(v=>v.id===id);if(!x||!x.ko)return;
  const main=rawMatch(tour(),id);if(!main||!outcome(tour(),x).tie)return;
  FX[T.cur]=id+'~so';keepFx();M=load(T.cur);hist=[];sheet=null;arm=false;
  if(!M.inns.length){
    /* the side that batted second in the match bats first */
    Object.assign(M.cfg,JSON.parse(JSON.stringify(main.cfg)),{overs:1,size:3,max:0,first:main.inns[1].bat});
  }
  tab='score';save();render();scrollTo(0,0);
}

/* ---- the Results page ---- */
let rtab='points',perGroup=2;
function tablesHtml(t){
  const list=fixtures(t),keys=tableKeys(t,list);
  if(!keys.length)return `<div class="card">${L('This tournament is knockout only, so there is no points table.','এটা শুধু নকআউট টুর্নামেন্ট, তাই পয়েন্ট টেবিল নেই।')}</div>`;
  return keys.map(k=>{const r=table(t,k,list);
    return `<div class="card"><h3>${tableTitle(k)}${r.complete?' ✅':''}</h3><div class="tw"><table class="pts"><tr><th>#</th><th>${L('Team','দল')}</th><th>P</th><th>W</th><th>L</th><th>T</th><th>NR</th><th>Pts</th><th>NRR</th><th>${L('Runs for','রান করেছে')}</th><th>${L('Overs faced','ওভার খেলেছে')}</th><th>${L('Runs against','রান দিয়েছে')}</th><th>${L('Overs bowled','ওভার করেছে')}</th></tr>
    ${r.rows.map((v,i)=>`<tr><td>${i+1}</td><td>${esc(teamName(t,v.id))}</td><td>${v.p}</td><td>${v.w}</td><td>${v.l}</td><td>${v.tie}</td><td>${v.nr}</td><td><b class="gold">${v.pts}</b></td><td>${(v.nrr>0?'+':'')+v.nrr.toFixed(3)}</td><td>${v.rf}</td><td>${ov(v.of)}</td><td>${v.ra}</td><td>${ov(v.ob)}</td></tr>`).join('')}</table></div>
    ${r.rows.length?'':`<small>${L('No teams yet.','এখনো কোনো দল নেই।')}</small>`}</div>`}).join('')+`<small>${L('Win 2, tie 1, no result 1. Swipe the table sideways to see all columns.','জয় ২, টাই ১, ফলাফল না হলে ১। সব কলাম দেখতে টেবিল পাশে টানুন।')}</small>`;
}
function knockoutHtml(t,can){
  const list=fixtures(t),f=info(t).format,champ=champion(t),ko=list.filter(x=>x.ko),league=list.filter(x=>x.stage==='L');
  const per=`<label>${L('How many teams go through from each table','প্রতি টেবিল থেকে কয়টি দল যাবে')}<select id="qn" data-qn="1">${[1,2,3,4,8].map(n=>`<option value="${n}" ${perGroup===n?'selected':''}>${n}</option>`).join('')}</select></label>`;
  let h=champ?`<div class="card control" style="text-align:center"><div style="font-size:2.4rem">🏆</div><h3 class="gold">${L('Champion','চ্যাম্পিয়ন')}: ${esc(teamName(t,champ))}</h3></div>`:'';
  if(can&&!ko.length){
    h+=`<div class="card"><h3>⚙️ ${L('Qualification and knockout','কোয়ালিফিকেশন ও নকআউট')}</h3>${f==='knockout'?`<small>${L('Teams are drawn at random.','লটারিতে জোড়া হবে।')}</small>`:per}
    ${f==='glk'&&!league.length?btn(L('Make the league stage','লিগ পর্ব তৈরি করুন'),'lggen','blue'):''}
    ${btn(L('Make the knockout bracket','নকআউট ব্র্যাকেট তৈরি করুন'),'kogen','main')}</div>`;
  }
  h+=Object.keys(ROUNDS).map(r=>{const g=ko.filter(x=>x.ko===r).sort((a,b)=>a.n-b.n);if(!g.length)return '';
    return `<div class="card"><h3>${L(...ROUNDS[r])}</h3>${g.map(x=>{const o=outcome(t,x);
      return `<div class="info"><small>${koName(x)} ${esc(x.date||'')} ${esc(x.time||'')}</small>${[0,1].map(i=>{const s=i?'b':'a';return `<div class="r"><b class="${o.adv===s?'gold':''}">${esc(sideName(t,x,i))}${o.adv===s?' ✅':''}</b></div>`}).join('')}${o.done?`<small>${esc(outcomeText(t,x,o))}</small>`:''}</div>`}).join('')}</div>`}).join('');
  if(!ko.length&&!can)h+=`<div class="card">${L('The knockout bracket is not made yet.','নকআউট ব্র্যাকেট এখনো তৈরি হয়নি।')}</div>`;
  if(can&&(ko.length||league.length))h+=`<small>${L('To change who meets whom, open Fixtures and press Edit on that match.','কে কার সাথে খেলবে বদলাতে সূচিতে গিয়ে ওই ম্যাচের সম্পাদনা চাপুন।')}</small>
    ${ko.length?btn(del==='kodel'?L('Tap again','আবার চাপুন'):'🗑 '+L('Delete the bracket','ব্র্যাকেট মুছুন'),'kodel','red'):''}
    ${league.length?btn(del==='lgdel'?L('Tap again','আবার চাপুন'):'🗑 '+L('Delete the league stage','লিগ পর্ব মুছুন'),'lgdel','red'):''}`;
  return h;
}
function statsHtml(t){
  const s=stats(t),champ=champion(t);
  const block=(title,rows)=>`<div class="card"><h3>${title}</h3>${rows.length?rows.map((r,i)=>`<div class="r"><span>${i+1}. ${esc(r.name)} <small>${esc(r.team)}</small></span><b class="gold">${r.value}</b></div>`).join(''):`<small>${L('No data yet.','এখনো তথ্য নেই।')}</small>`}</div>`;
  return `<div class="card"><div class="r"><span>🏆 ${L('Champion','চ্যাম্পিয়ন')}</span><b class="gold">${champ?esc(teamName(t,champ)):'—'}</b></div>
  <div class="r"><span>${L('Highest team score','দলের সর্বোচ্চ রান')}</span><b class="gold">${s.high?esc(s.high.team)+' '+s.high.value:'—'}</b></div></div>
  ${STATS.map(([k,en,bn])=>block(L(en,bn),s[k])).join('')}<small>${L('Counted from fixture matches. Super Overs and quick matches are not counted.','সূচির ম্যাচগুলো থেকে হিসাব হয়। সুপার ওভার ও ঝটপট ম্যাচ ধরা হয় না।')}</small>`;
}
function resultsView(){
  const t=tour(),can=isAdmin();
  return `<h3>🏆 ${tourName(t)}</h3><div class="g g3">${btn(L('Points','পয়েন্ট'),'rtab:points',rtab==='points'?'sel':'')}${btn(L('Knockout','নকআউট'),'rtab:ko',rtab==='ko'?'sel':'')}${btn(L('Statistics','পরিসংখ্যান'),'rtab:stats',rtab==='stats'?'sel':'')}</div>
  ${xmsg?`<div class="info gold">${xmsg}</div>`:''}
  ${rtab==='points'?tablesHtml(t):rtab==='ko'?knockoutHtml(t,can):statsHtml(t)}${can?'':loginCard()}`;
}

/* ---- public page: the admin's phone publishes a read-only copy that needs no login ---- */
const PUB_INDEX='grameenpublic';
const pubKey=t=>'pub_'+(t.id||'first00000');
const pageUrl=()=>new URL('public.html',location.href.split(/[?#]/)[0]).href+(TENANT?'?c='+TENANT:'');
const both=fn=>{const hold=lang;try{lang='en';const en=fn();lang='bn';return [en,fn()]}finally{lang=hold}};
function publicData(t){
  const i=info(t),list=sorted(t),champ=champion(t);
  const card=(x,m)=>m&&m.inns.length?withM(m,()=>m.inns.map(I=>({team:plain(tname(I.bat)),total:I.runs+'/'+I.wk+' ('+ov(I.legal)+')',extras:I.ex.wd+I.ex.nb+I.ex.b+I.ex.lb+(I.ex.pen||0),
    bat:I.order.map(k=>{const b=I.bats[k];return {name:plain(pname(I.bat,k)),how:both(()=>plain(b.how?howText(I,b.how):b.ret?how('rethurt'):L('not out','নট আউট'))),r:b.r,b:b.b,f:b.f,x:b.x}}),
    bowl:I.bo.map(k=>{const b=I.bowl[k];return {name:plain(pname(1-I.bat,k)),o:ov(b.b),m:b.m,r:b.r,w:b.w}})}))):[];
  const st=stats(t);
  return {
    name:t.name||'',status:i.status,season:i.season,location:i.location,start:i.start,end:i.end,overs:i.overs,organizer:i.organizer,rules:i.rules,format:FORMATS[i.format],fb:i.fb||'',logo:i.logo,banner:i.banner,code:t.code,
    champion:champ?teamName(t,champ):'',
    teams:(t.teams||[]).filter(v=>v.status!=='inactive').map(v=>({name:v.name,logo:v.logo||'',group:v.group||'',manager:v.manager||'',players:v.players.map(p=>({name:p.name,jersey:p.jersey||'',photo:p.photo||'',captain:v.captain===p.id}))})),
    matches:list.filter(x=>x.status!=='cancelled').map(x=>{
      const o=outcome(t,x),m=rawMatch(t,x.id);
      const live=!o.done&&m&&m.inns.length?withM(m,()=>{const I=inn();return plain(tname(I.bat))+' '+I.runs+'/'+I.wk+' ('+ov(I.legal)+')'}):'';
      return {no:fxNo(x),ko:x.ko||'',n:x.n||0,stage:both(()=>x.ko?koName(x):x.stage==='L'?L('League stage','লিগ পর্ব'):x.group?L('Group ','গ্রুপ ')+x.group:''),
        a:both(()=>sideName(t,x,0)),b:both(()=>sideName(t,x,1)),adv:o.adv,date:x.date||'',time:x.time||'',venue:x.venue||'',overs:x.overs,
        state:o.done?'done':m&&m.inns.length?'live':'next',text:o.done?both(()=>outcomeText(t,x,o)):[live,live],
        toss:x.toss?both(()=>tossText(t,x)):['',''],pom:x.pom&&x.pom.name||'',card:card(x,m)};
    }),
    tables:tableKeys(t,list).map(k=>({title:both(()=>tableTitle(k)),rows:table(t,k,list).rows.map(r=>({team:teamName(t,r.id),p:r.p,w:r.w,l:r.l,t:r.tie,nr:r.nr,pts:r.pts,nrr:(r.nrr>0?'+':'')+r.nrr.toFixed(3),rf:r.rf,of:ov(r.of),ra:r.ra,ob:ov(r.ob)}))})),
    stats:st
  };
}
let synced=false,pubTimer=null,pubSent={},pubBusy=false,pubNote='';
function publishSoon(){if(!signedIn()||pubTimer)return;pubTimer=setTimeout(()=>{pubTimer=null;publish()},5000)}
async function publish(){
  if(!signedIn())return;
  if(pubBusy||!synced){publishSoon();return}
  pubBusy=true;
  try{
    const q=await authQ();if(!q)throw 0;
    bust();
    const put=async(k,v)=>{const s=JSON.stringify(v);if(pubSent[k]===s)return;const r=await fetch(baseUrl()+'/live/'+k+'.json'+q,{method:'PUT',body:s});if(!r.ok)throw 0;pubSent[k]=s};
    const list=T.list.filter(t=>t.name||(t.teams||[]).length||(t.fixtures||[]).length);
    if(TENANT&&panelInfo&&panelInfo.panel)await put('panelbrand0',{name:panelInfo.panel,logo:panelInfo.logo||''});
    /* drafts and archived tournaments are not shown to viewers */
    const hidden=t=>{const i=info(t);return i.arch||i.status==='draft'};
    for(const t of list)await put(pubKey(t),hidden(t)?null:{data:JSON.stringify(publicData(t))});
    for(const id in T.gone||{})if(!T.list.some(t=>t.id===id))await put(pubKey({id}),null);
    await put(PUB_INDEX,{data:JSON.stringify(list.filter(t=>!hidden(t)).map(t=>({key:pubKey(t),name:t.name||'',status:info(t).status,logo:info(t).logo||''})))});
    pubNote='';
  }catch(e){pubNote=L('The public page could not be updated. Check the internet.','পাবলিক পেজ আপডেট হয়নি। ইন্টারনেট দেখুন।')}
  pubBusy=false;
}
const publicCard=()=>`<div class="card"><h3>🌐 ${L('Public page (no login)','পাবলিক পেজ (লগইন লাগে না)')}</h3><small>${L('Share this link with viewers. They can only read.','দর্শকদের এই লিংক দিন। তারা শুধু দেখতে পারবে।')}</small>
  <div style="overflow-wrap:anywhere;user-select:all" class="gold">${esc(pageUrl())}</div><div class="g g2">${btn('📋 '+L('Copy link','লিংক কপি'),'copypub','blue')}<a class="linkbtn" href="${esc(pageUrl())}" target="_blank">${L('Open','খুলুন')}</a></div><small class="gold" id="copynote">${pubNote}</small></div>`;

/* ---- backup: one automatic copy for each weekday, plus one made by hand ---- */
let bkList=null,bkMsg='';
const DAYS=['d0','d1','d2','d3','d4','d5','d6','manual'];
async function backupWrite(slot,data){
  const q=await authQ();if(!q||!data)return false;
  const r=await fetch(baseUrl()+'/admin/backup/'+slot+'.json'+q,{method:'PUT',body:JSON.stringify({at:Date.now(),data})});return r.ok;
}
/* before the first change of the day is uploaded, keep what was online */
async function dailyBackup(data){
  const d=new Date(),today=d.toDateString();
  try{if(localStorage.getItem('gramBk')===today)return;if(await backupWrite('d'+d.getDay(),data))localStorage.setItem('gramBk',today)}catch(e){}
}
async function loadBackups(){
  try{const q=await authQ();if(!q)throw 0;const r=await fetch(baseUrl()+'/admin/backup.json'+q,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json()||{};
    bkList=DAYS.filter(k=>j[k]).map(k=>({k,at:j[k].at,data:j[k].data})).sort((a,b)=>b.at-a.at);bkMsg=bkList.length?'':L('No backup yet.','এখনো কোনো ব্যাকআপ নেই।');
  }catch(e){bkMsg=L('Could not read the backups. Check the internet.','ব্যাকআপ পড়া যায়নি। ইন্টারনেট দেখুন।')}
  render();
}
async function backupNow(){
  const data=JSON.stringify({T:{list:T.list,gone:T.gone||{}},m:Object.fromEntries(T.list.map(t=>[t.id||'_',load(t.id,'')])),f:Object.fromEntries(T.list.flatMap(t=>(t.fixtures||[]).flatMap(x=>[x.id,x.id+'~so'].map(id=>[id,readMatch(mkey(t.id,id))]).filter(v=>v[1]))))});
  let ok=false;try{ok=await backupWrite('manual',data)}catch(e){}
  bkMsg=ok?L('✓ Backup saved.','✓ ব্যাকআপ রাখা হয়েছে।'):L('✗ Backup failed. Check the internet.','✗ ব্যাকআপ হয়নি। ইন্টারনেট দেখুন।');
  if(ok)await loadBackups();else render();
}
/* brings back what a backup holds; tournaments made after it are left alone */
function restore(k){
  const b=(bkList||[]).find(v=>v.k===k);if(!b)return;
  const c=JSON.parse(b.data),now=Date.now();
  for(const old of c.T.list){
    const t=Object.assign(old,{at:now,teamsAt:now,infoAt:old.infoAt?now:undefined,restored:now});
    const cur=T.list.find(v=>v.id===t.id);
    for(const x of t.fixtures||[]){x.at=now;x.restored=now;if(t.fxGone)delete t.fxGone[x.id]}
    if(cur){t.fxGone=Object.assign({},cur.fxGone,t.fxGone);for(const x of t.fixtures||[])delete t.fxGone[x.id]}
    if(T.gone)delete T.gone[t.id];
    const i=T.list.findIndex(v=>v.id===t.id);if(i<0)T.list.push(t);else T.list[i]=t;
    const put=(key,m)=>{if(m){m.at=now;localStorage.setItem(key,JSON.stringify(m))}};
    put(mkey(t.id,''),c.m[t.id||'_']);
    for(const x of t.fixtures||[]){put(mkey(t.id,x.id),c.f&&c.f[x.id]);put(mkey(t.id,x.id+'~so'),c.f&&c.f[x.id+'~so'])}
  }
  M=load(T.cur);hist=[];sheet=null;saveT();bkMsg=L('✓ Restored.','✓ ফিরিয়ে আনা হয়েছে।');render();
}
function backupCard(){
  if(!signedIn())return '';
  return `<div class="card"><h3>💾 ${L('Backup and recovery','ব্যাকআপ ও রিকভারি')}</h3><small>${L('A copy is kept automatically for each of the last 7 days.','গত ৭ দিনের প্রতিদিনের একটি কপি নিজে থেকে রাখা হয়।')}</small>
  <div class="g g2">${btn(L('Back up now','এখনই ব্যাকআপ'),'bknow','blue')}${btn(L('See backups','ব্যাকআপ দেখুন'),'bklist')}</div>
  ${(bkList||[]).map(b=>`<div class="r"><span>${new Date(b.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${b.k==='manual'?' ✋':''}</span><button class="small" data-a="bkres:${b.k}">${del==='bk'+b.k?L('Tap again','আবার চাপুন'):L('Restore','ফিরিয়ে আনুন')}</button></div>`).join('')}
  <div class="gold">${bkMsg}</div></div>`;
}

/* ---- buttons and lists of this file ---- */
function tourneyClick(a,x,y){
  const own=['rtab','kogen','lggen','kodel','lgdel','rnr','rwo','rclr','rtb','rso','copypub','bknow','bklist','bkres'];
  if(!own.includes(a))return false;
  if(a==='rtab'){rtab=x;xmsg='';del=null;render();return true}
  if(a==='copypub'){const done_=()=>{const n=document.getElementById('copynote');if(n)n.textContent=L('Link copied.','লিংক কপি হয়েছে।')};
    try{navigator.clipboard.writeText(pageUrl()).then(done_,()=>{})}catch(e){}return true}
  if(!isAdmin())return true;
  const f=fixtures().find(v=>v.id===x);
  if(a==='kogen'){del=null;makeKnockout(perGroup)}
  else if(a==='lggen'){del=null;makeLeagueStage(perGroup)}
  else if(a==='kodel'||a==='lgdel'){if(del!==a){del=a;render();return true}del=null;deleteStage(a==='kodel'?v=>!!v.ko:v=>v.stage==='L');render()}
  else if(a==='bknow')backupNow();
  else if(a==='bklist')loadBackups();
  else if(a==='bkres'){if(del!=='bk'+x){del='bk'+x;render();return true}del=null;restore(x)}
  else if(a==='rso')startSuperOver(x);
  else if(f){
    if(a==='rnr'){f.nr=true;f.award=''}
    else if(a==='rwo'){f.award=y;f.nr=false}
    else if(a==='rclr'){f.nr=false;f.award=''}
    else if(a==='rtb')f.tb=y;
    saveFx(f);render();
  }
  return true;
}
function tourneyChange(e){
  const d=e.dataset;
  if(d.qn){perGroup=+e.value;return true}
  if(d.pom){if(!isAdmin())return true;const f=fixtures().find(v=>v.id===d.pom);if(f){const i=e.value.indexOf('|');f.pom=i<0?null:{team:e.value.slice(0,i),name:e.value.slice(i+1)};saveFx(f);render()}return true}
  if(d.slot!==undefined){if(fxDraft&&fxDraft.src)fxDraft.src[+d.slot]=e.value?JSON.parse(e.value):null;return true}
  return false;
}
/* dropdowns for a waiting place: a table position, an earlier winner or a named team */
function slotPicker(t,d,i){
  const list=fixtures(t),cur=JSON.stringify(d.src[i]||null),me=list.find(v=>v.id===d.id);
  const choices=[];
  for(const g of tableKeys(t,list))if(!(g==='L'&&me&&me.stage==='L')){
    const n=g==='L'?list.filter(v=>v.stage==='L').length+1:(t.teams||[]).filter(v=>!g||v.group===g).length;
    for(let pos=1;pos<=Math.min(n,8);pos++)choices.push({g,pos});
  }
  for(const f of list)if(f.ko&&me&&me.ko&&ROUND_ORDER[f.ko]<ROUND_ORDER[me.ko])choices.push({w:f.id});
  for(const v of t.teams||[])choices.push({t:v.id});
  return `<label>${L(i?'Team B':'Team A',i?'দল B':'দল A')}<select id="slot${i}" data-slot="${i}" ${me&&started_(me)?'disabled':''}><option value="">—</option>${choices.map(c=>`<option value="${esc(JSON.stringify(c))}" ${JSON.stringify(c)===cur?'selected':''}>${esc(slotName(t,c,list))}</option>`).join('')}</select></label>`;
}
