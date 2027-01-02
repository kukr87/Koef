let gallery132={}
const sections132=['⚽','🏆','📋','👕','🎓','🏟️','🤝','💬','🥇']
// Preserve subdivision and GeoNames IDs across language changes.
function place319(name){
 const latin={'Æ':'Ae','æ':'ae','Ø':'O','ø':'o','ß':'ss','Ł':'L','ł':'l','Đ':'D','đ':'d','Ð':'D','ð':'d','Þ':'Th','þ':'th','ı':'i','Œ':'Oe','œ':'oe','Ə':'A','ə':'a'}
 return name.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[ÆæØøßŁłĐđÐðÞþıŒœƏə]/g,c=>latin[c])
  .replace(/[’ʻ‘]/g,"'").replace(/[–—]/g,'-').replace(/[^A-Za-z .'(),&/-]/g,'').replace(/\s+/g,' ').trim()
}
function regionChoices411(code){
 const rows=new Map()
 for(const row of regionRows292(countries[code].regions)){
  const iso=row[7]
  if(['UA-09','UA-14','US-AS','US-GU','US-MP','US-PR','US-UM','US-VI'].includes(iso))continue
  row[1]=place319(row[1])
  row[6]=countries[code].regions[iso][1]
  const key=row[1].normalize('NFKD').toLowerCase().replace(/[^\p{L}]/gu,'')
  const same=rows.get(key)
  if(same){same[3]+=' '+row[3];(same.aliases??=[]).push(iso)}
  else rows.set(key,row)
 }
 const collator=new Intl.Collator('en',{sensitivity:'base'})
 return [...rows.values()].sort((a,b)=>collator.compare(a[1],b[1]))
}
function cities132(code){
 if(!cityLists89.has(code))cityLists89.set(code,Promise.resolve(regionChoices411(code)))
 return cityLists89.get(code)
}
async function savedPlace319(code,id){
 if(id<0){
  const old=regionRows292(countries[code].regions).find(r=>r[0]===id)
  if(old)return [id,scoutRegion406(code,old[7])]
  if(code==='UA')return [id,({[-parseInt('140',36)]:'Sevastopol',[-parseInt('143',36)]:'Simferopol'})[id]||'—']
  return
 }
 for(const k of code==='UA'?['UA','RU']:[code]){
  const rows=await fetch('/cities-'+k+'.txt?v=319').then(r=>r.json())
  const found=rows.find(r=>r[0]===id)
  if(found)return [id,englishCity299[id]||place319(found[1])]
 }
}
// A handful of GeoNames entries lack a Latin display name. Keep their aliases searchable.
const englishCity299={
 1501296:'Zhana-Aul',8629392:'Kiparisovo-2',12088903:'Mosynopolis',
 793113:'Arachinovo',787072:'Petrovec',785515:'Staro Nagorichane',785759:'Slupchane',
 790034:'Idrizovo',789734:'Jurumleri',790334:'Gorno Jabolchishte',787923:'Mirkovci',
 787670:'Nikishtane',787827:'Mralino',789963:'Izvor',788929:'Kuchkovo',
 8256270:'Oktyabrsky',814990:'Ryasno',8256207:'Nikolaevka-2',11703548:'Sidi Senoussi',
 13117825:"Sha'biyyat Milehah",7011353:'Chengjiao',8690167:'Kalimpong'
}
const district292=r=>r[2]
const town132=r=>r[1]
function cityPicker132(){
 const code=data.office.country
 cities132(code).then(rows=>{
  const input=document.querySelector('#city132')
  if(!input)return
  const show=()=>{
   const term=input.value.trim().toLowerCase()
   const matches=rows.filter(r=>!term||(r[1]+' '+r[3]).toLowerCase().includes(term)).slice(0,8)
   document.querySelector('#towns132').innerHTML=matches.map(r=>`<button onclick="this.closest('dialog').close();api('profileCity',{city:${r[0]}})" class="${r[0]===data.office.world.city?'on':''}">${esc(town132(r))} <small>${esc(district292(r))}</small></button>`).join('')||'—'
  }
  input.oninput=show
  input.value=town132(rows.find(r=>r[0]===data.office.world.city)||['','','',''])
  show()
 }).catch(()=>cityLists89.delete(code))
 return card(tr('city89')+' · '+nationName(code),`<div class="city132"><input id="city132" type="search" placeholder="${tr('search18')}"><div id="towns132"></div><small>GeoNames · CC BY 4.0</small></div>`,2)
}
function managerProfile132(visitor=null,clubName='',clubBlock=''){
 const c=visitor?data.office.visitor:data.office
 if(!c)return ''
 const name=visitor?.name||data.user,code=c.country,city=visitor?c.city:c.world.city
 const place=city?'…':c.region?esc(scoutRegion406(code,c.region)):'—'
 const info=(visitor?c:data.club).medals||{count:0,total:0,metrics:{}}
 if(city)cities132(code).then(async rows=>{
  const el=document.querySelector('#homeCity132')
  const town=rows.find(r=>r[0]===city)||await savedPlace319(code,city)
  if(el&&town&&el.dataset.city===String(city))el.textContent=town132(town)
 }).catch(()=>cityLists89.delete(code))
 const {ui,groups}=medalText312(lang)
 if(gallery132.name!==name||gallery132.lang!==lang)gallery132={name,lang,group:'',filter:'all',query:'',page:0}
 gallery132.info=info
 gallery132.public=!!visitor
 const count=medals132.catalog.length*10

 return `<article class="hero132"><div class="photo132">${portrait(1,0,false,visitor?visitor.look||looks18[0]:savedLook(),'profile132')}</div>
 <div class="bio132">${visitor?`<small>${esc(clubName)}</small>`:''}<h2>${nick305(name)}</h2>
 <div class="place132">${nationFlag(code)} ${nationName(code)} · ${visitor?`<span id="homeCity132" data-city="${city}">${place}</span>`:`<button id="homeCity132" data-city="${city}" title="${tr('city89')}" onclick="popup(tr('city89'),cityPicker132())">${place}</button>`}</div>
 ${c.joined?`<div class="joined322">${tr('joined34')} <time datetime="${new Date(c.joined).toISOString()}">${new Date(c.joined).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'})}</time></div>`:''}</div>
 <div class="score132"><strong>★ ${money(info.total)}</strong><small>${ui[2]}</small></div></article>
 ${clubBlock}<article class="collection132"><div class="heading132"><h2>${icon(13)} ${ui[3]}</h2><b>${info.count} / ${count}</b></div>
 <progress max="${count}" value="${info.count}"></progress>
 <div class="filters132"><select aria-label="${ui[4]}" onchange="filter132('group',this.value)"><option value="">${ui[5]}</option>${groups.map((g,i)=>option16(String(i),sections132[i]+' '+g,gallery132.group)).join('')}</select>
 <select aria-label="${ui[6]}" onchange="filter132('filter',this.value)">${[['all',ui[7]],['earned',ui[8]],['next',ui[9]],['locked',ui[10]]].map(([k,s])=>option16(k,s,gallery132.filter)).join('')}</select>
 <input type="search" value="${esc(gallery132.query)}" placeholder="${ui[11]}" oninput="filter132('query',this.value)"></div>
 <div id="badges132">${badges132()}</div></article>`
}
function filter132(key,value){
 gallery132[key]=value
 if(key!=='page')gallery132.page=0
 document.getElementById('badges132').innerHTML=badges132()
}
function medal132(goal,tier){
 const glyphs=['⚽','🥇','🥅','🛡️','🔒','⚡','🎯','🧤','🔥','🖐️','🏟️','✈️','🧤','🧱','🚀','⏱️','⏳','🌓','✌️','🎩','👥','🧭','↖','↗','🎯','🛡️','⚙️','🏹','💫','🚩','⚽','⚡','💡','♟','🦅','🕊️','📋','🔄','🌱','👑']
 const other=['🧤','🛡️','⚙️','🏹','🪽','🧭','🎯','📈','🔋','⭐','👑','🌱','💎','🌟','🔥','🔭','🌍','📝','📅','📈','🏟️','🏗️','📣','🎟️','💵','👔','💼','📋','🛬','🛫','🗺️','🌐','💰','🔨','🤝','💬','📰','👍','📨','🎁','⚽','🎙️','🎫','🎽','🏅','🏆','👑','🥇','🥅','💎']
 const n=medals132.catalog.indexOf(goal)
 const symbol=n<80?glyphs[n%40]:n<100?(n%2?'🏅':'📐'):other[n-100]
 return `<span class="medal132 grade${Math.floor(tier/2)}"><span>${symbol}</span><b>${['I','II','III','IV','V','VI','VII','VIII','IX','X'][tier]}</b></span>`
}
function badges132(){
 const {ui,groups,title}=medalText312(lang)
 const {group,filter,query,info}=gallery132,items=[]
 for(const goal of medals132.catalog){
  if(group!==''&&goal.group!==+group)continue
  const section=groups[goal.group]
  if(!(section+' '+title(goal)+' '+(lang?'':goal.goal)).toLowerCase().includes(query.toLowerCase().trim()))continue
  const value=info.metrics[goal.key]||0
  goal.steps.forEach((target,tier)=>{
   const done=value>=target
   if(filter==='earned'&&!done||filter==='locked'&&done||filter==='next'&&(done||tier&&value<goal.steps[tier-1]))return
   items.push({goal,value,tier,target,done,section})
  })
 }
 const size=24,last=Math.max(0,Math.ceil(items.length/size)-1)
 gallery132.page=Math.min(last,gallery132.page)
 const page=gallery132.page
 if(filter==='all')items.sort((a,b)=>Number(b.done)-Number(a.done)||a.tier-b.tier)
 if(filter==='next')items.sort((a,b)=>b.value/b.target-a.value/a.target)
 const cards=items.slice(page*size,page*size+size).map(({goal,value,tier,target,done,section})=>{
  const points=medals132.points(goal,tier)
  const hint=section+' · '+title(goal)+'\n'+(lang?ui[20]:goal.goal)+' — '+money(target)+'\n'+(done?'✓ '+ui[12]:gallery132.public?ui[13]:ui[14]+': '+Number(value.toFixed(2))+' / '+target)+' · '+points+' '+ui[15]
  return `<button class="badge132 ${done?'done':''}" aria-label="${esc(hint)}" onmouseenter="hint132(this)" onfocus="hint132(this)" onclick="hint132(this)" onmouseleave="hide132()" onblur="hide132()">${medal132(goal,tier)}<strong>${title(goal)}</strong><small>${section} · +${points}</small></button>`
 }).join('')
 return `<div class="pager132"><span>${ui[16]} · ${items.length}</span><button aria-label="${ui[17]}" ${page?'':'disabled'} onclick="filter132('page',${page-1})">‹</button>${page+1} / ${last+1}<button aria-label="${ui[18]}" ${page<last?'':'disabled'} onclick="filter132('page',${page+1})">›</button></div><div class="tiles132">${cards||ui[19]}</div>`
}
function hide132(){document.querySelector('.hint132')?.remove()}
function hint132(el){
 hide132()
 const box=document.createElement('div')
 box.className='hint132'
 box.setAttribute('role','tooltip')
 box.textContent=el.getAttribute('aria-label')
 el.append(box)
 const rect=el.getBoundingClientRect()
 box.style.left=Math.max(6,Math.min(innerWidth-box.offsetWidth-6,rect.left+(rect.width-box.offsetWidth)/2))+'px'
 box.style.top=(rect.top>box.offsetHeight+10?rect.top-box.offsetHeight-6:rect.bottom+6)+'px'
}
window.addEventListener('scroll',hide132,true)
