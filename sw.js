/* app shell: always the newest copy from the internet; the saved copy only when the internet does not answer.
   Only this site's own files pass through here: scores, login and video go straight to their servers. */
const CACHE='gc-app-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),saved=()=>cache.match(r,{ignoreSearch:r.mode==='navigate'});
    const net=fetch(r).then(res=>{if(res.ok)cache.put(r,res.clone()).catch(()=>{});return res});
    /* a very weak signal must not leave the panel blank */
    const slow=new Promise(done=>setTimeout(async()=>done(await saved()),5000));
    try{return await Promise.race([net,slow])||await net}catch(err){const c=await saved();if(c)return c;throw err}
  })());
});
