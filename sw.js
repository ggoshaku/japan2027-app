// Кэш самого загрузчика, чтобы приложение открывалось без интернета.
// Сайт поездки сюда не попадает: его хранит index.html в отдельном кэше.
const V='app-v1',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('app-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// сначала из кэша (мгновенно и офлайн), в фоне обновляем с GitHub Pages
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // только файлы самого загрузчика, всё остальное (GitHub API и прочее) — мимо кэша
  const f=u.pathname.slice(new URL('./',location).pathname.length)||'./';
  if(e.request.method!=='GET'||u.origin!==location.origin||!SHELL.includes(f))return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
