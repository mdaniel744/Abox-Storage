import http from 'node:http'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import next from 'next'
import fs from 'node:fs'

const hostname='127.0.0.1'
fs.mkdirSync('.local',{recursive:true})
const log=message=>{
 console.log(message)
 fs.appendFileSync('.local/preview.log',new Date().toISOString()+' '+message+'\n')
}
const listen=(server,port)=>new Promise((resolve,reject)=>{
 const fail=e=>{server.off('listening',ready);reject(e)}
 const ready=()=>{server.off('error',fail);resolve()}
 server.once('error',fail)
 server.once('listening',ready)
 server.listen(port,hostname)
})
async function main(){
 let handler
 const server=http.createServer((req,res)=>handler?handler(req,res):res.writeHead(503).end())
 for(const candidate of [4396,4398,0]){
  try{await listen(server,candidate);break}
  catch(error){if(error.code!=='EADDRINUSE'||!candidate)throw error}
 }
 const port=server.address().port
 const url='http://'+hostname+':'+port+'/'
 const app=next({dev:false,hostname,port})
 await app.prepare()
 handler=app.getRequestHandler()
 server.on('upgrade',app.getUpgradeHandler())
 const check=await fetch(url)
 if(!check.ok||!(await check.text()).includes('Achat conteneur'))throw Error('Home page unavailable')
 log('Abox Storage is ready at '+url)
 fs.writeFileSync('.local/preview-url.txt',url)
 if(process.platform==='win32' && process.argv.includes('--open')){
  try{await promisify(execFile)('explorer.exe',[url],{windowsHide:true,timeout:15000})}
  catch(error){if(error.code!==1)log('Open the address above in your browser.')}
 }
}
main().catch(error=>{log(error.stack||error.message);process.exit(1)})
