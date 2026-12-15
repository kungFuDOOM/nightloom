import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {address,joined,remember,joinedKey,player,message,send,words} from '../src/game/signup.js'

const noon=Date.UTC(2026,11,12,12)
const url='http://localhost/stand-in'

test('the form checks the address before sending: trimmed, lower case, and plainly an address',()=>{
  assert.equal(address(' Someone@Example.org '),'someone@example.org')
  assert.equal(address('a.b+c@mail.example.co.uk'),'a.b+c@mail.example.co.uk')
  const long='a'.repeat(64)+'@'+'b'.repeat(185)+'.com'
  assert.equal(address(long),long)
  for(const text of [undefined,null,42,'','   ','player','player@','@example.com','player@example','player@@example.com',
    'a@b@example.com','pla yer@example.com','player@exam\tple.com','player@example.com\u0000','player@.com',
    'player@example.','player@example..com','a@b\u2028c.co','x'.repeat(250)+'@b.co'])
    assert.equal(address(text),null,JSON.stringify(text))
})

test('the body has exactly the address, where it was entered, the play ID when there is one, and the hidden field',()=>{
  const id=crypto.randomUUID()
  assert.deepEqual(message('player@example.com','menu','',id),{email:'player@example.com',source:'menu',player_id:id,hp:''})
  assert.deepEqual(Object.keys(message('player@example.com','results','',id)),['email','source','player_id','hp'])
  // Without a play ID the key is left out, and no site is ever sent.
  const none=message('player@example.com','results','',null)
  assert.deepEqual(none,{email:'player@example.com',source:'results',hp:''})
  assert(!('site' in none)&&!('site' in message('a@example.com','menu','',id)))
})

test('each answer has its own words, and nothing else gets more than the general one',async()=>{
  const sent=[]
  const answer=(status,data)=>async(path,init)=>{
    sent.push({path,init})
    return new Response(data===undefined?null:typeof data==='string'?data:JSON.stringify(data),{status})
  }
  const result=post=>send('player@example.com','menu','',{url,post,id:null})
  assert.equal(await result(answer(200,{ok:true})),'joined')
  assert.equal(await result(answer(400,{error:'invalid_email'})),'invalid')
  assert.equal(await result(answer(429,{error:'busy'})),'busy')
  assert.equal(await result(answer(429)),'busy')
  for(const [status,data] of [[400,{error:'other'}],[400],[403],[404],[500,{ok:true}],[503],[200,{ok:false}],[200,'not json'],[200]])
    assert.equal(await result(answer(status,data)),'failed',status+' '+JSON.stringify(data))
  // A network failure or a request the browser blocks.
  assert.equal(await result(async()=>{throw new TypeError('Failed to fetch')}),'failed')
  assert.equal(words.joined,'You’re on the list')
  assert.equal(words.invalid,'That email doesn’t look right')
  assert.equal(words.busy,'Too many tries, wait a minute')
  assert.equal(words.failed,'Couldn’t sign you up, try again')
  assert.equal(words.label,'Get Updates')
  // One plain cross-origin POST: JSON, no credentials, no other headers.
  const {path,init}=sent[0]
  assert.equal(path,url)
  assert.equal(init.method,'POST')
  assert.equal(init.mode,'cors')
  assert.equal(init.credentials,'omit')
  assert.deepEqual(init.headers,{'Content-Type':'application/json'})
  assert.deepEqual(JSON.parse(init.body),{email:'player@example.com',source:'menu',hp:''})
})

test('a sign-up is remembered in one key, and the play ID is read but never made',()=>{
  const store=new Map
  const read=k=>store.get(k)??null,write=(k,v)=>store.set(k,v)
  assert.equal(joined(read),false)
  remember(write)
  assert.equal(joined(read),true)
  assert.deepEqual([...store.keys()],[joinedKey])
  assert.equal(joinedKey,'swing-signup')
  assert.equal(player(read),null)
  const id=crypto.randomUUID()
  store.set('swing-browser',JSON.stringify({id,expires:noon+1000}))
  assert.equal(player(read,noon),id)
  assert.equal(player(read,noon+1000),null)
  store.set('swing-browser','{broken')
  assert.equal(player(read,noon),null)
  assert.equal(store.size,2)
})

test('the form is built in only with SIGNUP=on, and only then is there an address to post to',()=>{
  const config=readFileSync(new URL('../vite.config.js',import.meta.url),'utf8')
  assert.match(config,/const signup=process\.env\.SIGNUP==='on'/)
  assert.match(config,/__SIGNUP__:signup,/)
  assert.match(config,/__SIGNUP_URL__:JSON\.stringify\(signup\?/)
  // Both places make the form only behind the flag, so a build without it leaves it out.
  for(const file of ['../src/game/input/overlay.js','../src/game/routes/panel.js']){
    const source=readFileSync(new URL(file,import.meta.url),'utf8')
    assert.match(source,/__SIGNUP__ \? form\('(menu|results)'\) : null/)
    assert.equal(source.match(/form\(/g).length,1)
  }
})
