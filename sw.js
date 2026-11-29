// Lake Legends offline helper
const CACHE='lake-legends-v13';
const FILES=["./", "index.html", "tone.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "images/bladder.jpg", "images/chest.jpg", "images/curly.jpg", "images/eur.jpg", "images/frog.jpg", "images/hyd.jpg", "images/lily.jpg", "images/naiad.jpg", "images/nmil.jpg", "images/parrot.jpg", "images/var.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    const page=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
    if(page){
      // the game page: get the newest version when online, use the saved copy when offline
      e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put('./',c))}return r}).catch(()=>caches.match('./').then(h=>h||caches.match('index.html'))));
    }else{
      // pictures, music engine, icons: use the saved copy (fast + offline), refresh in the background
      e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
        const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>hit);
        return hit||net}));
    }
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r})));
  }
});
