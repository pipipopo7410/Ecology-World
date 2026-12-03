/* 生態世界 PWA v3.0.21: 3D 核心離線 + 六區名片示意景觀。 */
'use strict';
const VERSION='3.0.21';
const CACHE='ecology-world-shell-'+VERSION;
const PHOTO_CACHE='ecology-world-photos-1';
const PHOTO_URLS=["https://commons.wikimedia.org/wiki/Special:FilePath/Tundra%20landscape%20(6763177589).jpg?width=720", "https://commons.wikimedia.org/wiki/Special:FilePath/Borealforest.JPG?width=720", "https://commons.wikimedia.org/wiki/Special:FilePath/Acadia%20National%20Park%2C%20deciduous%20forest%20in%20autumn.jpg?width=720", "https://commons.wikimedia.org/wiki/Special:FilePath/El%20Yunque%20National%20Forest%20Recreation%20(20230408-FS-PJK-3008).jpg?width=720", "https://commons.wikimedia.org/wiki/Special:FilePath/SenSavanna3.JPG?width=720", "https://commons.wikimedia.org/wiki/Special:FilePath/Sonoran%20Desert%20National%20Monument%20(53723887564).jpg?width=720"];
const SPECIES_PHOTO_URLS=["https://commons.wikimedia.org/wiki/Special:FilePath/20250322%20Picea%20abies.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Acacia%20tree%20on%20the%20savannah%20%2847940393888%29.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Alces%20alces.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Capuchin%20Monkey.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Cervus%20elaphus%20elaphus.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Common%20grasshopper.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Crotalus%20atrox.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Jaguar%2C%20Panthera%20Onca.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Keel-billed%20Toucan%20%28Ramphastos%20sulfuratus%29%20%2852370657618%29.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Lepus%20americanus.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Lion%20%28Panthera%20Leo%29.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Lynx-lynx.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Maple%20tree%20in%20fall.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Merriam%27s%20Kangaroo%20Rat.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Oak%20Tree.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/RangiferTarandus.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Red%20fox%20Vulpes%20vulpes.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Red-eyed%20Treefrog%20%28Agalychnis%20callidryas%29.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Saguaro%20Cactus1.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Sloth%2001.JPG?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Snowy%20Owl%20%28Bubo%20scandiacus%29%20%28CWPG%29%20%281%29.jpg?width=480", "https://commons.wikimedia.org/wiki/Special:FilePath/Zebra%20at%20Pilanesberg%20National%20Park%2013.jpg?width=480"];
const APP=['./index.html','./home-button.js','./VERSION.txt','./model-factory.js','./species-catalog.json', './real-photos/CARD-PHOTO-SOURCES.json','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./photos/tundra.svg','./photos/conifer.svg','./photos/deciduous.svg','./photos/evergreen.svg','./photos/grassland.svg','./photos/desert.svg','./real-photos/PHOTO-SOURCES.json','./real-photos/PHOTO-CREDITS.md'];
const address=p=>new URL(p,self.registration.scope).href;
const home=address('./index.html');
self.addEventListener('install', event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    for(const p of APP){
      const url=address(p);
      const response=await fetch(new Request(url,{cache:'reload'}));
      if(!response.ok)throw new Error('缺少安裝檔 '+p+'（HTTP '+response.status+'）');
      await cache.put(url,response.clone());
    }
    // Remain in waiting state on updates; the teacher chooses when to apply a new version.
  })());
});
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(n=>n.startsWith('ecology-world-shell-')&&n!==CACHE).map(n=>caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const u=new URL(request.url),root=new URL(self.registration.scope);
  if(request.destination==='image'&&((u.hostname==='commons.wikimedia.org'&&u.pathname.startsWith('/wiki/Special:FilePath/'))||(u.hostname==='upload.wikimedia.org'||u.hostname==='thumb.wikimedia.org'))){
    event.respondWith((async()=>{
      const c=await caches.open(PHOTO_CACHE),hit=await c.match(request);if(hit)return hit;
      try{const r=await fetch(request);if(r.ok||r.type==='opaque'){await c.put(request,r.clone());return r;}}catch(e){}
      return Response.error();
    })());return;
  }
  if(u.origin!==root.origin || !u.pathname.startsWith(root.pathname))return;
  if(request.mode==='navigate'){
    // Version-locked offline shell: an old worker must not replace its HTML with
    // newer code before the NEW worker finishes installing all its required assets.
    // Use the app's '檢查新版' / '套用新版' controls to update atomically.
    event.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const installed=await c.match(home);
      if(installed)return installed;
      try{const r=await fetch(request);if(r.ok)return r;}catch(e){}
      return new Response('離線檔案尚未下載完成，請先連線開啟一次。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
    })());
    return;
  }
  // Install files should be cached, but if the request is for another asset don't interfere.
  if(!APP.some(p=>address(p)===u.href))return;
  event.respondWith((async()=>{
    const c=await caches.open(CACHE),hit=await c.match(request);
    if(hit)return hit;
    return fetch(request);
  })());
});
self.addEventListener('message',event=>{
  if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
  if(event.data?.type==='CACHE_PHOTOS'){
    event.waitUntil((async()=>{
      const c=await caches.open(PHOTO_CACHE);let ok=0;
      for(const u of PHOTO_URLS){
        try{
          if(await c.match(u)){ok++;}
          else{
            const response=await fetch(new Request(u,{mode:'no-cors'}));
            if(response.ok||response.type==='opaque'){await c.put(u,response.clone());ok++;}
          }
        }catch(e){}
        event.source?.postMessage({type:'ECO_PHOTO_PROGRESS',message:'真實照片離線預載 '+ok+'/'+PHOTO_URLS.length+' 張（檢查 '+(PHOTO_URLS.indexOf(u)+1)+'/'+PHOTO_URLS.length+'）'});
      }
      event.source?.postMessage({type:'ECO_PHOTO_PROGRESS',message:ok===PHOTO_URLS.length?'✅ 六區真實照片已預載，可嘗試離線查看。':'已預載 '+ok+'/6 張。未成功的區域離線時會顯示示意景觀。'});
    })());
  }
  if(event.data?.type==='CACHE_SPECIES_PHOTOS'){
    event.waitUntil((async()=>{
      const c=await caches.open(PHOTO_CACHE);let ok=0;
      for(let i=0;i<SPECIES_PHOTO_URLS.length;i++){
        const u=SPECIES_PHOTO_URLS[i];
        try{
          if(await c.match(u))ok++;
          else{
            const response=await fetch(new Request(u,{mode:'no-cors'}));
            if(response.ok||response.type==='opaque') {await c.put(u,response.clone());ok++;}
          }
        }catch(e){}
        event.source?.postMessage({type:'ECO_PHOTO_PROGRESS',message:'生物實照預載 '+ok+'/'+SPECIES_PHOTO_URLS.length+' 張（檢查 '+(i+1)+'/'+SPECIES_PHOTO_URLS.length+'）'});
      }
      event.source?.postMessage({type:'ECO_PHOTO_PROGRESS',message:ok===SPECIES_PHOTO_URLS.length?'✅ 已預載 '+ok+' 張生物照片，可離線嘗試查看。':'已預載 '+ok+'/'+SPECIES_PHOTO_URLS.length+' 張，其餘照片需連網。'});
    })());
  }
  if(event.data?.type==='GET_CACHE_STATUS'){
    event.waitUntil((async()=>{
      const c=await caches.open(CACHE),a=await Promise.all(APP.map(p=>c.match(address(p))));
      event.source?.postMessage({type:'ECO_CACHE_STATUS',version:VERSION,ready:a.every(Boolean),files:a.filter(Boolean).length,expected:APP.length});
    })());
  }
});
