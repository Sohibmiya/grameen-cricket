/* the finished (or running) scorecard as a picture, to keep in the phone or to send */
const scButtons=()=>`<div class="g g2">${btn('💾 '+L('Save to phone','ফোনে সেভ করুন'),'x','blue').replace('data-a="x"','data-sc="save"')}${btn('📤 '+L('Share','শেয়ার'),'x').replace('data-a="x"','data-sc="share"')}</div>`;
function scPicture(){
  const W=1080,P=40,rows=[];
  const add=(h,draw)=>rows.push({h,draw});
  let g;
  const text=(t,x,y,size,color='#fff',align='left',bold=true,max)=>{g.font=(bold?'700 ':'400 ')+size+'px sans-serif';g.fillStyle=color;g.textAlign=align;g.fillText(plain(t),x,y,max)};
  const band=(y,h,color)=>{g.fillStyle=color;g.fillRect(P,y,W-2*P,h)};
  /* long lines are broken between words */
  const wrap=(s,size,color)=>{
    const m=document.createElement('canvas').getContext('2d');m.font='400 '+size+'px sans-serif';
    let line='';const out=[];
    for(const w of plain(s).split(' ')){const t=line?line+' '+w:w;if(line&&m.measureText(t).width>W-2*P-30){out.push(line);line=w}else line=t}
    if(line)out.push(line);
    for(const l of out)add(size+14,y=>text(l,P+15,y+size,size,color,'left',false));
  };
  add(76,y=>text('GRAMEEN CRICKET',W/2,y+52,46,'#ffd23a','center'));
  add(44,y=>text(tourName(tour()),W/2,y+30,28,'#a9bbe0','center',false,W-2*P));
  add(64,y=>text(tname(0)+'  VS  '+tname(1),W/2,y+44,40,'#fff','center',true,W-2*P));
  const res=result();
  if(res)add(76,y=>{band(y+6,62,'#ffd23a');text(res,W/2,y+49,36,'#06142f','center',true,W-2*P-20)});
  const table=(head,cols,body)=>{
    add(52,y=>{band(y,48,'#0b3b9e');head.forEach((h,i)=>text(h,cols[i],y+34,28,'#ffd23a',i?'right':'left'))});
    body.forEach(r=>add(r.sub?84:54,y=>{
      r.c.forEach((v,i)=>text(String(v),cols[i],y+36,30,'#fff',i?'right':'left',i<2,i?undefined:cols[1]-cols[0]-90));
      if(r.sub)text(r.sub,cols[0],y+68,23,'#a9bbe0','left',false,W-2*P-30);
      band(y+(r.sub?82:52),1,'#24457f');
    }));
  };
  for(const I of M.inns){
    const e=I.ex,ex=e.wd+e.nb+e.b+e.lb+(e.pen||0),L_=P+15,R=W-P-15;
    add(24,()=>{});
    add(72,y=>{band(y,68,'#12306b');text(tname(I.bat),L_,y+46,36,'#fff','left',true,620);text(I.runs+'/'+I.wk+'  ('+ov(I.legal)+')',R,y+46,36,'#ffd23a','right')});
    table([L('Batter','ব্যাটার'),L('R','রান'),L('B','বল'),'4','6','SR'],[L_,610,710,800,890,R],I.order.map(i=>{const b=I.bats[i];
      return {c:[pname(I.bat,i),b.r,b.b,b.f,b.x,b.b?(b.r*100/b.b).toFixed(0):'-'],sub:b.how?howText(I,b.how):b.ret?how('rethurt'):L('not out','নট আউট')}}));
    wrap(L('Extras','অতিরিক্ত')+' '+ex+' ('+L('wd','ওয়াইড')+' '+e.wd+', '+L('nb','নো বল')+' '+e.nb+', '+L('b','বাই')+' '+e.b+', '+L('lb','লেগ বাই')+' '+e.lb+(e.pen?', '+L('pen','পেনাল্টি')+' '+e.pen:'')+')',26,'#a9bbe0');
    table([L('Bowler','বোলার'),L('O','ওভার'),L('M','মেডেন'),L('R','রান'),L('W','উইকেট'),L('Econ','ইকো')],[L_,610,710,800,890,R],I.bo.map(i=>{const b=I.bowl[i];
      return {c:[pname(1-I.bat,i),ov(b.b),b.m,b.r,b.w,b.b?(b.r*6/b.b).toFixed(1):'-']}}));
    if(I.fow.length)wrap(L('Fall of wickets','উইকেট পতন')+': '+I.fow.map(x=>fowText(I,x)).join(', '),26,'#a9bbe0');
  }
  const c=document.createElement('canvas');c.width=W;c.height=rows.reduce((s,r)=>s+r.h,0)+2*P;
  g=c.getContext('2d');g.fillStyle='#06142f';g.fillRect(0,0,c.width,c.height);
  let y=P;for(const r of rows){r.draw(y);y+=r.h}
  return c;
}
/* every match of the open tournament, one picture for each */
const scAllButtons=()=>`<div class="g g2">${btn('💾 '+L('Save all','সব সেভ করুন'),'x','blue').replace('data-a="x"','data-sc="saveall"')}${btn('📤 '+L('Share all','সব শেয়ার'),'x').replace('data-a="x"','data-sc="shareall"')}</div>`;
const scFile=(m,no)=>new Promise(done=>withM(m,()=>{
  const name=((no?no+' ':'')+'scorecard '+plain(tname(0))+' vs '+plain(tname(1))).replace(/[^\p{L}\p{M}\p{N} _-]/gu,'')+'.png';
  scPicture().toBlob(blob=>done(blob&&new File([blob],name,{type:'image/png'})),'image/png');
}));
const scDownload=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
let scBusy=false;
document.addEventListener('click',async e=>{
  const el=e.target.closest&&e.target.closest('[data-sc]');if(!el||scBusy)return;
  const kind=el.dataset.sc,all=kind.endsWith('all'),list=matchesOf(tour()).filter(v=>v.m.inns.length);
  /* an old match opened from the list is not the one being scored */
  const old=tab==='sc'?list.find(v=>v.fx===(panelId||'')):null;
  const chosen=all?list.map((v,i)=>[v.m,i+1]):[[old?old.m:M,0]];
  if(!chosen.length||!chosen[0][0].inns.length)return;
  scBusy=true;
  try{
    const files=[];
    for(const [m,no] of chosen){const f=await scFile(m,no);if(!f)throw 0;files.push(f)}
    if(kind.startsWith('share')&&navigator.canShare&&navigator.canShare({files})){
      try{await navigator.share({files});return}catch(err){if(err.name==='AbortError')return}
    }
    /* a short gap, or the phone keeps only the last of several files */
    for(const f of files){scDownload(f);if(all)await new Promise(r=>setTimeout(r,600))}
  }catch(err){alert('ছবি বানানো যায়নি / Could not make the picture')}
  finally{scBusy=false}
});
