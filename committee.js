/* the organising committee of one tournament: listed on its page, edited there, and shown on the live screen.
   Kept in the tournament's own information (info.committee), so it travels with it to the other phones. */
const CM_MAX=20;
const CM_POSTS=[['Chief adviser','প্রধান উপদেষ্টা'],['Chief patron','প্রধান পৃষ্ঠপোষক'],['President','সভাপতি'],['Vice president','সহ-সভাপতি'],
  ['General secretary','সাধারণ সম্পাদক'],['Joint secretary','যুগ্ম সম্পাদক'],['Organising secretary','সাংগঠনিক সম্পাদক'],['Treasurer','কোষাধ্যক্ষ'],
  ['Sports secretary','ক্রীড়া সম্পাদক'],['Publicity secretary','প্রচার সম্পাদক']];
let cmEd=null,cmNote='';
const cmOf=t=>(info(t).committee||[]).filter(m=>m&&String(m.name||'').trim());
function cmSection(t){
  const css=`<style>.cm-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center;padding:7px 0;border-top:1px solid #ffffff14;overflow-wrap:anywhere}
  .cm-row .pic{width:40px;height:40px;border-radius:50%;object-fit:cover;display:grid;place-items:center}.cm-row small{display:block;color:#ffd23f}
  .cm-ed{display:grid;gap:6px;padding:10px 0;border-top:1px solid #ffffff1f}.cm-ed input{margin:0}.cm-ed .filebtn{margin:0}</style>`;
  const head=`<h3>👥 ${L('Organising committee','পরিচালনা কমিটি')}</h3>`;
  if(cmEd&&cmEd.id===t.id&&isAdmin())return `${css}<div class="card" id="cmbox">${head}
    <small>${L('Only the posts with a name are shown.','যে পদে নাম দেবেন, শুধু সেটাই দেখাবে।')}</small>
    ${cmEd.rows.map((m,i)=>`<div class="cm-ed"><input id="cm_p${i}" data-cm="${i}:post" maxlength="40" value="${esc(m.post)}" placeholder="${L('Post','পদের নাম')}">
      <input id="cm_n${i}" data-cm="${i}:name" maxlength="40" value="${esc(m.name)}" placeholder="${L('Name','নাম')}">
      <label class="filebtn">${m.photo?'✓ '+L('Photo added. Change','ছবি আছে। বদলান'):'📷 '+L('Photo (optional)','ছবি (না দিলেও হবে)')}<input type="file" accept="image/*" data-cmf="${i}" hidden></label></div>`).join('')}
    ${cmEd.rows.length<CM_MAX?btn('➕ '+L('New post','নতুন পদ'),'cmadd','blue'):''}
    ${cmNote?`<div class="gold">${cmNote}</div>`:''}
    <div class="g g2">${btn(L('Save','সেভ করুন'),'cmsave','main')}${btn(L('Cancel','বাতিল'),'cmcancel')}</div></div>`;
  const list=cmOf(t),on=curTv()==='committee';
  if(!list.length&&!isAdmin())return '';
  return `${css}<div class="card" id="cmbox">${head}
    ${list.map(m=>`<div class="cm-row">${m.photo?pic(m.photo,'👤'):'<span class="pic">👤</span>'}<div><small>${esc(m.post)}</small><b>${esc(m.name)}</b></div></div>`).join('')
      ||`<small>${L('No names yet. Press Edit.','এখনো কোনো নাম নেই। এডিট চাপুন।')}</small>`}
    ${isAdmin()?`<div class="g g2">${btn('✏️ '+L('Edit','এডিট'),'cmedit:'+t.id,'blue')}${list.length?btn(on?'✖ '+L('Take off the screen','স্ক্রিন থেকে সরান'):'📺 '+L('Show on screen','স্ক্রিনে দেখান'),'cmshow',on?'red':'main'):''}</div>`:''}</div>`;
}
function cmClick(a,x){
  if(!/^cm/.test(a))return false;
  if(!isAdmin())return true;
  if(a==='cmedit'){
    const t=T.list.find(v=>v.id===(x||''));if(!t)return true;
    const kept=info(t).committee;
    cmEd={id:t.id,rows:(kept&&kept.length?kept:CM_POSTS.map(p=>({post:L(...p),name:'',photo:''}))).map(m=>Object.assign({},m))};cmNote='';
  }
  if(a==='cmcancel')cmEd=null;
  if(a==='cmadd'&&cmEd&&cmEd.rows.length<CM_MAX)cmEd.rows.push({post:'',name:'',photo:''});
  if(a==='cmsave'&&cmEd){
    const t=T.list.find(v=>v.id===cmEd.id);
    if(t){
      const committee=cmEd.rows.map(m=>({post:m.post.trim().slice(0,40),name:m.name.trim().slice(0,40),photo:m.photo||''})).filter(m=>m.post||m.name).slice(0,CM_MAX);
      t.info=Object.assign(info(t),{committee});t.infoAt=Date.now();saveT();push();
    }
    cmEd=null;
  }
  if(a==='cmshow'){showTv('committee');return true}
  render();return true;
}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.cm;if(!k||!cmEd)return;const [i,f]=k.split(':');if(cmEd.rows[i])cmEd.rows[i][f]=e.target.value});
document.addEventListener('change',async e=>{
  const i=e.target.dataset&&e.target.dataset.cmf,ed=cmEd;if(i===undefined||!ed||!e.target.files[0])return;
  try{ed.rows[i].photo=await savePicture(e.target.files[0],'person');cmNote=''}catch(x){cmNote=L('This picture cannot be used.','এই ছবিটা নেওয়া যাচ্ছে না।')}
  render();
});
