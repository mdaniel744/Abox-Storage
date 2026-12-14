// Read-only import of published content. Never supplies credentials or touches order data.
import fs from 'node:fs'
const origin='https://aboxstorage.com'
const base='.local/source/'
fs.mkdirSync(base,{recursive:true})
const save=(name,data)=>fs.writeFileSync(base+name+'.json',JSON.stringify(data))
async function request(path){
  let last
  for(let i=0;i<3;i++){
    try{
      const res=await fetch(origin+path,{signal:AbortSignal.timeout(65000),headers:{'User-Agent':'AboxStorage content migration/1.0'}})
      if(!res.ok)throw Error(path+' HTTP '+res.status)
      return res
    }catch(e){last=e;await new Promise(resolve=>setTimeout(resolve,1200*(i+1)))}
  }
  throw last
}
async function read(name,route){
  let all=[]
  for(let page=1;page<=200;page++){
    const url='/wp-json/'+route+(route.includes('?')?'&':'?')+'per_page=100&page='+page
    const res=await request(url)
    const records=await res.json()
    if(!Array.isArray(records))throw Error('Unexpected WordPress response')
    save(name+page,records); all=all.concat(records)
    console.log(name,page,records.length)
    if(records.length<100 || page>=Number(res.headers.get('x-wp-totalpages')||Infinity))break
  }
  return all
}
const optional=async(name,...args)=>{try{return await read(name,...args)}catch(e){console.warn(e.message);return []}}
const products=await read('products','wc/store/v1/products')
await read('categories','wc/store/v1/products/categories')
await read('pages','wp/v2/pages?_fields=id,title,link,content,slug,excerpt,featured_media,modified,parent,yoast_head_json')
await optional('blogCats','wp/v2/categories')
await optional('reviews','wc/store/v1/products/reviews')
await optional('productTags','wc/store/v1/products/tags')
const posts=await read('postIndex','wp/v2/posts?_fields=id,link,title,slug,categories,modified')
const ids=posts.filter(p=>/conteneur|container|stockage|abri|piscine|reservoir|réservoir|abox|transport|entrepôt|modulaire|maritime|logistique|bureau|carburant|toilette|mobilier|frigorifique/i.test(p.title.rendered+' '+p.slug)).map(p=>p.id)
for(let i=0;i<ids.length;i+=50){
  const res=await request('/wp-json/wp/v2/posts?per_page=50&_embed=wp:featuredmedia&include='+ids.slice(i,i+50).join(','))
  save('posts'+(1+i/50),await res.json())
}
const home=await request('/')
fs.writeFileSync(base+'home.html',await home.text())
const loadRecords=name=>fs.readdirSync(base).filter(k=>k.startsWith(name)&&k.endsWith('.json')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).flatMap(k=>JSON.parse(fs.readFileSync(base+k,'utf8')))
fs.writeFileSync(base+'wordpress.txt',JSON.stringify(Object.fromEntries(['products','categories','pages','blogCats','posts','postIndex','reviews'].map(k=>[k,loadRecords(k)]))))
console.log('Imported '+products.length+' products and '+ids.length+' matching articles.')
