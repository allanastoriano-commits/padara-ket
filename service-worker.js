// PADARA KET clean rebuild — no HTML rewriting or injected handlers.
const CACHE='padara-ket-app-clean-20261206-v1';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./pk-clean-logo.png','./pk-clean-dashboard.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('padara-ket-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put('./index.html',res.clone());}return res;}).catch(()=>caches.match('./index.html')));
 }else if(SHELL.some(p=>new URL(p,self.registration.scope).pathname===u.pathname)){
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(r,res.clone());}return res;})));
 }
});