/* lets the panel be installed on the phone like an app */
(()=>{
  const customer=/(\/|\/index\.html|\/panel\.html)$/.test(location.pathname)||/[?&](c=c|db=[^&]*%2Ft%2Fc)/.test(location.search);
  const link=document.createElement('link');link.rel='manifest';link.href=customer?'panel.webmanifest':'app.webmanifest';document.head.appendChild(link);
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  let ask=null;
  const installed=()=>matchMedia('(display-mode: standalone)').matches;
  /* used by the button in Settings; false means the phone did not offer it, so the menu has to be used */
  window.gcApp={installed,install(){if(!ask)return false;ask.prompt();ask=null;return true}};
  /* keep the phone's offer for our own buttons instead of showing a strip over the page */
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
  /* a small button at the top, next to the language switch: install in the browser, send the link inside the app */
  let top=null;
  const bangla=()=>{try{return localStorage.getItem('gramLang')==='bn'}catch(x){return false}};
  const label=()=>{if(top)top.textContent=installed()?'🔗 '+(bangla()?'লিংক':'Link'):'📲 '+(bangla()?'ইনস্টল':'Install')};
  const send=()=>{
    const url=typeof appShareUrl==='function'?appShareUrl():location.href.split(/[?#]/)[0];
    if(navigator.share)navigator.share({title:'Grameen Cricket',url}).catch(()=>{});
    else if(typeof appClick==='function'){tab='settings';appClick('appsend')}
    else navigator.clipboard?.writeText(url).catch(()=>{});
  };
  {
    top=document.createElement('button');top.type='button';top.id='appbtn';label();
    top.style.cssText='width:auto;min-height:0;margin:0;border:1px solid #ffd23a;border-radius:20px;padding:5px 10px;background:#0b3b9e;color:#fff;font:700 .75rem sans-serif;white-space:nowrap;box-shadow:none';
    const lang=document.querySelector('header #lang');
    if(lang){
      /* refresh, link and language sit together as one even group */
      const group=document.createElement('div');group.id='hbtn';lang.before(group);group.append(top,lang);
      const css=document.createElement('style');css.textContent='#hbtn{display:flex;gap:6px;margin-left:auto;align-items:center}body.welcome header>#hbtn{display:flex}#hbtn>button{height:36px!important;min-height:36px!important;padding:0 13px!important;margin:0!important;border:1px solid #ffd23a!important;border-radius:18px!important;font-size:.8rem!important;line-height:1!important;white-space:nowrap;width:auto!important}#hbtn>#rebtn{width:36px!important;padding:0!important;font-size:1.1rem!important}';document.head.appendChild(css);
      new MutationObserver(label).observe(lang,{childList:true});
    }else{top.style.cssText+=';position:fixed;top:12px;right:12px;z-index:5';document.body.appendChild(top)}
    top.onclick=()=>{
      if(installed())return send();
      if(window.gcApp.install())return;
      /* the phone did not offer it: show the steps */
      if(typeof appClick==='function'){tab='settings';appClick('appget');scrollTo(0,document.body.scrollHeight)}
      else{const n=document.getElementById('note');if(n)n.textContent=bangla()?'Chrome-এ ⋮ চেপে "Add to Home screen" দিন।':'In Chrome press ⋮ then "Add to Home screen".'}
    };
  }
  /* a short buzz on scoring buttons, so the scorer feels the press without looking */
  document.addEventListener('click',e=>{
    const el=e.target.closest&&e.target.closest('[data-a]');if(!el||el.disabled||!navigator.vibrate)return;
    const [a,x]=el.dataset.a.split(':');
    if(!['run','ex','open','wk','saveEx','saveW','undo','pen'].includes(a))return;
    navigator.vibrate(a==='wk'||a==='saveW'?[90,60,90]:a==='run'&&(x==='4'||x==='6')?[60,40,60]:35);
  },true);
  if(installed()){
    /* an app is not reloaded by pulling the page down; there is a button for that */
    const css=document.createElement('style');css.textContent='html,body{overscroll-behavior-y:contain}';document.head.appendChild(css);
    const re=document.createElement('button');re.type='button';re.id='rebtn';re.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#ffd23a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg>';re.setAttribute('aria-label','Refresh');
    re.style.cssText=top.style.cssText+';font-size:1rem;line-height:1.1';
    if(top.parentNode===document.body)re.style.right='96px';
    const spin=document.createElement('style');spin.textContent='#rebtn{display:inline-flex!important;align-items:center;justify-content:center;transition:transform .12s}#rebtn>svg{width:19px!important;height:19px!important;margin:0!important;flex:none}#rebtn:active{transform:scale(.9)}#rebtn.spin svg{animation:respin .6s linear infinite}@keyframes respin{to{transform:rotate(360deg)}}';document.head.appendChild(spin);
    re.onclick=()=>{
      /* without internet a reload gains nothing, so say why */
      if(!navigator.onLine)return alert(bangla()?'ইন্টারনেট নেই। সংযোগ এলে আবার চাপুন।':'No internet. Press again when you are connected.');
      re.classList.add('spin');re.disabled=true;navigator.vibrate&&navigator.vibrate(30);setTimeout(()=>location.reload(),350);
    };top.before(re);
    /* a newly published version is picked up by itself, but never during a match or while something is being filled in */
    const page=()=>fetch(location.pathname,{cache:'no-store'}).then(r=>r.ok?r.text():null).catch(()=>null);
    let first=null,newer=false;page().then(t=>first=t);
    const busy=()=>document.body.classList.contains('playing')||
      [...document.querySelectorAll('input,textarea')].some(i=>i===document.activeElement||(!['checkbox','radio','file','range','color'].includes(i.type)&&i.value!==i.defaultValue));
    const check=async()=>{
      if(document.visibilityState!=='visible'||!navigator.onLine)return;
      if(!newer){const now=await page();if(first===null){first=now;return}newer=now!==null&&now!==first}
      if(newer&&!busy())location.reload();
    };
    addEventListener('visibilitychange',check);setInterval(check,5*60000);
  }
  addEventListener('appinstalled',()=>{ask=null;label()});
})();
