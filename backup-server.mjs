import http from 'node:http'
import fs from 'node:fs'
import {timingSafeEqual} from 'node:crypto'
const {CINDY_TOKEN, BACKUP_PATH}=process.env
if(!BACKUP_PATH?.startsWith('/')||!(CINDY_TOKEN?.length>=32))throw Error('Provide private BACKUP_PATH and CINDY_TOKEN')
http.createServer(async(req,res)=>{
 const a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+CINDY_TOKEN)
 res.setHeader('Cache-Control','no-store')
 if(req.url!='/api/cindy'||a.length!==b.length||!timingSafeEqual(a,b))return res.writeHead(403).end()
 try{
 if(req.method==='GET')return res.writeHead(fs.existsSync(BACKUP_PATH)?200:404,{'Content-Type':'application/json'}).end(fs.existsSync(BACKUP_PATH)?fs.readFileSync(BACKUP_PATH):'')
 if(req.method!=='PUT')return res.writeHead(405).end()
 const chunks=[];let size=0
 for await(const c of req){size+=c.length;if(size>50000000)return res.writeHead(413).end();chunks.push(c)}
 const raw=Buffer.concat(chunks),obj=JSON.parse(raw)
 if(obj.app!=='cindy-timer'||!obj.data)throw Error()
 fs.writeFileSync(BACKUP_PATH+'.tmp',raw,{mode:0o600});fs.renameSync(BACKUP_PATH+'.tmp',BACKUP_PATH);res.writeHead(204).end()
 }catch{res.writeHead(400).end()}
}).listen(8787,'127.0.0.1')
