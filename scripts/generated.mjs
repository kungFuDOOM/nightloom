// Copy the packed scene, people and recorded sound from out/ into generated/,
// which is committed so the static build (Vercel) needs no Python or FFmpeg.
import {cpSync,mkdirSync,rmSync,existsSync} from 'node:fs'
rmSync('generated',{recursive:true,force:true})
mkdirSync('generated/sound',{recursive:true})
cpSync('out/pack.bin','generated/pack.bin')
for(const name of ['rooftops','crossings'])cpSync(`out/sound/${name}.mp3`,`generated/sound/${name}.mp3`)
if(existsSync('out/people'))cpSync('out/people','generated/people',{recursive:true})
console.log('generated/ updated')
