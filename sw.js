const C='jgs-v14';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
function savePending(p){return new Promise((res,rej)=>{const r=indexedDB.open('salm-share',1);r.onupgradeneeded=()=>r.result.createObjectStore('q');r.onsuccess=()=>{const tx=r.result.transaction('q','readwrite');tx.objectStore('q').put(p,'pending');tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)};r.onerror=()=>rej(r.error)})}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.endsWith('/share-target')){
    e.respondWith((async()=>{
      try{const fd=await e.request.formData();const files=fd.getAll('files').filter(f=>f&&typeof f==='object'&&f.size);
        await savePending({title:String(fd.get('title')||''),text:String(fd.get('text')||''),url:String(fd.get('url')||''),files:files.map(f=>({name:f.name||'자료',type:f.type||'',blob:f})),at:Date.now()})}catch(x){}
      return Response.redirect(new URL('./index.html#share',self.registration.scope).href,303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(res=>{
    if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}
    return res;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
