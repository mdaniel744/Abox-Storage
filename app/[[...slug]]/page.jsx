import {permanentRedirect,notFound,redirect} from 'next/navigation'
import {routes,resolve,aliases,metadataFor,products,posts,page} from '../../lib/catalog'
import {shop} from '../../lib/common'
import {Crumbs,Html} from '../../components/ui'
import {Home,Article,Services,About,StoryGrid} from '../../components/sections'
import {Catalogue} from '../../components/catalogue'
import Product from '../../components/product'
import {RequestForm,Basket} from '../../components/forms'

export async function generateMetadata({params}){
 const {record,kind,index}=resolve((await params).slug)
 return record?metadataFor(record,kind,index):{}
}
export default async function Route({params,searchParams}){
 const {url,index,raw,record:p,kind}=resolve((await params).slug)
 if(aliases[url]&&routes.has(aliases[url]))permanentRedirect(aliases[url])
 if(!p||index<1)notFound()
 const listing=p.slug==='notre-boutique'||['category','tag'].includes(kind)
 if(index!==1&&!listing)notFound()
 if(listing){
  const query=await searchParams
  const tagIds=kind==='tag'?products.filter(i=>i.tags.includes(p.id)).map(i=>i.id):null
  const n=tagIds?.length??(kind==='category'?products.filter(i=>i.cats.includes(p.id)).length:products.length)
  if(index>Math.ceil(n/12))notFound()
  return <><Crumbs name={p.name} trail={url===shop?[]:[{url:shop,name:'Boutique'}]}/><div className="wrap shop-page"><h1>{p.name}</h1>
   <Catalogue key={raw+query.q} category={kind==='category'?p.id:null} tagIds={tagIds} initialQ={String(query.q||query.s||'').slice(0,120)} index={index} url={url}/>
   {p.html&&<div className="category-text"><Html html={p.html}/></div>}
  </div></>
 }
 if(kind==='product')return <Product p={p}/>
 if(kind==='post')return <Article entry={p} blog/>
 if(kind==='blog'||p.slug==='blog')return <><Crumbs name={p.name}/><div className="wrap article"><h1>{p.name}</h1><StoryGrid stories={kind==='blog'?posts.filter(s=>s.cats.includes(p.id)):posts}/></div></>
 if(p.slug==='home'){
  const query=await searchParams
  if(query.s)redirect(shop+'?q='+encodeURIComponent(String(query.s)))
  return <Home/>
 }
 if(p.slug==='about')return <About entry={p}/>
 if(p.slug==='services')return <Services entry={p}/>
 if(p.html)return <Article entry={p}/>
 if(['626-2','enquiry-cart'].includes(p.slug))return <><Crumbs name="Panier"/><Basket enquiry={p.slug==='enquiry-cart'}/></>
 const query=await searchParams
 const mode=p.slug==='627-2'?'order':p.slug==='request-quote'||query.produit?'quote':'contact'
 const qty=Math.max(1,Math.min(99,Math.trunc(Number(query.quantite)||1)))
 const initial=query.panier==='1'?'bag':products.some(i=>i.id===+query.produit)?[{id:+query.produit,qty}]:[]
 return <><Crumbs name={mode==='order'?'Passer à la caisse':mode==='quote'?'Demander un devis':'Contactez-nous'}/>
 <RequestForm key={mode+JSON.stringify(initial)} mode={mode} initial={initial} contact={page('contact').lines}/></>
}
