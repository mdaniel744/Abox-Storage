import {randomUUID} from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import {products} from '../../../lib/catalog'
import {countries} from '../../../lib/common'
export const runtime='nodejs'
const invalid=(error='Vérifiez les champs obligatoires.')=>Response.json({error},{status:400})
export async function POST(req){
 if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get('host')||'')||req.headers.get('origin')!=='http://'+req.headers.get('host'))return new Response(null,{status:403})
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>40000)return invalid()
 const body=await req.json().catch(()=>null)
 const {mode,values:v,items}=body||{}
 if(!['contact','order','quote'].includes(mode)||!v||!Array.isArray(items)||items.length>products.length)return invalid()
 const fields=['first','last','email','phone']
 if(mode!=='contact')fields.push('street','city','country','postal')
 if(mode==='contact')fields.push('subject','message')
 if(mode==='quote'&&!items.length)fields.push('message')
 if(mode==='order'&&(!items.length||v.terms!=='on'||!['bank','paypal'].includes(v.method)))return invalid()
 if(fields.some(key=>typeof v[key]!=='string'||!v[key].trim()))return invalid()
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)||!/^[0-9+ ().-]{6,25}$/.test(v.phone))return invalid('Vérifiez votre adresse e-mail et votre téléphone.')
 if(mode!=='contact'&&(!Object.hasOwn(countries,v.country)||!(['CH','BE'].includes(v.country)?/^\d{4}$/:/^\d{5}$/).test(v.postal)))return invalid('Vérifiez le pays et le code postal.')
 const info={}
 for(const key of [...fields,'message','company','extra','terms','method']){
  if(!v[key])continue
  if(typeof v[key]!=='string'||v[key].length>(key==='message'?4000:160))return invalid()
  info[key]=v[key].trim()
 }
 const lines=[]
 for(const item of items){
  const p=products.find(p=>p.id===item?.id)
  if(!p||!Number.isInteger(item.qty)||item.qty<1||item.qty>99||lines.some(l=>l.id===p.id))return invalid('Quantité ou produit incorrect.')
  lines.push({id:p.id,qty:item.qty,name:p.name,unitCents:p.price})
 }
 const reference='ABX-'+randomUUID().slice(0,12).toUpperCase()
 const record={reference,mode,test:true,date:new Date().toISOString(),info,lines,totalCents:lines.reduce((s,p)=>s+p.unitCents*p.qty,0)}
 const dir=process.env.ABOX_TEST_DIR||path.join(process.cwd(),'.local','requests')
 await fs.mkdir(dir,{recursive:true})
 await fs.writeFile(path.join(dir,reference+'.json'),JSON.stringify(record,null,2),{flag:'wx',mode:0o600})
 return Response.json({reference,total:record.totalCents},{status:201})
}
