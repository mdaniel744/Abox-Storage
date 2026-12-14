'use client'
import {useState,useEffect,useRef} from 'react'
import {useRouter} from 'next/navigation'
import Link from 'next/link'
import {Minus,Plus,ChevronLeft,ChevronRight,Expand,X,ShoppingCart,Search,SlidersHorizontal,Truck,ArrowRight} from 'lucide-react'
import {shop,cart,quote,cap,simple,matches,shipping} from '../lib/common'
import {useStore} from './store'
import {Card,Price} from './ui'
const countText=n=>n+(n>1?' produits':' produit')
export function Catalogue({category,tagIds,index,url,initialQ}){
 const {items,categories}=useStore()
 const [q,setQ]=useState(initialQ),[sort,setSort]=useState('recent'),[size,setSize]=useState(''),[sale,setSale]=useState(false),[open,setOpen]=useState(false)
 const [current,go]=useState(index)
 function update(fn,value){fn(value);go(1)}
 const list=items.filter(p=>(!category||p.cats.includes(category))&&(!tagIds||tagIds.includes(p.id)))
 const lengths=[6,8,10,12,15,20,40]
 const inSize=(p,n)=>new RegExp('\\b'+n+'\\s*(pieds?|ft)\\b').test(simple(p.name))
 const sizes=lengths.filter(l=>list.some(p=>inSize(p,l)))
 const results=list.filter(p=>matches(p,q)&&(!sale||p.regular>p.price)&&(!size||inSize(p,size)))
 if(sort==='asc')results.sort((a,b)=>a.price-b.price)
 if(sort==='desc')results.sort((a,b)=>b.price-a.price)
 if(sort==='name')results.sort((a,b)=>a.name.localeCompare(b.name,'fr'))
 const total=Math.ceil(results.length/12)
 const catCount=id=>items.filter(p=>p.cats.includes(id)).length
 const filtered=q||size||sale||sort!=='recent'
 const reset=()=>{setQ('');setSize('');setSale(false);setSort('recent');go(1)}
 function jump(e,n){
  if(!filtered)return
  e.preventDefault();go(n);document.getElementById('boutique')?.scrollIntoView({block:'start'})
 }
 return <section id="boutique" className="listing">
  <div className="toolbar">
   <div className="searchbox"><Search size={20}/><input type="search" aria-label="Rechercher dans la boutique" placeholder="Rechercher un produit…" value={q} onChange={e=>update(setQ,e.target.value)}/></div>
   <button className="filter-trigger btn border" onClick={()=>setOpen(!open)} aria-expanded={open}><SlidersHorizontal size={16}/>Filtres</button>
   <span role="status">{countText(results.length)}</span><select aria-label="Trier les produits" value={sort} onChange={e=>update(setSort,e.target.value)}>
    <option value="recent">Les plus récents</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="name">Nom de A à Z</option>
   </select>
  </div>
  <div className="shop-grid">
   <aside className={open?'shown':''}>
    <div className="filters"><h3>Catégories</h3><Link className={url===shop?'selected':''} href={shop}>Tous les produits <span>{items.length}</span></Link>
     {categories.filter(c=>!c.parent).map(c=><div key={c.id}>
       <Link href={c.url} className={c.id===category?'selected':''}>{cap(c.name)} <span>{catCount(c.id)}</span></Link>
       {categories.filter(s=>s.parent===c.id).map(s=><Link href={s.url} key={s.id} className={'sub '+(s.id===category?'selected':'')}>{s.name}<span>{catCount(s.id)}</span></Link>)}
     </div>)}
    </div>
    {!!sizes.length&&<div className="filters"><h3>Longueur</h3><div className="sizes">{sizes.map(n=><button aria-pressed={size===n} key={n} onClick={()=>update(setSize,n===size?'':n)}>{n} pieds</button>)}</div></div>}
    <label className="check"><input type="checkbox" checked={sale} onChange={e=>update(setSale,e.target.checked)}/>En promotion</label>
    {filtered&&<button className="text-link" onClick={reset}>Réinitialiser les filtres</button>}
   </aside>
   <div>
    {current>total?<div className="empty"><h2>Aucun produit trouvé</h2><button className="btn" onClick={reset}>Réinitialiser</button></div>:
    <div className="product-grid results">{results.slice((current-1)*12,current*12).map(p=><Card p={p} key={p.id}/>)}</div>}
    {total>1&&<nav className="pagination" aria-label="Pages de produits">{Array.from({length:total},(_,i)=>
     <Link key={i} prefetch={false} href={i===0?url:url+'page/'+(i+1)+'/'} aria-current={current===i+1?'page':undefined} onClick={e=>jump(e,i+1)}>{i+1}</Link>)}</nav>}
   </div>
  </div>
 </section>
}
export function Qty({qty,onChange}){
 return <div className="qty"><button type="button" disabled={qty<=1} onClick={()=>onChange(qty-1)} aria-label="Diminuer la quantité"><Minus size={15}/></button>
 <input aria-label="Quantité" type="number" min={1} max={99} value={qty} onChange={e=>onChange(Math.max(1,Math.min(99,Math.trunc(+e.target.value))))}/>
 <button type="button" disabled={qty>=99} onClick={()=>onChange(qty+1)} aria-label="Augmenter la quantité"><Plus size={15}/></button></div>
}
export function Buy({id}){
 const {change,bag,items}=useStore(),p=items.find(i=>i.id===id)
 const [qty,set]=useState(1),router=useRouter()
 return <><Price p={p}/><div className="dispatch"><Truck size={20}/>Livraison incluse <Link href={shipping}>Voir les délais</Link></div>
 <div className="buyline"><Qty qty={qty} onChange={set}/><button className="btn" onClick={()=>{change(id,(bag[id]||0)+qty);router.push(cart)}}><ShoppingCart size={20}/>Ajouter au panier</button></div>
 <Link className="btn border stretch" href={quote+'?produit='+id+'&quantite='+qty}>Demander un devis <ArrowRight size={17}/></Link></>
}
export function Gallery({images}){
 const [n,set]=useState(0),ref=useRef(null),x=useRef(null)
 const scroll=useRef(null)
 const move=d=>set(i=>(i+d+images.length)%images.length)
 useEffect(()=>{const el=scroll.current?.children[n];if(el)scroll.current.scrollLeft=el.offsetLeft-scroll.current.offsetWidth/2+el.offsetWidth/2},[n])
 const photo=images[n]
 function slide(e){if(x.current===null)return;const d=x.current-e.changedTouches[0].clientX;if(Math.abs(d)>36)move(Math.sign(d));x.current=null}
 const content=<div className="photo" onTouchStart={e=>{x.current=e.touches[0].clientX}} onTouchEnd={slide}>
  <img src={photo.src} alt={photo.alt} title={photo.name} fetchPriority="high"/>
  {images.length>1&&<><button className="prev" onClick={()=>move(-1)} aria-label="Photo précédente"><ChevronLeft/></button><button className="next" onClick={()=>move(1)} aria-label="Photo suivante"><ChevronRight/></button></>}
 </div>
 return <div className="gallery" onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
  {content}<button className="zoom" aria-label="Agrandir la photo" onClick={()=>ref.current.showModal()}><Expand size={19}/></button>
  {images.length>1&&<div className="thumbs" ref={scroll}>{images.map((img,i)=><button key={i} onClick={()=>set(i)} aria-label={'Photo '+(i+1)} aria-pressed={i===n}><img src={img.src} alt="" loading="lazy"/></button>)}</div>}
  <dialog ref={ref} aria-label="Galerie photo"><button className="zoom" aria-label="Fermer la galerie" onClick={()=>ref.current.close()}><X/></button>{content}</dialog>
 </div>
}
