const ver='pawisles-24dec-gallery',root=self.registration.scope,extra=root+"paw-town.js",assets=["index.html", "paw.webmanifest", "paw192.png", "paw512.png", "pi-bookA.webp", "pi-bookB.webp", "pi-charms.webp", "pi-covers.webp", "pi-games-home.js", "pi-maze0.webp", "pi-maze1.webp", "pi-maze2.webp", "pi-maze3.webp", "pi-maze4.webp", "pi-maze5.webp", "pi-meows.json", "pi-move0.webp", "pi-move1.webp", "pi-move2.webp", "pi-move3.webp", "pi-move4.webp", "pi-move5.webp", "pi-night.webp", "pi-room.webp", "pi-rsAtlas.webp", "pi-rsTown.webp", "pi-studio.webp", "pi-wool0.webp", "pi-wool1.webp", "pi-wool2.webp", "pi-wool3.webp", "pi-wool4.webp", "pi-wool5.webp"].map(n=>root+n)
const sleep=t=>new Promise(f=>setTimeout(f,t))
async function obtain(u,c){
 let err
 for(let i=0;i<3;i++){
 let timer,ctrl=self.AbortController?new AbortController():null
 try{
 if(ctrl)timer=setTimeout(()=>ctrl.abort(),18000)
 const res=await fetch(u,{cache:'no-cache',signal:ctrl?ctrl.signal:undefined})
 if(!res.ok||res.status===206)throw Error('http')
 const raw=await res.clone().arrayBuffer()
 if(!raw.byteLength)throw Error('empty')
 if(u.endsWith('.webp')&&new DataView(raw).getUint32(4,true)+8!==raw.byteLength)throw Error('image')
 if(c)await c.put(u,res.clone())
 return res
 }catch(e){err=e;await sleep(450*(i+1))}finally{clearTimeout(timer)}
 }
 throw err
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(ver),q=assets.slice()
 await Promise.all(Array.from({length:3},async()=>{while(q.length)await obtain(q.shift(),c)}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('pawisles-')&&k!==ver)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url),u=url.origin+url.pathname
 const page=u===root||u===root+'index.html'
 if(!page&&u!==extra&&!assets.includes(u))return
 e.respondWith((async()=>{
 const c=await caches.open(ver),key=page?root+'index.html':u
 if(page&&url.search){try{let r=await fetch(e.request);if(r.ok)return r}catch{}}
 if(!url.searchParams.has('retry')){
 let saved=await c.match(key);if(saved)return saved
 }
 return obtain(key,c)
 })())
})
