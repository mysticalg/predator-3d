import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {extname} from 'node:path'

const root=new URL('./docs/',import.meta.url)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'}
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1')
  const path=url.pathname==='/'?'/index.html':url.pathname
  if(!/^\/(?:assets\/|licenses\/)?[A-Za-z0-9_-]+\.[a-z]+$/.test(path))throw Error()
  const type=types[extname(path)]
  if(!type)throw Error()
  const body=await readFile(fileURLToPath(new URL(path.slice(1),root)))
  res.writeHead(200,{'Content-Type':type,'Content-Length':body.length,'Cache-Control':'no-cache'})
  res.end(body)
 }catch{res.writeHead(404);res.end('Missing file')}
}).listen(port,'127.0.0.1',()=>console.log('Play at http://127.0.0.1:'+port+'/'))
