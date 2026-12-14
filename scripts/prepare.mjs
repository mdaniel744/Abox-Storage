import fs from 'node:fs'
import {createRequire} from 'node:module'
const {parse}=createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const read=f=>JSON.parse(fs.readFileSync('.local/source/'+f,'utf8').replace(/^\uFEFF/,''))
const x=read('wordpress.txt')
const {seo,media,groups}=read('extra.json')
const text=s=>parse(s||'').text.replace(/\s+/g,' ').trim()
const path=url=>decodeURIComponent(new URL(url,'https://aboxstorage.com').pathname)
const img=url=>media[url]?'/media/'+media[url]+'.webp':null
const images=node=>node.querySelectorAll('img').map(n=>({src:img(n.getAttribute('src')),alt:n.getAttribute('alt')||''})).filter(i=>i.src)
const words=s=>text(s).replaceAll('%sep%','|').replaceAll('%sitename%','Abox Storage')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const meta=id=>({title:words(seo[id]?.title),description:words(seo[id]?.description),keywords:words(seo[id]?.focus_keyword)})
const tags=[...new Map(x.products.flatMap(p=>p.tags.map(t=>[t.id,{id:t.id,name:text(t.name),url:path(t.link)}]))).values()]
const canon=new Set([...x.pages,...x.posts,...x.products,...x.categories,...x.blogCats].map(o=>path(o.permalink||o.link)).concat(tags.map(t=>t.url)))
const aliases={
 '/neuf-premier-voyage-occasion/':'/neuf-premier-voyage-ou-occasion/',
 '/conteneur-occasion/':'/conteneur-20-pieds-occasion/',
 '/amenager-un-conteneur/':'/container-amenage/',
 '/studio-de-jardin-conteneur/':'/container-amenage/',
 '/types-conteneur-20-pieds/':'/conteneur-20-pieds/',
 '/conteneur-pas-cher-prix-reels-2026-guide-complet/':'/conteneur-prix/',
 '/product/piscine-container-20-pieds-infinity/':'/product/piscine-container-a-debordement/',
 '/product/container-high-cube-20-pieds-avec-plancher-en-acier/':'/product/container-high-cube-20-pieds-plancher-acier/',
 '/conteneur-maritime-premier-voyage-de-20-pieds/':'/product/conteneur-20-pieds-premier-voyage/',
 '/product/piscine-container-40-pieds-sport/':'/product-category/piscine-conteneur/',
 '/conteneur-maritime-40-pieds-high-cube/':'/conteneur-40-pieds/',
 '/conteneur-40-pieds-high-cube-a-vendre/':'/conteneur-40-pieds/',
 '/acheter-conteneur-suisse/':'/expedition-et-retour/',
 '/acheter-conteneur-belgique/':'/expedition-et-retour/',
 '/garage-conteneur/':'/container-amenage/',
 '/conteneur-bar-demontable-3x2/':'/product-category/conteneur-demontable/bar-a-conteneur-conteneur-demontable/',
 '/conteneur-maritime-doccasion/':'/conteneur-20-pieds-occasion/',
 '/home/':'/'
}
for(const obj of [...x.products,...x.categories]){
 const short='/'+decodeURIComponent(obj.slug)+'/'
 if(!canon.has(short))aliases[short]=path(obj.permalink)
}
const review=new Set()
function href(s){
 try{
 const u=new URL(s,'https://aboxstorage.com')
 if(['mailto:','tel:'].includes(u.protocol))return s
 if(!['http:','https:'].includes(u.protocol))return ''
 if(!['aboxstorage.com','www.aboxstorage.com'].includes(u.hostname)){
   if(['fr.wikipedia.org','www.service-public.fr','www.cnil.fr','ec.europa.eu','support.namecheap.com'].includes(u.hostname))return s
   review.add(s);return ''
 }
 const rel=path(u)
 if(canon.has(rel))return rel+u.hash
 if(canon.has(aliases[rel]))return aliases[rel]
 review.add(s);return ''
 }catch{return ''}
}
const allowed=new Set('h2 h3 h4 h5 h6 p ul ol li strong em b i small del sub sup span table tr thead tbody th td tfoot caption blockquote figure figcaption code pre dl dt dd details summary mark'.split(' '))
function clean(n){
 if(n.nodeType===3)return esc(n.text)
 const tag=n.rawTagName?.toLowerCase()
 if(['style','script','button','select','noscript','iframe','svg','object','form','template'].includes(tag))return ''
 if(tag==='br'||tag==='hr')return '<'+tag+'>'
 if(tag==='img'){
  const src=img(n.getAttribute('src'))
  return src?'<img loading="lazy" alt="'+esc(n.getAttribute('alt')||'')+'" src="'+src+'">':''
 }
 const inner=n.childNodes.map(clean).join('')
 if(tag==='a'){
   const url=href(n.getAttribute('href')||'')
   return url?'<a href="'+esc(url)+'">'+inner+'</a>':inner
 }
 if(!inner.trim())return ' '
 if(tag==='h1')return '<h2>'+inner+'</h2>'
 if(!allowed.has(tag))return inner
 const attrs=['td','th'].includes(tag)?['colspan','rowspan'].filter(k=>/^\d+$/.test(n.getAttribute(k))).map(k=>' '+k+'="'+n.getAttribute(k)+'"').join(''):''
 return '<'+tag+attrs+'>'+inner+'</'+tag+'>'
}
const html=s=>clean(parse(s||'')).trim()
const categories=x.categories.map(c=>({id:c.id,name:text(c.name),url:path(c.permalink),parent:c.parent,html:html(c.description)}))
const products=x.products.map(p=>{
 const cats=groups[p.id]||p.categories.map(c=>c.id)
 for(const c of [...cats]){const parent=categories.find(g=>g.id===c)?.parent;if(parent&&!cats.includes(parent))cats.unshift(parent)}
 const pics=p.images.map(i=>({src:img(i.src),alt:text(i.alt)||text(p.name),name:text(i.name)})).filter(i=>i.src)
 if(!pics.length||!cats.length||p.prices.currency_minor_unit!==2||p.prices.currency_code!=='EUR')throw Error(p.slug)
 return {id:p.id,url:path(p.permalink),name:text(p.name),sku:p.sku,price:+p.prices.price,regular:+p.prices.regular_price,
  tags:p.tags.map(t=>t.id),cats,images:pics,short:html(p.short_description),html:html(p.description),summary:text(p.short_description),
  attrs:p.attributes.map(a=>[text(a.name),a.terms.map(t=>text(t.name)).join(', ')]),meta:meta(p.id)}
})
const pages=x.pages.map(p=>{
 const el=parse(p.content.rendered)
 const structured=['about','home','contact','services'].includes(p.slug)
 const page={url:path(p.link),slug:p.slug,name:text(p.title.rendered),meta:meta(p.id)}
 if(structured){
  const lines=el.structuredText.split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean)
  const pics=images(el)
  if(p.slug==='home'){
   const ids=el.querySelectorAll('a').map(a=>products.find(p=>p.url===a.getAttribute('href')?.replace('https://aboxstorage.com',''))?.id).filter(Boolean)
   Object.assign(page,{featured:ids.slice(0,5),best:ids.slice(5),headline:lines[0],lead:lines[1],heading:lines[4],
     needs:[5,7,9].map((i,j)=>({name:lines[i],copy:lines[i+1],image:pics[j]})),
     benefits:[11,13,15,17].map(i=>[lines[i],lines[i+1]]),
     listings:lines[19],intro:lines.slice(34,38),image:pics[8],why:lines[39],faqs:[40,42,44,46].map(i=>[lines[i],lines[i+1]]),end:lines[48],
     bestHeading:lines[49],blogHeading:lines[61],reviewHeading:lines[68],
     reviews:[69,72].map((i,j)=>({copy:lines[i],name:lines[i+1],date:lines[i+2],image:pics.at(j-2)}))})
  }else Object.assign(page,{lines,images:pics})
 }else if([2423,2421,2419,2357,754].includes(p.id)){
  const first=el.querySelector("h2")
  if(first?.rawTagName==='h2'&&p.slug!=='mentions-legales'){
    page.name=first.text.trim()
    first.remove()
  }
  page.html=clean(el).trim()
 }
 return page
})
const posts=x.posts.map(p=>{
 const el=parse(p.content.rendered),featured=p._embedded?.['wp:featuredmedia']?.[0]
 const heading=el.querySelector('h1')
 const title=heading?.text.trim()||text(p.title.rendered)
 if(heading)heading.remove()
 return {id:p.id,name:text(p.title.rendered),title,url:path(p.link),meta:meta(p.id),cats:p.categories,
  image:img(featured?.source_url)||images(el)[0]?.src||null,date:p.date.slice(0,10),html:clean(el).trim(),summary:el.querySelector('p')?.text.trim().slice(0,210)||''}
})
const blogs=x.blogCats.map(c=>({id:c.id,name:text(c.name),url:path(c.link)}))
const payload={pages,products,categories,tags,posts,blogs,aliases}
fs.writeFileSync('data/catalogue.json',JSON.stringify(payload,null,2))
fs.writeFileSync('data/review.json',JSON.stringify({excludedArticles:x.postIndex.filter(p=>!posts.some(a=>p.id===a.id)).map(p=>p.link),unlinked:[...review],ignoredBlankImages:[...new Set(x.products.flatMap(p=>p.images.filter(i=>!img(i.src)).map(i=>i.src)))]},null,2))
console.log('URLs',canon.size,'products',products.length,'media references',products.reduce((n,p)=>n+p.images.length,0),'unresolved',review)
