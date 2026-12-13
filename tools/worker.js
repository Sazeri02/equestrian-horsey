// The packer supplies the version and the list of assets, with SHA-256 digests.
const prefix='stride-'+encodeURIComponent(new URL(self.registration.scope).pathname)+'-'
const cache=prefix+version
async function agrees(response,expected){
 if(!response?.ok)return false
 if(!expected)return true
 const digest=await crypto.subtle.digest('SHA-256',await response.arrayBuffer())
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===expected
}
async function provision(fresh){
 const box=await caches.open(cache)
 try{
  // Keep the last working version intact through a failed download.
  for(const [path,expected] of files){
   if(!fresh&&await agrees(await box.match(path),expected))continue
   const res=await fetch(path,{cache:'reload'})
   if(!await agrees(res.clone(),expected))throw Error('Check failed for '+path)
   await box.put(path,res)
  }
  for(const [path,expected] of files){
   if(!await agrees(await box.match(path),expected))throw Error(path)
  }
 }catch(e){if(fresh)await caches.delete(cache);throw e}
}
self.addEventListener('install',e=>e.waitUntil(provision(true)))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==cache)await caches.delete(id)
 await clients.claim()
})()))
self.addEventListener('message',e=>{
 if(e.data!=='verify'||!e.ports[0])return
 e.waitUntil(provision(false).then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)))
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const box=await caches.open(cache)
  const request=event.request.mode==='navigate'&&new URL(event.request.url).pathname===new URL(self.registration.scope).pathname?'./index.html':event.request
  return await box.match(request,{ignoreSearch:true})||fetch(event.request)
 })())
})
