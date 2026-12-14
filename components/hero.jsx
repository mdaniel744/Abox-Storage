'use client'
import Link from 'next/link'
import {useState} from 'react'
import {ArrowRight,ArrowLeft,FileText} from 'lucide-react'
import {shop,quote} from '../lib/common'
export default function Hero({home,slides}){
 const [index,setIndex]=useState(0)
 function move(d){setIndex(i=>(i+d+slides.length)%slides.length)}
 return <section className="hero" aria-label="Abox Storage">
   <img className="hero-photo" key={index} src={slides[index].src} alt={slides[index].alt} fetchPriority="high"/>
   <div className="wrap hero-content">
   <div className="hero-copy">
    <div className="eyebrow">{home.headline.split(' : ')[1]}</div>
    <h1>Achat conteneur <br/>maritime neuf <br/>et occasion</h1>
    <p>{home.lead.split('. ')[0]}.<br/>{home.lead.split('. ')[1]}</p>
    <div className="actions"><Link className="btn" href={shop}>Visitez notre boutique<ArrowRight size={19}/></Link><Link className="btn outline" href={quote}><FileText size={18}/>Demander un devis</Link></div>
   </div>
   <div className="slide-nav">
    <span aria-live="polite">0{index+1}</span><span className="progress"><i style={{width:(index+1)/slides.length*100+'%'}}/></span><span>0{slides.length}</span>
    <button aria-label="Image précédente" onClick={()=>move(-1)}><ArrowLeft/></button><button aria-label="Image suivante" onClick={()=>move(1)}><ArrowRight/></button>
   </div>
   </div>
 </section>
}
