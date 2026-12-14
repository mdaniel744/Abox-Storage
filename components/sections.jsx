import Link from 'next/link'
import {Truck,Headset,BadgeCheck,Tags,ArrowUpRight,Mail,Phone,MapPin,ArrowRight,Plus,Quote} from 'lucide-react'
import {page,cat,posts,government,item} from '../lib/catalog'
import {address,phone,whatsapp,email,cap,shop,checkout,quote} from '../lib/common'
import {Logo,Card,Heading,Crumbs,Html} from './ui'
import Hero from './hero'

export function Footer(){
 return <footer>
 <div className="endcap"><div className="wrap"><p>{page('home').faqs[3][1]}</p><Link href={shop} className="btn">Visitez notre boutique<ArrowRight size={18}/></Link></div></div>
 <div className="wrap foot">
 <div><Logo/><p>Faites confiance à ABox Storage pour des solutions de stockage et de logistique fiables, abordables et adaptées à vos besoins</p></div>
 <div><h3>Catégories</h3>{[29,86,79,23,24,21].map(id=><Link key={id} href={cat(id).url}>{cap(cat(id).name)}</Link>)}</div>
 <div><h3>À propos d’Abox Storage</h3><Link href="/about/">À propos de nous</Link>{government.map(g=><Link key={g.url} href={g.url}>{cap(g.name)}</Link>)}<Link href="/blog/">Blog</Link></div>
 <div><h3><Link href="/contact/">Contactez-nous</Link></h3><a href={'mailto:'+email}><Mail/>{email}</a><a href="tel:+33755522271"><Phone/>{phone}</a><span><MapPin/>{address}</span><a href={whatsapp}>WhatsApp</a><Link href={quote}>Demander un devis</Link></div>
 </div><div className="wrap copyright"><span>© Abox Storage</span><Link href={checkout}>Passer à la caisse</Link></div></footer>
}
export function StoryGrid({stories=posts}){return <div className="stories">{stories.map(p=>
 <Link className="story" key={p.url} href={p.url}><img loading="lazy" src={p.image||item(2495).image.src} alt={p.name}/><h3>{p.name}</h3><span className="text-link">Apprendre plus <ArrowRight size={17}/></span></Link>
)}</div>}
export function ProductRow({title,ids}){return <section className="wrap block">
 <Heading action="Voir tous nos produits">{title}</Heading>
 <div className={'product-grid showcase '+(ids.length>4?'five':'')}>{ids.map(id=><Card p={item(id)} key={id}/>)}</div>
 </section>}
export function Home(){
 const h=page('home'),about=page('about')
 return <>
 <Hero home={{headline:h.headline,lead:h.lead}} slides={[{src:'/port.webp',alt:'Conteneur maritime bleu sur un quai'},{...about.images[1],alt:'Conteneur maritime High Cube'},{...about.images[2],alt:'Terminal de conteneurs'}]}/>
 <section className="benefit-bar"><div className="wrap benefits">{[Truck,Tags,BadgeCheck,Headset].map((Icon,i)=>
 <div key={i}><Icon size={35} strokeWidth={1.65}/><div><h3>{h.benefits[i][0]}</h3><p>{h.benefits[i][1].replace('rapides et securise','rapides et sécurisés').replace(/^la /,'La ')}</p></div></div>)}</div></section>
 <section className="wrap block needs">
 <Heading>Des conteneurs adaptés <span>à tous vos besoins</span></Heading>
 <div className="need-grid">{h.needs.map((n,j)=><Link key={n.name} href={cat([24,81,74][j]).url}>
 <div className="need-photo"><img src={n.image.src} alt={n.image.alt}/></div>
 <div className="need-copy"><h3>{cap(n.name)}<span className="round"><ArrowUpRight size={21}/></span></h3><p>{n.copy}</p></div>
 </Link>)}</div></section>
 <div className="pale"><ProductRow title={h.listings} ids={h.featured}/></div>
 <section className="block wrap"><div className="feature">
 <img loading="lazy" src={h.image.src} alt={h.image.alt}/>
 <div><h2>{h.intro[0]}</h2>{h.intro.slice(1).map(p=><p key={p}>{p}</p>)}<Link href="/about/" className="text-link">Plus sur nous<ArrowRight size={18}/></Link></div></div>
 <div className="why"><div><p>{h.why}</p><p>{h.end}</p></div><div>{h.faqs.map(([title,body])=><details key={title}><summary>{title}<Plus/></summary><p>{body}</p></details>)}</div></div></section>
 <div className="pale"><ProductRow title={cap(h.bestHeading)} ids={h.best}/></div>
 <section className="wrap block"><Heading href="/blog/" action="Tous les articles">{h.blogHeading}</Heading><StoryGrid stories={posts.slice(0,3)}/></section>
 <section className="wrap block testimonials"><Heading>{h.reviewHeading}</Heading><div className="reviews">{h.reviews.map(r=><figure key={r.name}><Quote/><blockquote>{r.copy}</blockquote><figcaption><img src={r.image.src} alt="" loading="lazy"/><div><b>{r.name}</b><small>{r.date}</small></div></figcaption></figure>)}</div></section>
 </>
}
export function About({entry}){
 const {lines:t,images}=entry
 return <><Crumbs name={entry.name}/><section className="wrap article"><h1>{t[0]}</h1>
 <div className="feature"><img src={images[0].src} alt="Conteneurs maritimes d’occasion"/><div><h2>{t[1]}</h2><p>{t[2]}</p><Link className="btn" href={shop}>Visitez notre boutique<ArrowRight/></Link></div></div>
 <div className="values">{[3,5,7,9].map(i=><section key={i}><h3>{t[i]}</h3><p>{t[i+1]}</p></section>)}</div><p>{t[11]}</p>
 <div className="feature"><div><h2>{t[12]} {t[13]}</h2>{t.slice(14,17).map(s=><p key={s}>{s}</p>)}</div><img loading="lazy" src={images[1].src} alt="Conteneur de stockage"/></div>
 <div className="values">{[17,19].map(i=><section key={i}><h3>{t[i]}</h3><p>{t[i+1]}</p></section>)}</div>
 <details className="legacy"><summary>{t[21]}</summary>{[22,24,26].map(i=><section key={i}><h3>{t[i]}</h3><p>{t[i+1]}</p></section>)}<Link href={shop}>{t[28]}</Link><p>{t[29]}</p><p>{t[30]}</p></details>
 </section></>
}
export function Services({entry}){
 return <><Crumbs name={entry.name}/><section className="wrap article"><h1>{entry.lines[0]}</h1>
 <div className="stories">{entry.images.map((img,i)=><article className="story" key={i}><img src={img.src} alt="" loading="lazy"/><h3>{entry.lines[3+i*3]}</h3><p>{entry.lines[4+i*3]}</p><Link href="/contact/" className="text-link">{entry.lines[5+i*3]}<ArrowRight size={16}/></Link></article>)}</div>
 </section></>
}
export function Article({entry:p,blog=false}){
 return <><Crumbs name={p.name} trail={blog?[{name:'Blog',url:'/blog/'}]:[]}/>
 <article className="wrap article prose"><h1>{p.title||p.name}</h1>
 {p.image&&!p.html.includes(p.image)&&<img className="cover" src={p.image} alt={p.name}/>}
 <Html html={p.html}/></article>
 {blog&&<div className="pale"><div className="block wrap"><Heading href="/blog/" action="Tous les articles">À lire aussi</Heading><StoryGrid stories={posts.filter(a=>a.id!==p.id).slice(0,3)}/></div></div>}</>
}
