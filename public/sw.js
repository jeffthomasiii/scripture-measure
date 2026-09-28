const CACHE='scripture-measure-v3'
const APP=['./','./index.html','./manifest.webmanifest']

self.addEventListener('install',event=>{
  self.skipWaiting()
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(APP)))
})

self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))),
    self.clients.claim()
  ]))
})

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return
  const url=new URL(event.request.url)
  if(url.origin!==self.location.origin) return

  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request).catch(()=>caches.match('./index.html')))
    return
  }

  event.respondWith(
    caches.match(event.request).then(cached=>{
      const network=fetch(event.request).then(response=>{
        if(response.ok) caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()))
        return response
      }).catch(()=>cached)
      return cached || network
    })
  )
})
