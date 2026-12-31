/* lets the panel be installed on the phone like an app */
(()=>{
  const customer=/panel\.html$/.test(location.pathname)||/[?&](c=c|db=[^&]*%2Ft%2Fc)/.test(location.search);
  const link=document.createElement('link');link.rel='manifest';link.href=customer?'panel.webmanifest':'app.webmanifest';document.head.appendChild(link);
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  let bar=null,ask=null;
  const installed=()=>matchMedia('(display-mode: standalone)').matches;
  /* used by the button in Settings; false means the phone did not offer it, so the menu has to be used */
  window.gcApp={installed,install(){if(!ask)return false;ask.prompt();ask=null;hide();return true}};
  const hide=()=>{bar?.remove();bar=null};
  addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();hide();ask=e;
    let bn=true;try{bn=localStorage.getItem('gramLang')==='bn'}catch(x){}
    bar=document.createElement('div');
    bar.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:99;display:flex;align-items:center;gap:10px;padding:10px;border-radius:16px;background:#fff;color:#071437;box-shadow:0 10px 30px #0009;max-width:460px;margin:auto';
    bar.innerHTML='<img src="icons/icon-192.png" alt="" style="width:46px;height:46px;border-radius:11px"><b style="flex:1;font-size:15px;line-height:1.3">Grameen Cricket</b><button type="button" style="width:auto;margin:0;border:0;border-radius:10px;padding:10px 12px;background:#0b3b9e;color:#fff;font:700 14px sans-serif">📲 '+(bn?'ইনস্টল':'Install')+'</button><button type="button" aria-label="close" style="width:auto;margin:0;border:0;background:none;color:#555;font-size:22px;padding:4px 6px">×</button>';
    const [go,no]=bar.querySelectorAll('button');
    go.onclick=()=>window.gcApp.install();no.onclick=hide;
    document.body.appendChild(bar);
  });
  addEventListener('appinstalled',()=>{ask=null;hide()});
})();
