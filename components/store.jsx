'use client'
import {useState,useEffect,createContext,useContext,useRef} from 'react'
import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {Truck,Mail,Phone,Search,ShoppingCart,ChevronDown,ArrowUpRight,Menu,X,ArrowRight} from 'lucide-react'
import {shop,cart,checkout,email,phone,quote,pool,matches,money,cap} from '../lib/common'
import {Logo} from './ui'
const Context=createContext(null)
export const useStore=()=>useContext(Context)
const storage='abox-cart-v1'
export function Store({items,categories,legal,children}){
 const [bag,setBag]=useState({}),[ready,setReady]=useState(false)
 useEffect(()=>{
  try{
   const saved=JSON.parse(localStorage.getItem(storage)||'{}')
   setBag(Object.fromEntries(Object.entries(saved).filter(([id,q])=>items.some(p=>p.id===+id)&&Number.isInteger(q)&&q>0&&q<100)))
  }catch{}
  setReady(true)
 },[items])
 useEffect(()=>{if(ready)try{localStorage.setItem(storage,JSON.stringify(bag))}catch{}},[bag,ready])
 function change(id,count){setBag(prev=>({...prev,[id]:Math.min(99,Math.max(0,count))}))}
 const lines=items.filter(p=>bag[p.id]>0).map(p=>({...p,qty:bag[p.id]}))
 const total=lines.reduce((sum,p)=>sum+p.price*p.qty,0)
 const count=lines.reduce((sum,p)=>sum+p.qty,0)
 return <Context.Provider value={{items,categories,bag,lines,total,change,count,ready,clear:()=>setBag({})}}>
  <Header legal={legal}/>{children}
 </Context.Provider>
}
function Header({legal}){
 const {count,categories,items}=useStore()
 const path=usePathname()
 const [panel,set]=useState(''),[q,setQ]=useState('')
 const root=useRef(null),input=useRef(null)
 const close=()=>set('')
 const toggle=p=>set(v=>v===p?'':p)
 useEffect(()=>{close();setQ('')},[path])
 useEffect(()=>{
   if(panel==='search')input.current?.focus()
   const outside=e=>{if(!root.current?.contains(e.target))close()}
   const esc=e=>{if(e.key==='Escape')close()}
   document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc)
   return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc)}
 },[panel])
 const results=q.trim()?items.filter(p=>matches(p,q)).slice(0,5):[]
 const nav=[['/','Accueil'],[shop,'Notre boutique','shop'],[pool,'Piscine conteneur'],['/about/','À propos','about'],['/blog/','Blog']]
 const link=(href,label)=><Link key={href} onClick={close} href={href}>{label}</Link>
 return <header ref={root}>
  <div className="top"><div className="wrap"><span><Truck size={17}/>Livraison incluse en France, Belgique, Suisse et à Monaco</span><div><a href={'mailto:'+email}><Mail/>{email}</a><a href="tel:+33755522271"><Phone/>{phone}</a></div></div></div>
  <div className="navline" onMouseLeave={()=>{if(['shop','about'].includes(panel))close()}}>
   <div className="wrap navbar"><Logo/>
   <nav className="desktop" aria-label="Navigation principale">{nav.map(([href,label,drop])=>
    <div key={href} className={'navitem '+(path===href||drop==='shop'&&path.startsWith('/product')&&path!==pool?'active':'')} onMouseEnter={()=>{if(panel!=='search')set(drop||'')}}>
    <Link href={href} onClick={close}>{label}</Link>{drop&&<button aria-label={'Menu '+label} aria-expanded={panel===drop} onClick={()=>toggle(drop)}><ChevronDown size={15}/></button>}</div>)}</nav>
   <div className="navtools">
    <button aria-label="Rechercher" className="ico" aria-expanded={panel==='search'} onClick={()=>toggle('search')}>{panel==='search'?<X/>:<Search/>}</button>
    <Link href={cart} className="ico cart-icon" onClick={close} aria-label={'Panier, '+count+' articles'}><ShoppingCart/><b>{count}</b></Link>
    <Link className="btn nav-cta" href="/contact/" onClick={close}>Contactez-nous<ArrowUpRight size={18}/></Link>
    <button aria-label="Menu" className="ico burger" onClick={()=>toggle('mobile')} aria-expanded={panel==='mobile'}>{panel==='mobile'?<X/>:<Menu/>}</button>
   </div></div>
   {panel&&<section className={'flyout '+panel}>
   {panel==='shop'&&<div className="wrap mega"><div><h3>Notre boutique</h3><Link href={shop} className="text-link" onClick={close}>Tous les produits<ArrowRight size={16}/></Link></div>
    <div className="catlinks">{[29,24,79,74,81,83,85,82,84,26,27,23,25,21,86,89,87,88,90,91].map(id=>{const c=categories.find(c=>c.id===id);return link(c.url,cap(c.name))})}</div>
   </div>}
   {panel==='about'&&<div className="wrap aboutlinks">{link('/about/','À propos de nous')}{legal.map(c=>link(c.url,cap(c.name)))}</div>}
   {panel==='mobile'&&<div className="wrap mobilelinks">{nav.map(([url,label])=>link(url,label))}{link('/contact/','Contactez-nous')}{link(quote,'Demander un devis')}{link(checkout,'Passer à la caisse')}<details><summary>Catégories</summary>{categories.map(c=>link(c.url,c.name))}</details></div>}
   {panel==='search'&&<div className="wrap search-panel">
    <form action={shop}><Search/><input ref={input} name="q" aria-label="Rechercher un produit" value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher un conteneur, une référence…"/><button className="btn" aria-label="Afficher les résultats"><ArrowRight/></button></form>
    {results.map(p=><Link key={p.id} href={p.url} onClick={close}><img alt="" src={p.image.src}/><span>{p.name}</span><b>{money(p.price)}</b></Link>)}
    {q.trim()&&!results.length&&<p>Aucun produit trouvé.</p>}
   </div>}
   </section>}
  </div>
 </header>
}
