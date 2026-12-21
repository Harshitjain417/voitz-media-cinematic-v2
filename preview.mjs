import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.',import.meta.url))
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mp4:'video/mp4',svg:'image/svg+xml',ttf:'font/ttf',jpg:'image/jpeg',webp:'image/webp',png:'image/png',zip:'application/zip',txt:'text/plain'}
http.createServer((req,res)=>{
 const fail=code=>{res.writeHead(code);res.end()}
 if(!['GET','HEAD'].includes(req.method))return fail(405)
 const name=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^[\w./-]+$/.test(name)||name.includes('..')||name.startsWith('/'))return fail(404)
 const file=path.join(root,name),type=mime[path.extname(file).slice(1)]
 const stat=fs.statSync(file,{throwIfNoEntry:false})
 if(typeof type!=='string'||!stat?.isFile())return fail(404)
 const size=stat.size
 let start=0,end=size-1
 res.setHeader('Accept-Ranges','bytes')
 res.setHeader('Content-Type',type)
 const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/)
 if(range){
   start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
   if(range[1]&&range[2])end=Math.min(end,Number(range[2]))
   if(start>end){res.setHeader('Content-Range','bytes */'+size);return fail(416)}
   res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
 }
 res.writeHead(range?206:200,{'Content-Length':end-start+1})
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(file,{start,end})
 res.on('close',()=>stream.destroy())
 stream.on('error',()=>res.destroy()).pipe(res)
}).listen(3000,'0.0.0.0')
