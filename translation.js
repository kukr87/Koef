// Only serve the pinned runtime and verified language packs. No text enters this route.
const fs=require('node:fs'),path=require('node:path'),https=require('node:https')
const {pipeline}=require('node:stream/promises')
const {createHash}=require('node:crypto')
const dir=path.join(__dirname,'public/translation')
const packs=new Map(Object.values(require('./public/translation/registry.json')).flatMap(pair=>Object.values(pair).map(file=>[file.name,file])))
const pending=new Map()
const agent=new https.Agent({proxyEnv:process.env,maxSockets:4})
const cache=path.join(process.env.DATA_DIR||__dirname,'.translation-cache')
async function load(file){
 const key=file.expectedSha256Hash
 const dest=path.join(cache,key)
 await fs.promises.mkdir(cache,{recursive:true})
 if(fs.existsSync(dest)&&fs.statSync(dest).size===file.size){
  const hash=createHash('sha256')
  for await(const bytes of fs.createReadStream(dest))hash.update(bytes)
  if(hash.digest('hex')===key)return dest
 }
 const temp=dest+'.'+require('node:crypto').randomUUID()
 try{
  await download(file,temp)
  await fs.promises.rename(temp,dest)
  return dest
 }finally{await fs.promises.rm(temp,{force:true})}
}
async function download(file,out){
 const url='https://bergamot.s3.amazonaws.com'+file.name.slice('/translation'.length)
 const response=await new Promise((resolve,reject)=>https.get(url,{agent,signal:AbortSignal.timeout(90000)},resolve).on('error',reject))
 if(response.statusCode!==200){response.resume();throw Error('Model unavailable '+response.statusCode)}
 const hash=createHash('sha256')
 let size=0
 const streams=[response]
 if(response.headers['content-encoding']==='gzip')streams.push(require('node:zlib').createGunzip())
 await pipeline(...streams,async function*(source){
  for await(const chunk of source){
   size+=chunk.length
   if(size>file.size)throw Error('Unexpected model size')
   hash.update(chunk)
   yield chunk
  }
 },fs.createWriteStream(out))
 if(size!==file.size||hash.digest('hex')!==file.expectedSha256Hash)throw Error('Invalid language pack')
 return out
}
module.exports=async function serve(url,res){
 const file=packs.get(url)
 let source
 if(file){
  const key=file.expectedSha256Hash
  if(!pending.has(key))pending.set(key,load(file).catch(e=>{pending.delete(key);throw e}))
  try{source=await pending.get(key)}catch(e){console.error(url,e.message);res.writeHead(503).end();return}
 }else if(/^\/translation\/(?:registry\.json|translator\.js|detect\.js|(?:MPL|MIT|NOTICE)\.txt|worker\/(?:translator-worker\.js|bergamot-translator-worker\.(?:js|wasm)))$/.test(url)){
  source=path.join(dir,url.slice('/translation/'.length))
 }else return res.writeHead(404).end()
 const mime={'.wasm':'application/wasm','.js':'text/javascript','.json':'application/json','.txt':'text/plain'}
 res.writeHead(200,{'Content-Type':mime[path.extname(url)]||'application/octet-stream','Content-Length':fs.statSync(source).size,'Cache-Control':file?'public,max-age=2592000':'public,max-age=86400'})
 fs.createReadStream(source).on('error',()=>res.destroy()).pipe(res)
}

// Optional offline provisioning for hosts without outbound network access.
if(require.main===module){
 const files=new Map(Array.from(packs.values(),f=>[f.expectedSha256Hash,f])).values()
 async function provision(){
  for(const file of files)await load(file)
 }
 Promise.all([provision(),provision(),provision()]).catch(e=>{console.error(e.message);process.exitCode=1})
}
