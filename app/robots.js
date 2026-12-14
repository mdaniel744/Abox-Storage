import {site} from '../lib/catalog'
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/626-2/','/627-2/','/enquiry-cart/']},sitemap:site+'/sitemap.xml'}}
