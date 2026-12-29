/* Offline copy of the app: newest from the network, saved copy when offline */
const PRE='atlas-landlord-',C=PRE+'v1';
const FILES=['./','index.html','studio.css','studio.js','features/loader.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!(u.origin===location.origin||/^(fonts\.(googleapis|gstatic)|www\.gstatic)\.com$/.test(u.hostname)))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,copy)))}return res})
  .catch(()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:r.mode==='navigate'})).then(m=>m||Response.error())))});
