const C='exile-v1',F=['./','index.html','style.css','game.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('fetch',e=>{e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(e.request.method=='GET')caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request)))});
