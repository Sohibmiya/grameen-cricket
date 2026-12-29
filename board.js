/* The TV-style scoreboard drawn over the video. Shared by the broadcast screen and the admin preview. */
(()=>{
const css=`
.gc-host{container-type:size;overflow:hidden;font-family:"Roboto Condensed","Roboto",system-ui,sans-serif;color:#fff;line-height:1.2}
.gc{position:absolute;inset:0;font-size:min(1.55cqw,2.75cqh);--k:1}
.gc.small{--k:.85}.gc.large{--k:1.15}
.gc-bar{position:absolute;left:50%;bottom:2.5%;transform:translateX(-50%);width:calc(86% * var(--k));max-width:98%;font-size:calc(1em * var(--k));filter:drop-shadow(0 0 .5em #0009)}
.gc.top .gc-bar{top:2.5%;bottom:auto}
.gc-r1{display:grid;grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr);align-items:stretch;height:2.7em;background:linear-gradient(#12301d,#030a06);border:.12em solid #f2b90c;border-radius:1.4em 1.4em .3em .3em;box-shadow:0 0 .7em #f2b90c66}
.gc-team{display:flex;align-items:center;gap:.5em;min-width:0;padding:0 .5em;font-weight:800;font-style:italic;text-transform:uppercase}
.gc-team span{font-size:1.2em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;padding-right:.15em}
.gc-team.a{background:linear-gradient(90deg,#0f6b33,#0b3d20 60%,transparent);border-radius:1.3em 0 0 0}
.gc-team.b{justify-content:flex-end;text-align:right;background:linear-gradient(270deg,#173f9e,#0b1f55 60%,transparent);border-radius:0 1.3em 0 0}
.gc-logo{width:2.5em;height:2.5em;flex:none;border-radius:50%;object-fit:cover;background:#fff;border:.12em solid #f2b90c}
.gc-score{margin-top:-.45em;padding:0 1em;display:flex;align-items:center;font-size:1em;background:linear-gradient(#16813c,#063818);border:.15em solid #ffd23a;border-radius:.6em;box-shadow:0 0 .8em #ffd23a77;white-space:nowrap}
.gc-score b{font-size:2.1em;font-variant-numeric:tabular-nums}
.gc-ov{align-self:center;margin:0 .4em;padding:.2em .7em;background:linear-gradient(#ffdc4a,#e5a900);color:#111;border-radius:.4em;font-weight:800;white-space:nowrap}
.gc-r2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.15fr) auto;margin:0 .7em;background:linear-gradient(#0b1a3c,#02060f);border:.1em solid #c8960a;border-top:0;font-size:1em}
.gc-cell{display:flex;align-items:center;justify-content:center;gap:.4em;min-width:0;padding:.3em .5em;border-right:.08em solid #ffffff33;white-space:nowrap}
.gc-cell .n{overflow:hidden;text-overflow:ellipsis;min-width:0;font-weight:700}
.gc-cell b{color:#ffd23a;font-size:1.15em;font-variant-numeric:tabular-nums}
.gc-cell small{font-size:.85em;color:#dfe6f5}
.gc-balls{display:flex;align-items:center;gap:.25em;padding:.25em .7em}
.gc-ball{min-width:1.6em;height:1.6em;padding:0 .2em;box-sizing:border-box;border-radius:1em;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.95em;background:#178a35;white-space:nowrap}
.gc-ball.z{background:#3a465c}.gc-ball.f{background:#1667e0}.gc-ball.s{background:#f2b90c;color:#111}.gc-ball.w{background:#d81f2a}.gc-ball.x{background:#c96a08}
.gc-r3{display:flex;justify-content:center;align-items:center;gap:.9em;margin:0 3.5em;padding:.22em .8em;background:linear-gradient(#10532a,#05230f);border:.1em solid #2fbf55;border-top:0;border-radius:0 0 1.2em 1.2em;font-weight:700;white-space:nowrap;text-transform:uppercase;font-size:.95em;min-width:0}
.gc-r3 b{color:#ffd23a}
.gc-r3 .t{overflow:hidden;text-overflow:ellipsis;min-width:0}
.gc-brand{color:#6dff6a;font-style:italic;font-weight:800;border-left:.1em solid #ffffff55;padding-left:.9em}
.gc.compact .gc-r3{display:none}
.gc.compact .gc-r2{border-radius:0 0 .8em .8em}
.gc-mark{position:absolute;top:3%;left:2%;display:flex;align-items:center;gap:.4em;padding:.25em .9em .25em .4em;background:linear-gradient(120deg,#0b4a24,#04130a);border:.12em solid #2fbf55;border-radius:.7em 1.6em .7em 1.6em;font-weight:900;font-style:italic;font-size:1.15em;line-height:1.05}
.gc-mark svg{width:2.7em;height:2.7em}.gc-mark b{display:block;color:#ffd23a}
.gc-live{position:absolute;top:3%;right:2%;text-align:right;font-weight:800}
.gc-live b{display:inline-block;background:#e0141c;border-radius:.35em;padding:.15em .7em;font-size:1.35em}
.gc-live small{display:block;margin-top:.25em;background:#000a;border-radius:.3em;padding:.1em .5em;font-size:.95em}
.gc.top .gc-mark,.gc.top .gc-live{top:auto;bottom:3%}
.gc.anim .gc-score.hit{animation:gc-hit .9s ease-out}
.gc.anim .gc-ball.new{animation:gc-pop .6s ease-out}
.gc.anim .gc-bar.in{animation:gc-in .6s ease-out}
.gc.anim .gc-live b{animation:gc-blink 1.6s infinite}
@keyframes gc-hit{30%{box-shadow:0 0 2em #ffd23a;filter:brightness(1.6);scale:1.12}}
@keyframes gc-pop{0%{scale:0}70%{scale:1.3}}
@keyframes gc-in{from{translate:0 3em;opacity:0}}
@keyframes gc-blink{50%{opacity:.55}}
.gc-splash{position:absolute;left:50%;top:42%;translate:-50% -50%;min-width:42%;max-width:92%;text-align:center;padding:.6em 2em .8em;border-radius:1.2em;border:.25em solid #ffd23a;background:linear-gradient(#0f6b33,#04130a);box-shadow:0 0 2em #000b}
.gc-splash b{display:block;font-size:4.6em;font-style:italic;font-weight:900;line-height:1.05;letter-spacing:.04em;white-space:nowrap}
.gc-splash span{display:block;font-size:1.7em;font-weight:800;overflow-wrap:anywhere}.gc-splash small{display:block;font-size:1.25em;color:#ffe58a;overflow-wrap:anywhere}
.gc-splash.k4{background:linear-gradient(#1f6fe0,#071a44)}
.gc-splash.k6{background:linear-gradient(#ffdc4a,#b57900);border-color:#fff;color:#111}.gc-splash.k6 small{color:#111}
.gc-splash.kout{background:linear-gradient(#e3242f,#4a0509);border-color:#fff}
.gc.anim .gc-splash{animation:gc-splash 4s both;animation-delay:var(--from)}
@keyframes gc-splash{0%{scale:.2;opacity:0}10%{scale:1.12;opacity:1}16%,90%{scale:1;opacity:1}100%{scale:.9;opacity:0}}
.gc-full{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6em;padding:3%;box-sizing:border-box;text-align:center;background:radial-gradient(circle at 50% 0,#12401f,#04102a 55%,#02060f);font-size:min(2cqw,3.4cqh)}
.gc-full .head{font-size:1.5em;font-weight:900;letter-spacing:.3em;color:#ffd23a;text-transform:uppercase}
.gc-full .vs{display:flex;align-items:center;justify-content:center;gap:2em;width:100%}
.gc-full .side{display:flex;flex-direction:column;align-items:center;gap:.5em;flex:1;min-width:0;font-size:2.2em;font-weight:900;font-style:italic;overflow-wrap:anywhere}
.gc-full .gc-logo{width:4em;height:4em}
.gc-full .line{font-size:2em;font-weight:800;padding:.3em 1.2em;border:.1em solid #ffd23a;border-radius:2em;background:#0b1f4e;max-width:100%;overflow-wrap:anywhere}
.gc-full .huge{font-size:9em;line-height:1;font-weight:900;color:#ffd23a;text-shadow:0 0 .3em #ffd23a66}
.gc-full .name{display:flex;align-items:center;gap:.6em;font-size:2.4em;font-weight:900;font-style:italic;max-width:100%;overflow-wrap:anywhere}
.gc-full .name .gc-logo{width:1.8em;height:1.8em}.gc-full .sub{font-size:1.4em;color:#cfe0ff}
.gc-full.card{justify-content:flex-start;gap:.5em;padding:2.5%;font-size:min(1.85cqw,calc(96cqh / (var(--rows) * 1.8 + 11)))}
.gc-full.card header{display:flex;align-items:center;gap:.7em;width:100%;padding:.4em .8em;box-sizing:border-box;background:linear-gradient(90deg,#0f6b33,#173f9e);border:.12em solid #ffd23a;border-radius:.8em;font-weight:900;font-size:1.7em;text-align:left}
.gc-full.card header .gc-logo{width:1.7em;height:1.7em}.gc-full.card header span{flex:1;min-width:0;overflow-wrap:anywhere;font-style:italic}.gc-full.card header b{color:#ffd23a;white-space:nowrap}.gc-full.card header small{white-space:nowrap;font-size:.65em}
.gc-full .cols{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:1em;width:100%;align-items:start}
.gc-full table{width:100%;border-collapse:collapse;table-layout:fixed;background:#06153acc;font-variant-numeric:tabular-nums}
.gc-full th{color:#ffd23a;font-size:.85em;text-align:right;padding:.3em .4em;border-bottom:.12em solid #ffd23a}
.gc-full td{text-align:right;padding:.22em .4em;border-bottom:.06em solid #ffffff22;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}
.gc-full th:first-child,.gc-full td:first-child{text-align:left;width:37%;font-weight:700}
.gc-full .batting th:nth-child(2),.gc-full .batting td:nth-child(2){text-align:left;width:34%;color:#b9cbee;font-size:.85em}
.gc-full .bowling th:first-child,.gc-full .bowling td:first-child{width:46%}
.gc-full .extra{margin-top:.5em;text-align:left;color:#cfe0ff}
.gc.anim .gc-full.in{animation:gc-fade .6s ease-out}
@keyframes gc-fade{from{opacity:0;scale:1.06}}
@container (max-aspect-ratio:1/1){.gc-full{font-size:3cqw}.gc-full.card{font-size:2.3cqw}.gc-full .cols{grid-template-columns:minmax(0,1fr)}}
@container (max-aspect-ratio:1/1){.gc{font-size:2.3cqw}.gc-bar{width:98%}.gc-r3{margin:0 1em}}
`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
const css2=`
/* the camera page has its own .head box; the TV screens must not borrow it */
.gc-full:not(.card) .head{display:block;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.gc-full .vs>b{font-size:2.4em;color:#ffd23a;font-style:italic}
.gc-full .logo-big{width:7em!important;height:7em!important;border:.3em solid #ffd23a;box-shadow:0 0 1.5em #ffd23a88}
.gc-full .title{font-size:3.6em;font-weight:900;font-style:italic;line-height:1.1;max-width:100%;overflow-wrap:anywhere;background:linear-gradient(#fff6c2,#ffd23a 55%,#e59a00);-webkit-background-clip:text;background-clip:text;color:transparent}
.gc-full.win{background:radial-gradient(circle at 50% 35%,#5a3c00,#0b1f4e 55%,#02060f)}
.gc-full.win .cup{font-size:4em;line-height:1}
.gc-full.win .head{font-size:2em}
.gc-full.win>:not(.confetti){position:relative}
.confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.confetti i{position:absolute;top:-8%;width:.7em;height:1.3em;border-radius:.15em;animation:gc-fall linear infinite}
@keyframes gc-fall{to{transform:translateY(62em) rotate(720deg)}}
.gc-full.lists,.gc-full.table{justify-content:flex-start;gap:.7em;padding:2.5%;font-size:min(1.9cqw,calc(94cqh / (var(--rows) * 1.75 + 9)))}
.gc-full.table{justify-content:center;font-size:min(2.7cqw,calc(92cqh / (var(--rows) * 1.75 + 9)))}
.gc-lists{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2em;width:100%}
.gc-lists h4,.gc-table h4{margin:0;display:flex;align-items:center;justify-content:center;gap:.6em;padding:.35em .6em;font-size:1.35em;font-style:italic;background:linear-gradient(90deg,#0f6b33,#173f9e);border:.1em solid #ffd23a;border-radius:.6em;overflow-wrap:anywhere}
.gc-lists ol{margin:.4em 0 0;padding:0;list-style:none;counter-reset:n;text-align:left}
.gc-lists li{counter-increment:n;display:flex;gap:.6em;padding:.18em .5em;border-bottom:.06em solid #ffffff22;background:#06153acc;font-weight:700;white-space:nowrap;overflow:hidden;line-height:1.35}
.gc-lists li::before{content:counter(n);color:#ffd23a;min-width:1.4em;text-align:right}
.gc-table{display:grid;gap:1em;width:100%;align-items:start;grid-template-columns:minmax(0,1fr)}
.gc-table.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.gc-table table{margin-top:.3em}
.gc-table th:first-child,.gc-table td:first-child{width:40%}
.gc-table.best th:nth-child(2),.gc-table.best td:nth-child(2){width:36%;text-align:left;color:#b9cbee}
.gc-full.ad{background:radial-gradient(circle at 50% 0,#2b2150,#02060f 70%)}
.gc-full.ad .art{max-width:92%;max-height:62%;min-height:0;object-fit:contain;border-radius:1em;border:.2em solid #ffd23a;background:#fff}
.gc-full.ad .tag{font-size:1.1em;letter-spacing:.3em;color:#cfe0ff}
.gc-strip{position:absolute;left:50%;translate:-50% 0;bottom:calc(2.5% + 8.2em);display:flex;align-items:center;gap:.7em;max-width:72%;padding:.45em 1.1em .45em .5em;border-radius:1em;border:.15em solid #ffd23a;background:linear-gradient(120deg,#3a2a05,#0b2a6b 75%);box-shadow:0 0 1em #000a}
.gc-strip img{width:3.4em;height:3.4em;border-radius:.6em;object-fit:cover;background:#fff;flex:none}
.gc-strip b{display:block;font-size:1.35em;color:#ffd23a;line-height:1.15;overflow-wrap:anywhere}.gc-strip span{display:block;overflow-wrap:anywhere}
.gc-strip.low{bottom:3%}.gc.top .gc-strip{bottom:3%;left:50%}
.gc.anim .gc-strip.in{animation:gc-in .6s ease-out}
.gc-video{position:absolute;left:25%;top:36%;width:50%;text-align:center;padding:1em;border-radius:1em;background:#000c;border:.15em solid #ffd23a;font-size:1.5em;font-weight:800}
@container (max-aspect-ratio:1/1){.gc-full.lists,.gc-full.table{font-size:2.3cqw}.gc-table.two{grid-template-columns:minmax(0,1fr)}}
`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css2}));
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MARK=`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 44C2 24 16 6 34 6" fill="none" stroke="#e3141c" stroke-width="4" stroke-linecap="round"/><path d="M52 16c6 20-8 38-26 38" fill="none" stroke="#3fe02c" stroke-width="4" stroke-linecap="round"/><g fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="18" r="5" stroke="none"/><path d="M27 26l4 11-9 12M31 37l10 5 1 8M28 27l9 3" fill="none" stroke-width="5"/><path d="M37 29l11-17" fill="none" stroke-width="4"/></g></svg>`;
const shield=name=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#0c2a63"/><text x="20" y="28" font-size="22" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${esc([...String(name||'?')][0])}</text></svg>`);
const pics={};
function loadPics(el,db){
  el.querySelectorAll('img[data-id]').forEach(img=>{
    const id=img.dataset.id;if(!/^i[a-z0-9]+$/.test(id)||!db)return;
    pics[id]=pics[id]||fetch(`${db}/live/${id}.json`).then(r=>r.json()).catch(()=>{delete pics[id]});
    pics[id].then(v=>{if(typeof v==='string'&&v.startsWith('data:image/'))img.src=v;else delete pics[id]});
  });
}
const kind=l=>/ W$/.test(l)?'w':/^(Wd|Nb)/.test(l)?'x':l==='0'?'z':l==='4'?'f':l==='6'?'s':'';
/* the screens added later; every text from the database is escaped */
function screen(tv,cls,img){
  const head=tv.head?`<div class="head">${esc(tv.head)}</div>`:'';
  const art=(id,name,c)=>/^i[a-z0-9]+$/.test(id||'')?img(id,name,c):'';
  if(tv.type==='win'){
    const colors=['#ffd23a','#3fe06b','#3aa0ff','#ff5fa2','#fff','#ff7a2f'];
    const party=tv.party?`<div class="confetti">${Array.from({length:40},(_,i)=>`<i style="left:${(i*37)%100}%;background:${colors[i%6]};animation-duration:${3+(i%5)*.7}s;animation-delay:-${(i%9)*.6}s"></i>`).join('')}</div>`:'';
    return `<div class="gc-full win${cls}">${party}<div class="cup">🏆</div>${head}${tv.party?img(tv.logo,tv.name,'gc-logo logo-big'):''}<div class="title">${esc(tv.name)}</div><div class="line">${esc(tv.line)}</div><div class="sub">${esc(tv.sub)}</div></div>`;
  }
  if(tv.type==='lists'){
    const rows=Math.max(6,...tv.cols.map(c=>c.rows.length));
    return `<div class="gc-full lists${cls}" style="--rows:${rows}">${head}<div class="gc-lists">${tv.cols.map(c=>`<div><h4>${art(c.logo,c.title,'gc-logo')}<span>${esc(c.title)}</span></h4><ol>${c.rows.map(n=>`<li>${esc(n)}</li>`).join('')}</ol></div>`).join('')}</div></div>`;
  }
  if(tv.type==='table'){
    const two=tv.tables.length>1,best=tv.k==='top';
    const rows=Math.max(5,two&&tv.tables.length>2?tv.tables.reduce((n,t)=>Math.max(n,t.rows.length),0)*2+3:tv.tables.reduce((n,t)=>Math.max(n,t.rows.length),0));
    const tr=(c,t)=>`<tr>${c.map(v=>`<${t}>${esc(v)}</${t}>`).join('')}</tr>`;
    return `<div class="gc-full table${cls}" style="--rows:${rows}">${head}<div class="gc-table${two?' two':''}${best?' best':''}">${tv.tables.map(t=>`<div>${t.title?`<h4>${esc(t.title)}</h4>`:''}<table>${tr(t.cols,'th')}${t.rows.map(r=>tr(r,'td')).join('')}</table></div>`).join('')}</div></div>`;
  }
  if(tv.type==='versus')return `<div class="gc-full${cls}">${head}<div class="vs">${tv.teams.map(t=>`<div class="side">${img(t.logo,t.n,'gc-logo')}<span>${esc(t.n)}</span></div>`).join(`<b>${esc(tv.vs)}</b>`)}</div><div class="line">${esc(tv.line)}</div>${tv.sub?`<div class="sub">${esc(tv.sub)}</div>`:''}</div>`;
  if(tv.type==='ad')return `<div class="gc-full ad${cls}">${/^i[a-z0-9]+$/.test(tv.img||'')?`<img class="art" alt="" src="${shield(tv.name)}" data-id="${esc(tv.img)}">`:'<div class="huge">📢</div>'}<div class="title">${esc(tv.name)}</div>${tv.text?`<div class="line">${esc(tv.text)}</div>`:''}</div>`;
  return `<div class="gc-full${cls}">${head}${art(tv.photo,tv.name||'?','gc-logo logo-big')}${tv.big?`<div class="huge">${esc(tv.big)}</div>`:''}${tv.name?`<div class="title">${esc(tv.name)}</div>`:''}${tv.line?`<div class="line">${esc(tv.line)}</div>`:''}<div class="sub">${esc(tv.sub)}</div></div>`;
}
function draw(el,d,db){
  el.classList.add('gc-host');
  const ui=Object.assign({show:true,anim:true,pos:'bottom',size:'medium',compact:false},d&&d.ui);
  const o=d&&d.o,was=el._was||{};
  /* a new four, six or wicket is announced once; reconnecting or undoing does not repeat it */
  const ev=o&&o.ev;
  if(o){
    if(el._seen!==undefined&&ev&&ev.id>el._seen&&ui.big){
      el._splash={id:ev.id,at:Date.now()};
      clearTimeout(el._timer);el._timer=setTimeout(()=>{el._splash=null;el.querySelector('.gc-splash')?.remove()},4000);
    }
    el._seen=Math.max(el._seen||0,ev?ev.id:0);
  }
  let splash='';
  if(el._splash&&ui.big&&ev&&ev.id===el._splash.id)
    splash=`<div class="gc-splash k${esc(ev.k)}" style="--from:-${Date.now()-el._splash.at}ms"><b>${ev.k==='4'?'FOUR!':ev.k==='6'?'SIX!':'OUT!'}</b><span>${esc(ev.n)}${ev.k==='out'?` &nbsp;${+ev.r} (${+ev.b})`:''}</span>${ev.how?`<small>${esc(ev.how)}</small>`:''}</div>`;
  else el._splash=null;
  const img=(id,name,cls)=>`<img class="${cls}" alt="" src="${shield(name)}" data-id="${esc(id||'')}">`;
  let bar='';
  if(o&&ui.show){
    const balls=o.balls||[],seq=o.n||0,hit=was.score!==undefined&&was.score!==o.runs+'/'+o.wk;
    const man=(m,star)=>`<div class="gc-cell">${m&&star&&d.photo?img(d.photo,m.n,'gc-logo').replace('class="gc-logo"','class="gc-logo" style="width:1.6em;height:1.6em"'):''}${m?`<span class="n">${esc(m.n)}${star?' *':''}</span><b>${+m.r}</b><small>(${+m.b})</small>`:'<span class="n">—</span>'}</div>`;
    bar=`<div class="gc-bar${was.shown?'':' in'}">
    <div class="gc-r1"><div class="gc-team a">${img(d.logo,o.bat,'gc-logo')}<span>${esc(o.bat)}</span></div>
      <div class="gc-score${hit?' hit':''}"><b>${+o.runs} / ${+o.wk}</b></div><div class="gc-ov">${esc(o.ov)} / ${+o.max} ${esc(o.T.overs)}</div>
      <div class="gc-team b"><span>${esc(o.bowl)}</span>${img(o.bl,o.bowl,'gc-logo')}</div></div>
    <div class="gc-r2">${man(o.s,true)}${man(o.ns,false)}
      <div class="gc-cell">${o.bw?`<span class="n">${esc(o.bw.n)}</span><b>${esc(o.bw.f)}</b>`:'<span class="n">—</span>'}</div>
      <div class="gc-balls">${balls.map((l,i)=>`<span class="gc-ball ${kind(l)}${i===balls.length-1&&was.seq!==undefined&&seq!==was.seq?' new':''}">${esc(l==='0 W'?'W':l)}</span>`).join('')}</div></div>
    <div class="gc-r3">${o.target?`<span>${esc(o.T.target)}: <b>${+o.target}</b></span>`+(o.note?`<span class="t">${esc(o.note)}</span>`:`<span>${esc(o.T.need)} <b>${+o.need}</b> ${esc(o.T.from)} <b>${+o.left}</b> ${esc(o.T.balls)}</span>`):`<span>${esc(o.T.rr)}: <b>${esc(o.rr)}</b></span>${o.note?`<span class="t">${esc(o.note)}</span>`:''}`}<span class="gc-brand">GRAMEEN CRICKET</span></div></div>`;
    el._was={score:o.runs+'/'+o.wk,seq,shown:true};
  }else el._was={};
  /* a big screen picked by the scorer covers the video until it is closed or the next ball */
  let tv=d&&d.tv,full='',video='';
  /* a video advert plays on the live phone itself; only the admin's small preview names it */
  if(tv&&tv.type==='video'){if(el.id==='pv')video=`<div class="gc-video">🎬 ${esc(tv.label)}</div>`;tv=null}
  if(tv){
    const cls=el._tv!==tv.k?' in':'',side=(n,logo)=>`${img(logo,n,'gc-logo')}<span>${esc(n)}</span>`;
    if(tv.type)full=screen(tv,cls,img);
    else if(tv.k==='toss')full=`<div class="gc-full${cls}"><div class="head">🪙 ${esc(tv.head)}</div><div class="vs">${tv.teams.map(t=>`<div class="side">${side(t.n,t.logo)}</div>`).join(`<b>${esc(tv.vs)}</b>`)}</div><div class="line">${esc(tv.line)}</div></div>`;
    else if(tv.k==='target')full=`<div class="gc-full${cls}"><div class="head">🎯 ${esc(tv.head)}</div><div class="name">${side(tv.team,tv.logo)}</div><div class="huge">${+tv.target}</div><div class="line">${esc(tv.line)}</div><div class="sub">${esc(tv.sub)}</div></div>`;
    else{
      const T=tv.T,bat=tv.bat||[],bowl=tv.bowl||[],tr=(c,t='td')=>`<tr>${c.map(v=>`<${t}>${esc(v)}</${t}>`).join('')}</tr>`;
      full=`<div class="gc-full card${cls}" style="--rows:${Math.max(bat.length,bowl.length,6)}"><header>${img(tv.logo,tv.team,'gc-logo')}<span>${esc(tv.team)}</span><b>${esc(tv.total)}</b><small>${esc(tv.ov)} ${esc(T.overs)}</small></header>
      <div class="cols"><div><table class="batting">${tr([T.bat,'',T.r,T.b,'4','6'],'th')}${bat.map(p=>tr([p.n,p.how,p.r,p.b,p.f,p.x])).join('')}</table><div class="extra">${esc(T.extras)}: ${esc(tv.extras)}</div></div>
      <table class="bowling">${tr([T.bowler,T.o,T.m,T.r,T.w],'th')}${bowl.map(p=>tr([p.n,p.o,p.m,p.r,p.w])).join('')}</table></div></div>`;
    }
    bar='';splash='';
  }
  el._tv=tv?tv.k:null;
  /* a small advert stays over the game, clear of the score */
  const ad=!tv&&d&&d.banner;let strip='';
  if(ad){strip=`<div class="gc-strip${bar?'':' low'}${el._ad===ad.name?'':' in'}">${ad.img?`<img alt="" src="${shield(ad.name)}" data-id="${esc(ad.img)}">`:''}<div><b>${esc(ad.name)}</b>${ad.text?`<span>${esc(ad.text)}</span>`:''}</div></div>`}
  el._ad=ad?ad.name:null;
  /* the same big screen is not drawn again, so its pictures and confetti do not restart with every update */
  const same=tv&&el._full===JSON.stringify(tv)+JSON.stringify(ui);
  el._full=tv?JSON.stringify(tv)+JSON.stringify(ui):null;
  if(same)return;
  el.innerHTML=`<div class="gc ${ui.size==='small'||ui.size==='large'?ui.size:''}${ui.pos==='top'?' top':''}${ui.compact?' compact':''}${ui.anim?' anim':''}">
    <div class="gc-mark" id="${el.id}_mark">${MARK}<span>GRAMEEN<b>CRICKET</b></span></div><div class="gc-live"><b>● LIVE</b><small>Facebook Live</small></div>${bar}${strip}${splash}${video}${full}</div>`;
  loadPics(el,db);
}
window.Board={draw};
})();
