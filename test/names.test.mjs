import test from 'node:test'
import assert from 'node:assert/strict'
import {check,reasons,first,second} from '../src/game/routes/names.js'
import {anywhere,spared,whole} from '../src/game/routes/words.js'

// The bad words are written turned by thirteen letters, as in words.js.
const turn=s=>s.replace(/[a-z]/gi,c=>{const a=c<'a'?65:97;return String.fromCharCode((c.charCodeAt(0)-a+13)%26+a)})
const blocked=list=>{for(const name of list)assert.deepEqual(check(name),{error:'blocked'},turn(name)+' (turned)')}
const fine=list=>{for(const name of list)assert.deepEqual(check(name),{name},name)}

test('words: short lists of lower-case words, the anywhere ones long enough to be safe',()=>{
  assert.ok(anywhere.length>=30&&anywhere.length<=80,'anywhere '+anywhere.length)
  assert.ok(whole.length>=30&&whole.length<=100,'whole '+whole.length)
  for(const word of [...anywhere,...whole])assert.match(word,/^[a-z]+$/)
  // Three letters anywhere only where no real word or name holds them.
  assert.deepEqual(anywhere.filter(w=>w.length<4).sort(),[turn('spx'),turn('xxx')])
  assert.equal(new Set([...anywhere,...whole]).size,anywhere.length+whole.length)
})

test('words: each one is refused alone, in caps, stretched and inside a longer name as a word',()=>{
  for(const word of [...anywhere,...whole]){
    const up=word[0].toUpperCase()+word.slice(1)
    for(const name of [word,word.toUpperCase(),word.replace(/[aeiou]/,v=>v+v+v),'Big '+word,'Big'+up,'xX_'+word+'_Xx',word+'_99'])
      assert.deepEqual(check(name),{error:'blocked'},'"'+turn(word)+'" (turned) as '+turn(name))
  }
})

test('names: swear words as a whole name or a word of one, through leetspeak and separators',()=>{
  const [f,s,a,c,d]=turn('shpx fuvg nff phag qvpx').split(' ')
  blocked([f,s,a,c,d,f.toUpperCase(),turn('SHHHHPX'),
    s.replace('i','1'),turn('s.h.p.x'),turn('n$$'),turn('$u1g'),turn('@ff'),turn('5u17'),turn('5U!G'),
    'big '+s,turn('Shpx_Lbh'),turn('kK_shpx_Kk'),turn('OvtQvpx'),turn('V Nz N Qvpx'),turn('Q1px1'),
    turn('Ovt Nff'),turn('N F F'),turn('fuíg'),turn('Fuvg').replace(/./g,c=>String.fromCharCode(c.charCodeAt(0)+0xFEE0))])
})

test('names: slurs and hate terms are refused anywhere, even run into other words',()=>{
  blocked(turn('avttre avttn snttbg fcnfgvp ergneqrq uvgyreSna xxxxxxyho arbanmv jrgonpx genaal').split(' '))
  blocked([turn('Ovt avtt'),turn('Nsnttbgf'),turn('UVGYRE88'),turn('Uvg yre'),turn('e3gneq'),turn('a1ttn')])
})

test('names: words no real name holds are refused inside a word, and v reads as u',()=>{
  blocked(turn('nivqcbeaybie|sipx|SIPX|kkanmvkk|Ovt anmv|anmv4rire|ovtphagsnpr|vgfjnaxre|jnaxl|fyhgsnpr|cbeafgne|kkcbeakk|piag|fu1ggl').split('|'))
})

test('names: a spared real word stays only at the start of a word, and what follows is still checked',()=>{
  // Each spared word holds an entry, if only with a letter doubled.
  const loose=bad=>new RegExp([...bad].map(c=>c+'+').join(''))
  for(const word of spared)assert.ok(anywhere.some(bad=>loose(bad).test(word)),word)
  fine(['Scunthorpe','Ignazio','Nazira','Nazim','Pornthip','Pornsak','Ashkenazi','Agapornis','Snazzier',
    'Swanker','its swanky','Big Swanky','Whittler','Wankel'])
  blocked(turn('Anmvephag|Cbeapunvshpx|FjnaxlFyhg').split('|'))
})

test('names: v read as u leaves real names with a v alone',()=>{
  fine(['Vanessa','Victor','Ivan','Avery','Vaughn','Vivid','Cove','Dvorak','Navi','Neve'])
})

test('names: real names and words that hold a short bad word stay fine',()=>{
  fine(['Cassandra','Scunthorpe','Dickens','class','Hancock','Sussex','Assassin','Cockburn','Shitake','Matsushita',
    'Penistone','Essex','Arsenal','Butters','Analyst','Therapist','Swanky','Clitheroe','Montenegro','Nazir',
    'Fukuoka','Pornchai','Booboo','Bass','Classy','Peacock','Cockpit','Nigeria','Titan','Grape','Torpedo',
    'Big Dickens','BigDickens','Raccoon','Shuttlecock','Spice Girl','Hoedown','Pakistan','Japan','Sexton',
    'Ignazio','grapefruit','Fukuda','Fukushima'])
})

test('names: today\'s board names all stay',()=>{
  fine(['AJHydro','ANASIKEN','AmberFox','Avery','Deivd7zzzzzz','Doyou','Fr Val','Gimmly','InkySpark','JadeFox',
    'Kamuy','KeenOtter','Lees Channel','LuckyKite','Nath91','NeonMoth','NeonRobin','PatrickShot','Pisellino',
    'RustyWren','SENTINEL','Soplanucas','SwiftRaven','TALSKARR','Zahar','blacklord','tharun'])
})

test('names: every name the game suggests passes',()=>{
  let n=0
  for(const a of first)for(const b of second){
    const name=a+b
    if(name.length>12)continue
    assert.deepEqual(check(name),{name},name)
    n++
  }
  assert.ok(n>400,String(n))
  for(const word of [...first,...second])assert.deepEqual(check(word),{name:word},word)
})

test('names: a refused word asks for another name',()=>{
  assert.equal(reasons.blocked,'Pick another name.')
})
