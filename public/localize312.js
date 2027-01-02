// Keep exact game names intact when translating the surrounding message.
let source406,protected406
function namePattern406(){
 if(source406===data&&protected406)return protected406
 const names=new Set([...teams,data.user,data.club?.title,...Object.keys(data.faces||{})])
 for(const [owner,club] of Object.entries(data.marketplace?.clubs||{})){
  names.add(owner)
  names.add(club.title)
 }
 for(const post of data.posts||[]){names.add(post.author);names.add(post.target)}
 for(const n of [...names])if(n)names.add(managerName406(n))
 const words=[...names].filter(n=>typeof n==='string'&&/[a-z]/i.test(n)).sort((a,b)=>b.length-a.length)
 const escape=n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 protected406=new RegExp('(?<![\\p{L}\\d_])('+words.map(escape).join('|')+')(?![\\p{L}\\d_])','gu')
 source406=data
 return protected406
}
// Translate visible, published text only. Keep references and drafts intact.
function translated312(value,body=false){
 return '<triumph-text'+(body?' body':'')+'>'+(body?rich29(value,data.social.links):esc(value))+'</triumph-text>'
}
;(()=>{
 const codes=['ru','en','fr','es','de','pt']
 const original=['Оригинал','Original','Original','Original','Original','Original']
 const show=['Перевод','Translation','Traduction','Traducción','Übersetzung','Tradução']
 const retry=['Повторить перевод','Retry translation','Réessayer la traduction','Reintentar traducción','Erneut übersetzen','Tentar traduzir novamente']
 const cache=new Map()
 let worker,idle,pending=0,owner
 async function convert(text,from,to){
  const key=JSON.stringify([from,to,text])
  if(owner!==data.user){owner=data.user;cache.clear()}
  if(cache.has(key))return cache.get(key)
  const {BatchTranslator}=await import('/translation/translator.js')
  if(cache.has(key))return cache.get(key)
  clearTimeout(idle)
  pending++
  worker??=new BatchTranslator({registryUrl:'/translation/registry.json',pivotLanguage:'en',workers:1})
  const job=worker.translate({text,from,to,html:false}).then(r=>r.target.text||text)
  cache.set(key,job)
  if(cache.size>300)cache.delete(cache.keys().next().value)
  try{return await job}
  catch(e){cache.delete(key);throw e}
  finally{
   if(!--pending)idle=setTimeout(()=>{worker.delete();worker=null},60000)
  }
 }
 async function source(text){
  if(/[а-яё]/i.test(text))return 'ru'
  const greetings=[null,/^(hello|hi|thanks|good luck|thank you)\b/i,/^(salut|bonjour|merci)\b/i,/^(hola|gracias|buenas)\b/i,/^(hallo|danke|guten tag)\b/i,/^(olá|oi|obrigad[oa])(?=\s|[!.?,]|$)/i]
  const known=greetings.findIndex(re=>re?.test(text))
  if(known>0)return codes[known]
  const {detect}=await import('/translation/detect.js')
  return detect(text,{only:codes.slice(1)})
 }
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   observer.unobserve(target)
   target.translateBody()
  }
 },{rootMargin:'120px'})
 customElements.define('triumph-text',class extends HTMLElement{
  connectedCallback(){if(!this.started)observer.observe(this)}
  disconnectedCallback(){observer.unobserve(this)}
  async translateBody(){
   if(this.started||!this.isConnected)return
   this.started=true
   const index=lang,to=codes[index],body=this.hasAttribute('body')
   const parts=Array.from(this.childNodes).filter(n=>n.nodeType===3).map(n=>[n,n.data])
   const split=/(https?:\/\/\S+|www\.\S+|[\w.+-]+@[\w.-]+|@[\wа-яё]+|\n+)/gi
   const names=namePattern406()
   const pieces=parts.map(([,s])=>s.split(split).flatMap((v,i)=>i%2?[v]:v.split(names)))
   const plain=pieces.flatMap(row=>row.filter((_,i)=>i%2===0)).join(' ').trim()
   if(!/[a-zа-яёÀ-ž]/i.test(plain))return
   const control=document.createElement(body?'button':'span')
   control.style.cssText='font-size:11px;color:var(--gold,#e4bc68);padding:2px 6px;margin-left:4px'
   try{
    const from=await source(plain)
    if(!from||from===to||!this.isConnected||index!==lang)return
    control.textContent='…'
    control.title=show[index]
    control.disabled=true
    this.append(control)
    const result=await Promise.all(pieces.map(async row=>(await Promise.all(row.map(async(s,i)=>{
     if(i%2||!/[a-zа-яёÀ-ž]/i.test(s))return s
     return s.match(/^\s*/)[0]+await convert(s.trim(),from,to)+s.match(/\s*$/)[0]
    }))).join('')))
    if(!this.isConnected||index!==lang)return
    let translated=false
    control.onclick=()=>{
     translated=!translated
     parts.forEach(([node,raw],i)=>node.data=translated?result[i]:raw)
     control.textContent=translated?original[index]:show[index]
    }
    control.disabled=false
    control.onclick()
    if(!body)control.remove()
   }catch{
    if(!body)return control.remove()
    control.disabled=false
    control.textContent=retry[index]
    control.onclick=()=>{control.remove();this.started=false;this.translateBody()}
    this.append(control)
   }
  }
 })
})()
