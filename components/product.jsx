import Link from 'next/link'
import {cat,items,site,tags,page} from '../lib/catalog'
import {shop,shipping} from '../lib/common'
import {Card,Crumbs,Heading,Html} from './ui'
import {Gallery,Buy} from './catalogue'
export default function Product({p}){
 const related=items.filter(i=>i.id!==p.id&&i.cats.some(c=>p.cats.includes(c))).sort((a,b)=>Number(b.cats.includes(p.cats.at(-1)))-Number(a.cats.includes(p.cats.at(-1)))).slice(0,4)
 const json={'@context':'https://schema.org','@type':'Product',name:p.name,description:p.summary,image:p.images.map(i=>site+i.src),sku:p.sku||undefined,url:site+p.url,offers:{'@type':'Offer',price:(p.price/100).toFixed(2),priceCurrency:'EUR',availability:'https://schema.org/InStock',url:site+p.url}}
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(json).replace(/</g,'\\u003c')}}/>
 <Crumbs name={p.name} trail={[{url:shop,name:'Boutique'},cat(p.cats[0])]}/>
 <div className="wrap product-detail">
  <Gallery images={p.images}/>
  <div className="summary"><Link href={cat(p.cats.at(-1)).url} className="overline">{cat(p.cats.at(-1)).name}</Link>
   <h1>{p.name}</h1>
   <p>{p.summary.length>238?p.summary.slice(0,225).replace(/\s\S*$/,'')+'…':p.summary}</p>
   {p.summary.length>238&&<a className="text-link" href="#description">Lire la description</a>}
   <Buy id={p.id}/>
   {p.sku&&<small>Référence : {p.sku}</small>}
   {p.attrs.map(([name,value])=><small key={name}>{name} : {value}</small>)}
  </div>
 </div>
 <section className="wrap detail-content" id="description">
 <h2>Description</h2>{p.short!==p.html&&(p.summary.length>238||p.short.includes("<a ")||p.short.includes("<table"))&&<Html html={p.short}/>}<Html html={p.html}/>
 <details><summary>Livraison et retours</summary><Html html={page('expedition-et-retour').html}/><Link className="text-link" href={shipping}>Politique d’expédition et de retour</Link></details>
 {!!p.tags.length&&<div className="tags">{tags.filter(t=>p.tags.includes(t.id)).map(t=><Link key={t.id} prefetch={false} href={t.url}>{t.name}</Link>)}</div>}
 </section>
 {!!related.length&&<div className="pale"><section className="block wrap"><Heading action="Voir tous nos produits">Produits similaires</Heading><div className="product-grid">{related.map(i=><Card key={i.id} p={i}/>)}</div></section></div>}
 </>
}
