import data from '../data/catalogue.json'
export const {pages,products,posts,categories,tags,blogs,aliases}=data
export const site='https://aboxstorage.com'
export const page=slug=>pages.find(p=>p.slug===slug)
export const cat=id=>categories.find(c=>c.id===id)
export const items=products.map(({id,name,url,sku,cats,price,regular,images})=>({id,name,url,sku,cats,price,regular,image:images[0],category:cat(cats.at(-1)).name}))
export const item=id=>items.find(p=>p.id===id)
export const nonIndex=['626-2','627-2','request-quote','enquiry-cart','services']
export const collections={product:products,page:pages,category:categories,tag:tags,post:posts,blog:blogs}
export const routes=new Map(Object.entries(collections).flatMap(([kind,rows])=>rows.map(p=>[p.url,{kind,record:p}])))
export function resolve(slug=[]){
 const raw=slug.length?'/'+slug.join('/')+'/':'/'
 const url=decodeURI(raw.replace(/\/page\/\d+\/$/,'/'))
 const index=Number(raw.match(/\/page\/(\d+)\/$/)?.[1]||1)
 const match=routes.get(url)
 return {url,index,...match,raw}
}
export const government=pages.filter(p=>p.html)
export function metadataFor(record,kind,index=1){
 const name=record.name
 const title=(record.meta?.title||name+' | Abox Storage')+(index>1?' – Page '+index:'')
 const description=record.meta?.description||(record.summary||record.html?.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()||'').slice(0,160)
 const image=record.images?.[0]?.src||(typeof record.image==='string'&&record.image)||'/port.webp'
 const url=site+record.url+(index>1?'page/'+index+'/':'')
 return {title,description,keywords:record.meta?.keywords||undefined,alternates:{canonical:url},
 openGraph:{title,description,url,images:[image],type:kind==='post'?'article':'website',locale:'fr_FR'},
 ...(nonIndex.includes(record.slug)?{robots:{index:false,follow:true}}:{})}
}
