import {routes,site,nonIndex} from '../lib/catalog'
export default function sitemap(){return [...routes].filter(([,r])=>!nonIndex.includes(r.record.slug)).map(([url,{kind,record}])=>({url:site+encodeURI(url),...(kind==='product'?{images:record.images.map(i=>site+i.src)}:{})}))}
