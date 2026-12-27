/* Rented panels: everything a customer owns lives under /t/<tenant id> in the database and under
   its own names in the phone's storage. Without ?c= this is the owner's own panel, unchanged. */
const DB_ROOT='https://grameen-cricket-default-rtdb.asia-southeast1.firebasedatabase.app';
const TENANT=(()=>{const q=new URLSearchParams(location.search),m=(q.get('db')||'').match(/\/t\/(c[a-z0-9]{12})\/?$/),c=q.get('c')||(m&&m[1])||'';return /^c[a-z0-9]{12}$/.test(c)?c:''})();
const DB_HOME=TENANT?DB_ROOT+'/t/'+TENANT:DB_ROOT;
if(TENANT){
  const own=(s,k)=>s===window.localStorage&&/^gram/.test(k)&&k!=='gramLang'&&k!=='gramZoom'?'t:'+TENANT+':'+k:k;
  const P=Storage.prototype,get=P.getItem,set=P.setItem,del=P.removeItem;
  P.getItem=function(k){return get.call(this,own(this,String(k)))};
  P.setItem=function(k,v){return set.call(this,own(this,String(k)),v)};
  P.removeItem=function(k){return del.call(this,own(this,String(k)))};
}
