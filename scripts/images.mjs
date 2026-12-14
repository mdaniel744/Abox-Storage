import fs from 'node:fs'
import sharp from 'sharp'
const {media}=JSON.parse(fs.readFileSync('.local/source/extra.json','utf8'))
fs.mkdirSync('public/media',{recursive:true})
const keys=[...new Set(Object.values(media))]
const file=fs.readdirSync('.local/originals').find(f=>f.includes('inter-var-normal')&&f.endsWith('woff2'))
if(file) fs.copyFileSync('.local/originals/'+file,'public/inter.woff2')
const worker=async()=>{
 while(keys.length){
  const key=keys.shift(),out='public/media/'+key+'.webp'
  if(fs.existsSync(out)) continue
  try{await sharp('.local/originals/'+key).rotate().resize({width:1680,height:1500,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toFile(out)}
  catch(e){console.error('Failed',key,e.message);process.exitCode=1}
 }
}
await Promise.all(Array.from({length:4},worker))
console.log('Saved',fs.readdirSync('public/media').length,'local images')
