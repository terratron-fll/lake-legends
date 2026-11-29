// Lake Parkour offline helper
const CACHE='lake-legends-v10';
const FILES=["./", "index.html", "tone.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "images/bladder.jpg", "images/chest.jpg", "images/curly.jpg", "images/eur.jpg", "images/frog.jpg", "images/hyd.jpg", "images/lily.jpg", "images/naiad.jpg", "images/nmil.jpg", "images/parrot.jpg", "images/var.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    // game files: show the cached copy fast, refresh it in the background
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
      const net=fetch(e.request).then(r=>{if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>hit);
      return hit||net}));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    // font: keep a copy so it works offline
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{caches.open(CACHE).then(c=>c.put(e.request,r.clone()));return r})));
  }
});
