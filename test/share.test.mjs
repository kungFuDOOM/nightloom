// The Worker's pages, icons and share image: types, caching and framing.
import assert from 'node:assert/strict'
import test from 'node:test'
import worker,{embedders} from '../worker/index.js'

// A stand-in for the asset host.
const files={
  '/index.html':'<!doctype html><title>game</title>',
  '/favicon.ico':'ico','/apple-touch-icon.png':'png','/icon-192.png':'png','/icon-512.png':'png','/manifest.webmanifest':'{}',
  '/share.jpg':'jpg','/assets/index-abc123.js':'js'
}
const ASSETS={
  async fetch(input){
    let {pathname}=new URL(input.url||input)
    if(pathname==='/')pathname='/index.html'
    return Object.hasOwn(files,pathname)?new Response(files[pathname],{headers:{'Content-Type':pathname.endsWith('.html')?'text/html':'text/plain'}}):
      new Response(null,{status:404})
  }
}
const get=(path,method='GET')=>worker.fetch(new Request('https://example.com'+path,{method}),{ASSETS})

const framing=response=>[response.headers.get('content-security-policy'),response.headers.get('x-frame-options')]

// Posts on X keep framing the link they were made with: a main page that
// refuses framing shows there as a broken card. Never change this.
test('the main page must always be frameable by X',async()=>{
  assert.equal(embedders,"'self' https://x.com https://twitter.com https://*.x.com https://*.twitter.com")
  for(const path of ['/','/index.html','/?ref=1']){
    for(const method of ['GET','HEAD']){
      const response=await get(path,method)
      assert.equal(response.status,200,path)
      assert.equal(response.headers.get('content-security-policy'),
        "frame-ancestors 'self' https://x.com https://twitter.com https://*.x.com https://*.twitter.com",path)
      assert.equal(response.headers.get('x-frame-options'),null,path)
    }
  }
  // The same page in a frame or not: the page itself tells the difference.
  const framed=await worker.fetch(new Request('https://example.com/',{headers:{'Sec-Fetch-Dest':'iframe'}}),{ASSETS})
  assert.equal(await framed.text(),files['/index.html'])
  assert.equal(framed.headers.get('vary'),null)
})

test('nothing else may be framed',async()=>{
  for(const path of ['/share.jpg','/favicon.ico','/manifest.webmanifest','/assets/index-abc123.js',
    '/x','/x.html','/x/','/embed','/missing']){
    assert.deepEqual(framing(await get(path)),["frame-ancestors 'none'",'DENY'],path)
  }
})

test('the page is revalidated',async()=>{
  const response=await get('/')
  assert.equal(await response.text(),files['/index.html'])
  assert.equal(response.headers.get('cache-control'),'no-cache')
  assert.match(response.headers.get('content-type'),/^text\/html/)
  assert.equal(response.headers.get('x-content-type-options'),'nosniff')
})

test('icons, manifest and share image have their types and caches',async()=>{
  const day='public,max-age=86400'
  const expected={
    '/favicon.ico':['image/x-icon',day],
    '/apple-touch-icon.png':['image/png',day],
    '/apple-touch-icon-precomposed.png':['image/png',day],
    '/icon-192.png':['image/png',day],
    '/icon-512.png':['image/png',day],
    '/manifest.webmanifest':['application/manifest+json',day],
    '/share.jpg':['image/jpeg','public,max-age=2592000']
  }
  for(const [path,[type,cache]] of Object.entries(expected)){
    const response=await get(path)
    assert.equal(response.status,200,path)
    assert.equal(response.headers.get('content-type'),type,path)
    assert.equal(response.headers.get('cache-control'),cache,path)
  }
  assert.equal(await (await get('/apple-touch-icon-precomposed.png')).text(),files['/apple-touch-icon.png'])
  const head=await get('/share.jpg','HEAD')
  assert.equal(head.status,200)
})

test('everything else is still missing',async()=>{
  for(const path of ['/embed','/x','/x?ref=1','/x.html','/embed.html','/share.jpeg','/icon-64.png','/icon.svg','/manifest.json','/x/','/robots.txt',
    '/scene','/assets/index.js','/out/build/index.html','/%2e%2e/vite.config.js']){
    assert.equal((await get(path)).status,404,path)
  }
  for(const method of ['POST','PUT','DELETE']){
    assert.equal((await get('/share.jpg',method)).status,404,method)
    assert.equal((await get('/embed',method)).status,404,method)
    assert.equal((await get('/x',method)).status,404,method)
  }
})
