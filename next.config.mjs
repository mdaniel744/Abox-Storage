import {fileURLToPath} from 'node:url'
export default {
  outputFileTracingRoot:fileURLToPath(new URL('.',import.meta.url)),
  poweredByHeader:false,
  trailingSlash:true,
  devIndicators:false,
  experimental:{cpus:3},
  async redirects(){
    return ['/wp-sitemap.xml','/sitemap_index.xml','/product-sitemap.xml','/page-sitemap.xml','/post-sitemap.xml'].map(source=>({source,destination:'/sitemap.xml',permanent:true}))
  }
}
