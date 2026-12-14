import Link from 'next/link'
import {ChevronRight,ArrowRight,ArrowUpRight} from 'lucide-react'
import {money,shop} from '../lib/common'
export function Logo(){
 return <Link href="/" className="brand" aria-label="Abox Storage – Accueil"><img src="/mark.svg" width="48" height="52" alt=""/><span>ABOX<small>STORAGE</small></span></Link>
}
export function Price({p}){return <span className="price">{money(p.price)}{p.regular>p.price&&<del>{money(p.regular)}</del>}</span>}
export function Card({p}){
 return <article className="card">
 <Link href={p.url} prefetch={false} className="card-img"><img loading="lazy" src={p.image.src} alt={p.image.alt} title={p.image.name}/>{p.regular>p.price&&<span className="promo">Promo</span>}</Link>
 <div className="card-text"><small>{p.category}</small><h3><Link href={p.url} prefetch={false}>{p.name}</Link></h3>
 <div className="card-end"><Price p={p}/><Link className="round" href={p.url} prefetch={false} aria-label={'Voir '+p.name}><ArrowUpRight size={20}/></Link></div>
 </div></article>
}
export function Crumbs({trail=[],name}){return <nav className="crumbs wrap" aria-label="Fil d’Ariane"><Link href="/">Accueil</Link>{trail.map(t=><span key={t.url}><ChevronRight/><Link href={t.url}>{t.name}</Link></span>)}<ChevronRight/><span aria-current="page">{name}</span></nav>}
export function Heading({children,href=shop,action}){return <div className="section-heading"><h2>{children}</h2>{action&&<Link href={href} className="text-link">{action}<ArrowRight size={19}/></Link>}</div>}
export function Html({html}){return <div className="rich" dangerouslySetInnerHTML={{__html:html}}/>}
