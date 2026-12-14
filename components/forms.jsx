'use client'
import Link from 'next/link'
import {useState} from 'react'
import {ArrowRight,Trash2,CheckCircle,ShoppingCart,Mail,Phone,MapPin} from 'lucide-react'
import {useStore} from './store'
import {Qty} from './catalogue'
import {money,quote,cart,checkout,shop,address,phone,email,whatsapp,countries,delivery} from '../lib/common'

function Empty(){
 return <div className="empty wrap"><ShoppingCart size={40}/><h2>Votre panier est vide</h2><Link className="btn" href={shop}>Visitez notre boutique<ArrowRight size={18}/></Link></div>
}
function Rows({lines,edit}){
 return <div className="basket-rows">{lines.map(p=><div key={p.id} className="line">
   <img src={p.image.src} alt={p.image.alt}/><div><Link href={p.url}>{p.name}</Link>
   {edit?<Qty qty={p.qty} onChange={qty=>edit(p.id,qty)}/>:<small>{p.qty} × {money(p.price)}</small>}</div>
   <div><strong>{money(p.qty*p.price)}</strong>{edit&&<button type="button" onClick={()=>edit(p.id,0)} aria-label={'Retirer '+p.name}><Trash2 size={17}/></button>}</div>
 </div>)}</div>
}
function Totals({total}){
 return <><p>Sous-total <b>{money(total)}</b></p><p>Livraison <b>Incluse</b></p><div className="total">Total <b>{money(total)}</b></div></>
}
export function Basket({enquiry=false}){
 const {lines,ready,total,change}=useStore()
 if(!ready)return <div className="wrap block">Chargement du panier…</div>
 if(!lines.length)return <Empty/>
 return <section className="wrap article">
 <h1>{enquiry?'Panier de devis':'Votre panier'}</h1>
 <div className="columns">
 <div><Rows lines={lines} edit={change}/><Link href={shop} className="text-link">Continuer mes achats <ArrowRight size={17}/></Link></div>
 <div className="box"><h2>Récapitulatif</h2><Totals total={total}/>
 {!enquiry&&<Link href={checkout} className="btn stretch">Passer à la caisse<ArrowRight size={19}/></Link>}
 <Link href={quote+'?panier=1'} className={'btn stretch '+(enquiry?'':'border')}>Demander un devis</Link></div>
 </div></section>
}
function Field({label,name,type='text',required=true,...props}){
 return <label>{label}{required?' *':''}<input name={name} type={type} required={required} maxLength={160} {...props}/></label>
}
export function RequestForm({mode,initial=[],contact}){
 const order=mode==='order',isQuote=mode==='quote',message=mode==='contact'
 const {items,lines,total,ready,clear}=useStore()
 const [chosen,set]=useState(initial==='bag'?null:initial)
 const [country,locate]=useState('FR'),[done,success]=useState(''),[error,warn]=useState(''),[loading,busy]=useState(false)
 const chosenRows=chosen?chosen.map(i=>({...items.find(p=>p.id===i.id),qty:i.qty})).filter(p=>p.id):lines
 const selection=order?lines:message?[]:chosenRows
 function edit(id,qty){set(chosenRows.map(p=>({id:p.id,qty:p.id===id?qty:p.qty})).filter(p=>p.qty))}
 const title=order?'Passer à la caisse':isQuote?'Demander un devis':'Contactez-nous'
 async function submit(e){
  e.preventDefault()
  if(loading)return
  const values=Object.fromEntries(new FormData(e.currentTarget))
  busy(true);warn('')
  try{
   const response=await fetch('/api/requests/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,values,items:selection.map(p=>({id:p.id,qty:p.qty}))})})
   const result=await response.json()
   if(!response.ok)throw Error(result.error||'Erreur d’enregistrement.')
   success(result.reference)
   if(order)clear()
   window.scrollTo({top:0,behavior:'smooth'})
  }catch(error){warn(error.message)}finally{busy(false)}
 }
 if(done)return <div className="wrap empty"><CheckCircle size={42}/><h1>{order?'Commande test enregistrée':'Demande test enregistrée'}</h1><p>Référence {done} · Enregistrée uniquement sur cet ordinateur.<br/>Aucun message envoyé ni paiement effectué.</p><Link className="btn" href={shop}>Retour à la boutique</Link></div>
 if(order&&ready&&!lines.length)return <Empty/>
 return <section className="wrap article"><h1>{title}</h1><form className="columns" onSubmit={submit}>
 <div className="form-content">
 {isQuote&&<section><h2>Votre sélection</h2>
 <Rows lines={chosenRows} edit={edit}/>
 <label>Ajouter un produit<select value="" onChange={e=>{const id=Number(e.target.value);if(!id)return;set([...chosenRows.map(p=>({id:p.id,qty:p.qty})),{id,qty:1}])}}>
 <option value="">Choisir dans le catalogue</option>{items.filter(p=>!chosenRows.some(c=>c.id===p.id)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></section>}
 {message&&<p>{contact[1]}</p>}
 <h2>Vos coordonnées</h2>
 <div className="two"><Field label="Prénom" name="first" autoComplete="given-name"/><Field label="Nom" name="last" autoComplete="family-name"/></div>
 <div className="two"><Field label="Adresse e-mail" name="email" type="email" autoComplete="email"/><Field label="Téléphone" name="phone" type="tel" autoComplete="tel" minLength={6} maxLength={25}/></div>
 {!message&&<><Field name="company" label="Entreprise" required={false}/>
 <h2>Adresse de livraison</h2>
 <Field label="Numéro et nom de rue" name="street" autoComplete="address-line1"/>
 <Field label="Complément d’adresse" name="extra" required={false} autoComplete="address-line2"/>
 <div className="two"><Field label="Code postal" name="postal" inputMode="numeric" pattern={['CH','BE'].includes(country)?'[0-9]{4}':'[0-9]{5}'} autoComplete="postal-code"/><Field label="Ville" name="city" autoComplete="address-level2"/></div>
 <label>Pays *<select name="country" value={country} onChange={e=>locate(e.target.value)}>{Object.entries(countries).map(([id,name])=><option value={id} key={id}>{name}</option>)}</select></label>
 <p>Livraison incluse · {delivery[country]}{country==='CH'?' · Des droits de douane et une TVA à l’importation peuvent s’appliquer.':''}</p></>}
 {message&&<Field label="Sujet" name="subject"/>}
 <label>{order?'Notes de commande':'Votre message'}{message||isQuote&&!chosenRows.length?' *':''}<textarea name="message" rows={5} maxLength={4000} required={message||isQuote&&!chosenRows.length}/></label>
 {!order&&<Submit {...{loading,error}} text={isQuote?'Enregistrer le devis test':'Enregistrer le message test'}/>}
 </div>
 {order?<aside className="box"><h2>Votre commande</h2><Rows lines={lines}/><Totals total={total}/><Link className="text-link" href={cart}>Modifier le panier</Link>
 <h3>Mode de paiement</h3><label className="check"><input type="radio" name="method" value="bank" defaultChecked/>Virement bancaire</label><label className="check"><input type="radio" name="method" value="paypal"/>PayPal</label>
 <label className="check"><input name="terms" type="checkbox" required/><span>J’ai lu et j’accepte les <Link href="/conditions-generales-de-vente/" target="_blank">conditions générales de vente</Link>.</span></label>
 <Submit {...{loading,error}} text="Enregistrer la commande test"/>
 </aside>:<aside className="box contact"><h2>Contactez-nous</h2>
 <a href={'mailto:'+email}><Mail/>{email}</a><a href={whatsapp}><Phone/>WhatsApp · {phone}</a><span><MapPin/>{address}</span>
 {message&&<><p>{contact[7]}</p><p>{contact[8]}</p></>}
 </aside>}
 </form></section>
}
function Submit({loading,error,text}){return <div className="submit"><p>Version locale · Utilisez des données de test. Aucun envoi ni paiement réel.</p>
 {error&&<p className="error" role="alert">{error}</p>}<button disabled={loading} className="btn stretch">{loading?'Enregistrement…':text}<ArrowRight size={18}/></button></div>}
