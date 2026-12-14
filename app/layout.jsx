import './globals.css'
import {site,items,categories,government} from '../lib/catalog'
import {Store} from '../components/store'
import {Footer} from '../components/sections'
export const metadata={metadataBase:new URL(site),title:'Abox Storage',icons:{icon:'/mark.svg'}}
export default function Layout({children}){
 return <html lang="fr"><body>
  <a className="skip" href="#main">Aller au contenu</a>
  <Store items={items} categories={categories.map(({id,url,name,parent})=>({id,url,name,parent}))} legal={government.map(({name,url})=>({name,url}))}>
    <main id="main">{children}</main><Footer/>
  </Store>
 </body></html>
}
