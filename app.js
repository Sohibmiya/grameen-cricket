/* lets the panel be installed on the phone like an app */
(()=>{
  const customer=/panel\.html$/.test(location.pathname)||/[?&](c=c|db=[^&]*%2Ft%2Fc)/.test(location.search);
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
      lang.before(top);
      const css=document.createElement('style');css.textContent='body.welcome header{gap:8px}body.welcome header>#appbtn{display:block}';document.head.appendChild(css);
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
  addEventListener('appinstalled',()=>{ask=null;label()});
})();
