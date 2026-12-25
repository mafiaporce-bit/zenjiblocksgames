// Increment the cache version for each release so the next launch is coherent.
const prefix='zenji-blocks-';
const cacheName=prefix+'v1';
const files=['./','index.html','style.css','activities.css','blocks.js','icons.js','voice.js','audio.js','activities.js','game.js','manifest.webmanifest',
  ...['nunito.ttf','desert.webp','beach.webp','snow.webp','night.webp','count.mp3','icon-192.png','icon-512.png','icon-maskable.png'].map(name=>'assets/'+name)];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(async cache=>{
    const response=await cache.match(req,{ignoreSearch:true});
    if(response) return response;
    if(req.mode==='navigate')return cache.match('index.html');
    return fetch(req);
  }));
});
