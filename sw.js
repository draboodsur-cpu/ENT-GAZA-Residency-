const C='ent-program-v31';const CORE=['./','index.html'];const OPT=['manifest.json','icon-192.png','icon-512.png','logbook-template.docx'];
/* Safari refuses a cached page that came from a redirect: keep a clean copy */
const clean=async x=>x&&x.redirected?new Response(await x.blob(),{status:x.status,statusText:x.statusText,headers:x.headers}):x;
const get=async f=>{const x=await fetch(new Request(f,{cache:'reload'}));if(!x||!x.ok)throw new Error(f);return clean(x)};
/* install fails (and the old version stays in place) unless the app page itself was saved: a weak connection never leaves the phone without a working copy */
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(C);
  for(const f of CORE)await c.put(f,await get(f));
  await Promise.all(OPT.map(f=>get(f).then(x=>c.put(f,x)).catch(()=>{})));
  self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const c=await caches.open(C);
  if(await c.match('index.html')){const k=await caches.keys();await Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))}
  await self.clients.claim()})())});
const FBJS='https://www.gstatic.com/firebasejs/';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=r.url;
  /* the Firebase library: keep a copy so the app also opens with no internet */
  if(u.startsWith(FBJS)){e.respondWith((async()=>{const hit=await caches.match(r);if(hit)return hit;const x=await fetch(r);if(x&&x.ok){const c=await caches.open(C);c.put(r,x.clone())}return x})());return}
  if(new URL(u).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C);
    const net=fetch(r).then(clean).then(x=>{if(x&&x.ok&&!/firebase-config/.test(u))c.put(r,x.clone()).catch(()=>{});return x}).catch(()=>null);
    const hit=await caches.match(r,{ignoreSearch:true});
    if(hit){e.waitUntil(net);return hit}
    const x=await net;if(x)return x;
    if(r.mode==='navigate')return (await caches.match('index.html'))||(await caches.match('./'))||Response.error();
    return Response.error()})())});
