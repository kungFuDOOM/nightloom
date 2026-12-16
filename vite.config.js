import { defineConfig } from 'vite'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { framed, fullGame } from './src/card.js'

// How links to the game look when shared. Crawlers read only the static
// HTML and need absolute URLs, so the page head is written for one address:
// change `origin` in a fork.
const site={
  // The deployed address. Set NIGHTLOOM_ORIGIN at build time to override it.
  origin:(process.env.NIGHTLOOM_ORIGIN||'https://nightloom-three.vercel.app').replace(/\/$/,''),
  title:'NIGHTLOOM',
  description:'Spin amber silk between towers through a painted city at night. Free in your browser: explore, or race the clock.',
  image:'share/card.jpg',
  imageAlt:'The Nightloom hero stands on a rooftop over a painted city, amber silk at the ready.',
  // share/icon-16.png, -32.png, -48.png and -512.jpg
  icon:'share/icon',
  color:'#121118',
  // The X account credited on cards. Optional.
  handle:null,
  // On X the link plays the game inside the post, framed at this size (the
  // share image's shape). Set it to null for a large image card instead.
  player:null
}

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const escape=text=>String(text).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')

// The page's tags, for search results and link previews.
function head(version){
  const url=site.origin+'/'
  const image=site.origin+'/share.jpg?v='+version
  const {player}=site
  const tags=[
    ['name','description',site.description],
    ['property','og:type','website'],
    ['property','og:site_name',site.title],
    ['property','og:title',site.title],
    ['property','og:description',site.description],
    ['property','og:url',url],
    ['property','og:image',image],
    ['property','og:image:type','image/jpeg'],
    ['property','og:image:width',1200],
    ['property','og:image:height',630],
    ['property','og:image:alt',site.imageAlt],
    ['name','twitter:card',player?'player':'summary_large_image'],
    ...site.handle?[['name','twitter:site',site.handle],['name','twitter:creator',site.handle]]:[],
    ['name','twitter:title',site.title],
    ['name','twitter:description',site.description],
    ['name','twitter:image',image],
    ['name','twitter:image:alt',site.imageAlt],
    ...player?[
      ['name','twitter:player',url],
      ['name','twitter:player:width',player.width],
      ['name','twitter:player:height',player.height]
    ]:[]
  ]
  return [`<link rel="canonical" href="${url}">`,
    ...tags.map(([key,name,value])=>`<meta ${key}="${name}" content="${escape(value)}">`)].join('\n')
}

// The icon is Rook, rendered in the game. Each tab size has its own crop,
// tuned by hand so she still reads at 16 px; the large one serves the
// touch and app icons. favicon.ico holds PNGs, which every current browser
// reads. The icons are opaque: iOS shows black behind transparency.
async function icons(out){
  const sizes=[16,32,48]
  const images=sizes.map(size=>readFileSync(`${site.icon}-${size}.png`))
  const header=Buffer.alloc(6+16*sizes.length)
  header.writeUInt16LE(1,2)
  header.writeUInt16LE(sizes.length,4)
  let offset=header.length
  sizes.forEach((size,i)=>{
    const at=6+16*i
    header.writeUInt8(size,at)
    header.writeUInt8(size,at+1)
    header.writeUInt16LE(1,at+4)
    header.writeUInt16LE(32,at+6)
    header.writeUInt32LE(images[i].length,at+8)
    header.writeUInt32LE(offset,at+12)
    offset+=images[i].length
  })
  writeFileSync(out+'/favicon.ico',Buffer.concat([header,...images]))
  const large=readFileSync(`${site.icon}-512.jpg`)
  const draw=size=>sharp(large).resize(size,size,{kernel:'lanczos3'}).removeAlpha().png({compressionLevel:9,palette:true,quality:92,dither:.6}).toBuffer()
  writeFileSync(out+'/apple-touch-icon.png',await draw(180))
  for(const size of [192,512])writeFileSync(out+`/icon-${size}.png`,await draw(size))
  writeFileSync(out+'/manifest.webmanifest',JSON.stringify({
    name:site.title,short_name:'NIGHTLOOM',start_url:'./',display:'standalone',
    background_color:site.color,theme_color:site.color,
    icons:[
      {src:'icon-192.png',sizes:'192x192',type:'image/png'},
      {src:'icon-512.png',sizes:'512x512',type:'image/png'}
    ]
  },null,2)+'\n')
}

// The game starts from a few lines at the end of the page. In a frame, such
// as a post on X, they show the share image with a tap-to-play button first:
// the scene is several megabytes, so nothing else loads before the tap. The
// page tells for itself whether it is framed, so it works in any frame that
// shows it. Outside a frame they start the game at once, as a module script
// would. Sound stays off until asked for, framed or not. Pointer lock and
// fullscreen may be refused in a frame; the game then uses drag-to-look and
// hides its fullscreen option. Framed, a link in the top-right corner opens
// the full site in a new tab, on the poster and through the game.
function bootstrap(html,version){
  const entry=/<script type="module" crossorigin src="([^"]+)"><\/script>\s*/
  const src=html.match(entry)?.[1]
  if(!src)throw Error('No module entry in index.html')
  return html.replace(entry,'').replace('</head>',`<style>
#poster{position:fixed;inset:0;z-index:20;display:grid;place-items:center;width:100%;border:0;padding:0;cursor:pointer;
  background:${site.color} url(./share.jpg?v=${version}) center/cover no-repeat}
#poster span{display:flex;align-items:center;gap:.5em;padding:.55em 1.2em .55em 1em;border-radius:2em;
  background:#ffb22e;color:${site.color};font:700 clamp(16px,3.4vmin,24px)/1 system-ui,sans-serif;
  box-shadow:0 .2em 1.4em #12111888}
#poster span::before{content:"";border-style:solid;border-width:.5em 0 .5em .8em;border-color:transparent ${site.color}}
#poster:hover span,#poster:focus-visible span{background:#ffd27a}
#open-full{position:fixed;z-index:30;top:env(safe-area-inset-top,0px);right:env(safe-area-inset-right,0px);
  display:flex;align-items:center;min-width:44px;height:44px;padding:0 6px;color:#f3ead8;text-decoration:none;
  font:600 14px/1 system-ui,sans-serif;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#open-full>span{display:flex;align-items:center;gap:6px;padding:7px 11px 7px 9px;border-radius:2em;
  background:#121118c4;box-shadow:0 1px 6px #12111866}
#open-full svg{width:16px;height:16px;flex:none;color:#ffb22e}
#open-full:hover>span,#open-full:focus-visible>span{background:#121118f2}
@media (max-width:419px){
  #open-full{width:44px;padding:0;justify-content:center}
  #open-full>span{padding:7px;gap:0}
  #open-full .label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
}
/* On a short card the jump button comes up close: the link keeps clear of it. */
@media (max-width:419px) and (max-height:260px){#open-full{height:34px}}
</style>
</head>`).replace('</body>',`<script>
{
  const start=()=>{
    const game=document.createElement('script')
    game.type='module'
    game.src=${JSON.stringify(src)}
    document.head.append(game)
  }
  if(!(${framed})())start()
  else{
    document.body.insertAdjacentHTML('afterbegin',${JSON.stringify(fullGame(site.origin))})
    const poster=document.createElement('button')
    poster.type='button'
    poster.id='poster'
    poster.innerHTML='<span>Tap to play</span>'
    poster.onclick=()=>{
      // A frame without its own origin cannot load the scene: play in a tab.
      if(self.origin==='null')return void open('./','_blank','noopener')
      poster.remove()
      start()
    }
    document.body.append(poster)
  }
}
</script>
</body>`)
}

// Each build mode writes its own directory under out/, so tests and
// captures never overwrite the build you are playing or deploying.
// Nightloom: the production build goes to dist/ for plain static hosting
// (Vercel). The packed scene and the recorded sound are committed under
// generated/ (rebuild them with npm run generate), so a build needs no
// Blender, Python or FFmpeg.
const outputs={
  production:'../dist',
  test:'test',
  capture:'capture'
}
const GEN='generated'

export default defineConfig(({command,mode})=>{
  if(!Object.hasOwn(outputs,mode))throw Error('Unknown build mode: '+mode)
  const target=outputs[mode]
  // The capture build adds a deterministic ?proof clock for replays and tests.
  const capture=target==='capture'
  if(!existsSync(GEN+'/pack.bin'))throw Error('Run npm run generate to prepare the scene.')
  if(['rooftops','crossings'].some(name=>!existsSync(GEN+'/sound/'+name+'.mp3'))){
    throw Error('Run npm run generate to prepare the audio.')
  }
  // Each pack is served in blocks named by its hash: the scene, and one
  // per person besides Rook, fetched only when that person is chosen.
  const step=4*1024*1024, blocks=[]
  function split(pack){
    const slug=hash(pack).slice(0,16), parts=[]
    for(let offset=0;offset<pack.length;offset+=step){
      parts.push({url:'./scene/'+slug+'-'+parts.length,offset,length:Math.min(step,pack.length-offset)})
    }
    blocks.push([pack,parts])
    return parts
  }
  const parts=split(readFileSync(GEN+'/pack.bin'))
  const people=Object.fromEntries((existsSync(GEN+'/people') ? readdirSync(GEN+'/people') : [])
    .filter(f=>f.endsWith('.bin')).sort().map(f=>[f.slice(0,-4),split(readFileSync(GEN+'/people/'+f))]))
  const card=readFileSync(site.image)
  const version=hash(card).slice(0,10)
  return {
    base:'./',
    envDir:false,
    publicDir:false,
    define:{
      __SCENE_PARTS__:JSON.stringify(parts),__PEOPLE__:JSON.stringify(people),__CAPTURE__:capture,
      // Plain static fetches of the scene blocks: no Worker, no encryption.
      __EDGE__:false,
      // Where the game lives and what it is called, for the race's share card.
      __SITE__:JSON.stringify({origin:site.origin,title:site.title}),
      // Nightloom sends nothing anywhere: play counts, load vitals and the
      // email signup of the original game are compiled out.
      __PLAY_ORIGIN__:JSON.stringify(''),
      __SIGNUP__:false,
      __SIGNUP_URL__:JSON.stringify('')
    },
    // The people's portraits stay files, fetched when the Character panel shows them.
    build:{target:'es2022',outDir:'out/'+target,emptyOutDir:true,chunkSizeWarningLimit:6000,
      assetsInlineLimit:file=>file.includes('/art/people/') ? false : undefined},
    plugins:[{
      name:'share',
      transformIndexHtml:html=>html.replace(/<title>[^<]*<\/title>/,
        `<title>${escape(site.title)}</title>\n${head(version)}`),
      async writeBundle({dir:out}){
        writeFileSync(out+'/share.jpg',card)
        writeFileSync(out+'/index.html',bootstrap(readFileSync(out+'/index.html','utf8'),version))
        await icons(out)
        // The MIT grant stays with the built files. It is not drawn in the game.
        const root = fileURLToPath(new URL('.', import.meta.url))
        for (const name of ['LICENSE-2.5d', 'THIRD_PARTY_NOTICES.md']) cpSync(join(root, name), join(out, name))
      }
    },{
      // The island map's tiles, made by tools/island from open city data.
      name:'island',
      writeBundle({dir:out}){
        if(existsSync('data/island/index.json'))cpSync('data/island',out+'/island',{recursive:true,filter:src=>!src.endsWith('.md')&&!src.endsWith('centreline.json')})
      }
    },{
      name:'scene-blocks',
      async writeBundle({dir:out}){
        mkdirSync(out+'/scene',{recursive:true})
        for(const [pack,parts] of blocks)for(const {url,offset,length} of parts){
          writeFileSync(out+'/'+url,pack.subarray(offset,offset+length))
        }
      }
    }]
  }
})
