// Download the open city data the island is built from, Manhattan only,
// into a folder outside the repository. Pages through the portal's query
// API without an app token, one request at a time with a pause between.
//
//   ISLAND_DATA=/path/to/raw node tools/island/fetch.mjs [--force]
//
// Writes one GeoJSON file per dataset (pages merged) and sources.json,
// which records each URL, the date fetched and the row count. Existing
// files are kept unless --force is given.
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {sources} from './sources.mjs'

const root=process.env.ISLAND_DATA
if(!root||process.argv.includes('--help')){
  console.log('Usage: ISLAND_DATA=<folder outside the repo> node tools/island/fetch.mjs [--force]\n'+
    'Downloads the Manhattan building footprints, tax lots, shoreline, parks and street centrelines.')
  process.exit(root?0:1)
}
const force=process.argv.includes('--force')
const raw=join(root,'raw')
mkdirSync(raw,{recursive:true})
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const PAGE=5000

async function get(url){
  for(let attempt=0;;attempt++){
    const response=await fetch(url,{headers:{'User-Agent':'data-client/1.0',Accept:'application/json'}})
    if(response.ok)return response.json()
    // Without a token the portal may ask for a slower pace.
    if(attempt<5&&(response.status===429||response.status>=500)){
      await wait(2000*2**attempt)
      continue
    }
    throw new Error(response.status+' '+url)
  }
}

const log=existsSync(join(raw,'sources.json'))?JSON.parse(readFileSync(join(raw,'sources.json'),'utf8')):{}
for(const source of sources){
  const file=join(raw,source.name+'.geojson')
  if(existsSync(file)&&!force){
    console.log('kept',source.name)
    continue
  }
  const features=[]
  const base=`https://data.cityofnewyork.us/resource/${source.id}.geojson`
  for(let offset=0;;offset+=PAGE){
    const query=new URLSearchParams({$select:source.select,$where:source.where,$order:':id',$limit:PAGE,$offset:offset})
    const page=await get(base+'?'+query)
    features.push(...page.features)
    process.stdout.write(`\r${source.name}: ${features.length}`)
    if(page.features.length<PAGE)break
    await wait(600)
  }
  process.stdout.write('\n')
  writeFileSync(file,JSON.stringify({type:'FeatureCollection',features}))
  log[source.name]={dataset:source.title,agency:source.agency,id:source.id,
    page:`https://data.cityofnewyork.us/d/${source.id}`,query:base+'?$where='+source.where,
    fetched:new Date().toISOString(),rows:features.length}
  writeFileSync(join(raw,'sources.json'),JSON.stringify(log,null,1))
  await wait(600)
}
