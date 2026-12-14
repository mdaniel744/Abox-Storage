import http from 'node:http'
import {createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import next from 'next'
const require=createRequire(import.meta.url)
const {parse}=require('next/dist/compiled/node-html-parser')
const {products,pages,categories,tags,posts,blogs,aliases}=require('../data/catalogue.json')
const expected=[...pages,...products,...categories,...tags,...posts,...blogs]
const links=new Set(),images=new Set(),errors=[]
const expectedURLs=new Set(expected.map(p=>p.url))
const dir=path.resolve('.local','checks')
fs.mkdirSync(dir,{recursive:true})
process.env.ABOX_TEST_DIR=dir
const host='127.0.0.1'
const port=4399
const app=next({dev:false,hostname:host,port})
await app.prepare()
const handle=app.getRequestHandler()
const server=http.createServer((req,res)=>handle(req,res))
await new Promise(r=>server.listen(port,host,r))
const base='http://'+host+':'+port
const get=async (url,status=200)=>{
 const res=await fetch(base+url)
 const html=await res.text()
 assert.equal(res.status,status,url+' HTTP '+res.status)
 return html
}
async function check(p){
 const body=await get(p.url)
 const page=parse(body)
 assert(!body.includes('NEXT_HTTP_ERROR_FALLBACK;404')&&!body.includes('Application error:'),'render error '+p.url)
 assert(page.querySelector('title')&&page.querySelector('main'),'missing layout '+p.url)
 const canonical=decodeURI(page.querySelector('link[rel="canonical"]')?.getAttribute('href')||'')
 assert.equal(canonical,'https://aboxstorage.com'+p.url)
 if(p.price){
   assert.equal(page.querySelector('h1').text,p.name)
   const product=JSON.parse(page.querySelector('script[type="application/ld+json"]').rawText)
   assert.equal(product.offers.price,(p.price/100).toFixed(2))
   assert(page.querySelector('.summary .price')&&page.querySelector('.rich'))
 }
 const hrefs=page.querySelectorAll('a').map(a=>a.getAttribute('href')).filter(Boolean)
 for(const s of hrefs.filter(l=>l.startsWith('/'))) links.add(decodeURI(s.split(/[?#]/)[0]))
 for(const i of page.querySelectorAll('img'))images.add(i.getAttribute('src'))
 if(p.url==='/')console.log('Home:',page.querySelector('h1').text,'HTML bytes',body.length)
}
try{
 const queue=[...expected]
 for(const c of [{url:'/notre-boutique/'},...categories]){
  const n=products.filter(p=>!c.id||p.cats.includes(c.id)).length
  for(let i=2;i<=Math.ceil(n/12);i++){
   const url=c.url+'page/'+i+'/'
   expectedURLs.add(url)
   queue.push({url})
  }
 }
 const worker=async()=>{while(queue.length){
   const p=queue.shift()
   try{await check(p)}catch(e){errors.push([p.url,e.message.slice(0,230)])}
 }}
 await Promise.all(Array.from({length:4},worker))
 console.log('Checked',expectedURLs.size,'routes including pagination. Errors',errors.length,errors.slice(0,5))
 const broken=[...links].filter(l=>!expectedURLs.has(l)&&!aliases[l])
 console.log('Internal links',links.size,'unresolved',broken.slice(0,12))
 const missing=[...images].filter(src=>!src||!fs.existsSync('public'+src))
 console.log('Distinct images',images.size,'missing',missing)
 const sitemap=await get('/sitemap.xml')
 for(const p of products)assert(sitemap.includes(encodeURI(p.url)),p.url+' not in sitemap')
 await get('/robots.txt')
 await get('/page-inexistante-test/',404)
 await get('/notre-boutique/page/99/',404)
 const contact={first:'Test',last:'Preview',email:'local@example.test',phone:'0100000000',message:'Essai',subject:'Test'}
 const values={...contact,country:'FR',postal:'75001',city:'Paris',street:'Adresse test',method:'bank',terms:'on'}
 const items=[{id:products[0].id,qty:2,price:1}]
 const send=async(mode,values,items,status=201)=>{
  const res=await fetch(base+'/api/requests/',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({mode,values,items})})
  const result=await res.json()
  assert.equal(res.status,status,JSON.stringify(result))
  return result
 }
 const order=await send('order',values,items)
 assert.equal(order.total,products[0].price*2)
 assert(fs.existsSync(path.join(dir,order.reference+'.json')))
 await send('contact',contact,[])
 await send('quote',values,items)
 await send('order',{...values,terms:''},items,400)
 await send('order',values,[{id:products[0].id,qty:-1}],400)
 await send('order',values,[{id:-900,qty:2}],400)
 await send('quote',{...values,street:''},items,400)
 console.log('Order, quote, contact and invalid requests passed.')
 assert(!errors.length&&!broken.length&&!missing.length)
 console.log('PASS')
}catch(error){console.error(error);process.exitCode=1}finally{
 server.closeAllConnections();server.close();await app.close()
}
