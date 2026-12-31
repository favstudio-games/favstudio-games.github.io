const root=self.registration.scope,version='20261231.2',name='pawisles-'+version
const home=root+'index.html',bundle=root+'pi-paws36.js',extra=root+'paw-town34.js',optional=["pi-bake36.webp","pi-ink35.webp","pi-book35.webp","paw.webmanifest", "paw192.png", "paw512.png", "pi-bookA.webp", "pi-bookB.webp", "pi-covers.webp", "pi-joy.webp","pi-sky32.webp", "pi-maze0.webp", "pi-maze1.webp", "pi-maze2.webp", "pi-maze3.webp", "pi-maze4.webp", "pi-maze5.webp", "pi-meows.json", "pi-move0.webp", "pi-move1.webp", "pi-move2.webp", "pi-move3.webp", "pi-move4.webp", "pi-move5.webp", "pi-night.webp", "pi-room.webp", "pi-rsAtlas.webp", "pi-rsTown.webp", "pi-studio.webp", "pi-toys.webp", "pi-treats.webp", "pi-wool0.webp", "pi-wool1.webp", "pi-wool2.webp", "pi-wool3.webp", "pi-wool4.webp", "pi-wool5.webp","pi-tailor29.webp","pi-props29.webp","pi-cottage29.webp"].map(n=>root+n)
async function net(url,ms){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),ms)
 try{
 const res=await fetch(url,{cache:'no-store',signal:ac.signal})
 if(!res.ok||res.status===206)throw Error('http')
 const bytes=await res.clone().arrayBuffer()
 if(!bytes.byteLength)throw Error('empty')
 if(url.endsWith('.webp')&&new DataView(bytes).getUint32(4,true)+8!==bytes.byteLength)throw Error('partial')
 return res
 }finally{clearTimeout(timer)}
}
async function store(c,key,res){try{await c.put(key,res.clone())}catch{}return res}
async function populate(c){
 const list=optional.slice()
 await Promise.all([1,2,3].map(async()=>{while(list.length){
 let u=list.shift()
 try{if(await c.match(u))continue
 let old=u.endsWith('webmanifest')?null:await caches.match(u)
 await store(c,u,old||await net(u,12000))
 }catch{}
 }}))
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name)
 const [page,script]=await Promise.all([net(home+'?install='+version,25000),net(bundle,25000)])
 if(!(await page.clone().text()).includes('content="'+version+'"')||!(await script.clone().text()).includes('pawStage(3)'))throw Error('core')
 await Promise.all([c.put(home,page),c.put(bundle,script)])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let warming
function warm(){
 if(!warming)warming=(async()=>{
 let c=await caches.open(name)
 await populate(c)
 for(let k of await caches.keys())if(k.startsWith('pawisles-')&&k!==name&&['pawisles-24dec-gallery','pawisles-24dec-fit','pawisles-20261224.2','pawisles-20261224.3'].includes(k))await caches.delete(k)
 })().catch(()=>{}).finally(()=>{warming=null})
 return warming
}
self.addEventListener('message',e=>{if(e.data==='warm')e.waitUntil(warm())})
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url),u=url.origin+url.pathname
 if(u===root||u===home){
 if(url.searchParams.has('pawCheck'))return
 e.respondWith((async()=>{
 try{
 const r=await net(e.request.url,url.search?12000:4500)
 const html=await r.clone().text()
 if(!html.includes('name="paw-build"')||!html.includes('</html>'))throw Error('incomplete')
 return r
 }catch{let cached=await caches.match(home,{cacheName:name});return cached||Response.error()}
 })())
 return
 }
 if(u!==bundle&&u!==extra&&!optional.includes(u))return
 e.respondWith((async()=>{
 const c=await caches.open(name),saved=await c.match(u)
 if(saved&&!url.searchParams.has('retry'))return saved
 try{
 const res=await net(u,u===extra?3800:16000)
 return await store(c,u,res)
 }catch{return saved||Response.error()}
 })())
})
