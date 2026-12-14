export const shop='/notre-boutique/'
export const cart='/626-2/'
export const checkout='/627-2/'
export const quote='/request-quote/'
export const shipping='/expedition-et-retour/'
export const pool='/product-category/piscine-conteneur/'
export const email='contact@aboxstorage.com'
export const phone='+33 75 55 22 271'
export const address='9 Bd Charles III, 98000 Monaco'
export const whatsapp='https://wa.link/33755522271'
export const money=cents=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:cents%100?2:0}).format(cents/100)
export const simple=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
export const matches=(p,q)=>simple(q).split(' ').every(term=>simple([p.name,p.sku,p.category,p.url].join(' ')).includes(term))
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase()
export const countries={FR:'France',MC:'Monaco',BE:'Belgique',CH:'Suisse'}
export const delivery={FR:'2 à 3 jours ouvrés',MC:'2 jours ouvrés',BE:'3 à 7 jours ouvrés',CH:'3 à 7 jours ouvrés'}
