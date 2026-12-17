const CACHE='budget-v4';
const SHELL=['./','index.html','manifest.json','icon.svg'];
self.addEventListener('install',e=>{
  // cache:'reload' -> браузер/GitHub-ийн хуучин кэшийг тойрч шинийг авна
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>c.put(u,r))))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
// Network-first: онлайн үед үргэлж шинэ хувилбар, офлайн үед кэш.
// Tesseract-ийн CDN файлууд (хэлний дата) нэг удаа татагдсаны дараа офлайнаар ажиллана.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    fetch(e.request,{cache:'no-cache'}).then(res=>{
      if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
      return res;
    }).catch(()=>caches.match(e.request))
  );
});
