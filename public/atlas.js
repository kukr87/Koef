// Natural Earth 1:50m, public domain. City coordinates from GeoNames cities500, CC BY 4.0.
function registration106(login){
 const dialog=document.createElement('dialog')
 dialog.className='registration106'
 const options=Object.keys(countries).sort((a,b)=>nationName(a).localeCompare(nationName(b),locale()))
 dialog.innerHTML=`<form>
 <header><strong>${t(57)}</strong><button type="button" aria-label="Close" data-close>×</button></header>
 <div class="map106">
 <svg viewBox="0 0 36000 14600" preserveAspectRatio="xMidYMid meet"></svg>
 <canvas width="400" height="300"></canvas>
 <button type="button" data-reset>↺ ${t(2)}</button>
 <small>Natural Earth · GeoNames CC BY 4.0</small>
 </div>
 <div class="fields106">
 <label>${tr('countries89')}<select name="country" required><option value="">—</option>${options.map(c=>`<option value="${c}">${nationName(c)}</option>`).join('')}</select></label>
 <label>${tr('city89')}<input type="search" disabled placeholder="${tr('city89')}" autocomplete="off"></label>
 </div>
 <div class="towns106"></div>
 <div class="fields106">${input('name',48)}${input('password',58)}</div>
 <div class="fields106"><label>${t(0)}<input name="clubTitle" required minlength="2" maxlength="28" pattern="[A-Za-z0-9 .'\\-]+" title="A–Z, a–z, 0–9" placeholder="${['Название клуба','Club name','Nom du club','Nombre del club','Vereinsname','Nome do clube'][lang]}"></label></div>

 <button class="join106" disabled>${t(57)} →</button>
 </form>`
 app.append(dialog)
 const $=q=>dialog.querySelector(q),form=$('form'),country=$('select'),search=$('[type=search]'),svg=$('svg'),canvas=$('canvas'),join=$('.join106')
 for(const key of ['name','password'])form.elements[key].value=login.elements[key].value
 let rows=[],city,frame,version=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const cityName=r=>!lang&&r[3]?r[3]:r[1]
 const stop=()=>{cancelAnimationFrame(frame);canvas.hidden=true;join.disabled=true;city=null}
 dialog.onclose=()=>{version++;stop();dialog.remove()}
 $('[data-close]').onclick=()=>dialog.close()
 dialog.showModal()
 stop()
 function focus(x,y,zoom){
  const tx=Math.max(36000*(1-zoom),Math.min(0,15800-x*zoom))
  const ty=Math.max(14600*(1-zoom),Math.min(0,9600-y*zoom))
  svg.style.transform='translate('+tx/360+'%,'+ty/146+'%) scale('+zoom+')'
  canvas.style.left=(x*zoom+tx)/360+'%'
  canvas.style.top=(y*zoom+ty)/146+'%'
  canvas.classList.toggle('west106',x*zoom+tx>23500)
 }
 function locate(row,zoom){focus((180+row[4])*100,(86-row[5])*100,zoom)}
 function cities(limit=60){
  const q=search.value.trim().toLowerCase()
  const matches=rows.filter(r=>!q||[r[1],r[3]].some(s=>s?.toLowerCase().includes(q)))
  $('.towns106').innerHTML=matches.slice(0,limit).map(r=>`<button type="button" data-city="${r[0]}" aria-pressed="${city===r}">${esc(cityName(r))}${r[2]?' · '+esc(r[2]):''}</button>`).join('')||'—'
  if(matches.length>limit)$('.towns106').insertAdjacentHTML('beforeend',`<button type="button" data-more="${limit+60}">+ ${Math.min(60,matches.length-limit)} ↓</button>`)
  if(limit===60)$('.towns106').scrollTop=0
 }
 async function select(code){
  const n=++version
  stop();rows=[];country.value=code;search.value='';search.disabled=true
  $('.towns106').textContent=code?'…':''
  svg.querySelectorAll('path').forEach(p=>p.classList.toggle('chosen106',p.dataset.code===code))
  if(!code)return focus(0,0,1)
  try{
   const list=await fetch('/cities-'+code+'.txt').then(r=>r.json())
   if(n!==version)return
   rows=list;search.disabled=false;cities()
   if(rows.length)locate(rows[0],2.6)
  }catch{if(n===version)$('.towns106').textContent=t(65)}
 }
 country.onchange=()=>select(country.value)
 $('[data-reset]').onclick=()=>select('')
 svg.onclick=e=>{if(e.target.dataset.code)select(e.target.dataset.code)}
 search.oninput=()=>{stop();cities()}
 $('.towns106').onclick=e=>{
  if(e.target.dataset.more){cities(Number(e.target.dataset.more));return}
  const row=rows.find(r=>r[0]===Number(e.target.dataset.city))
  if(!row)return
  stop();city=row;join.disabled=false
  canvas.setAttribute('aria-label',nationName(country.value)+' · '+cityName(row))
  for(const button of $('.towns106').children)button.setAttribute('aria-pressed',Number(button.dataset.city)===city[0])
  locate(city,5)
  const flag=new Image()
  flag.onload=()=>{
   if(city!==row||!dialog.isConnected)return
   cancelAnimationFrame(frame)
   canvas.hidden=false
   const paint=flag106(canvas,flag,cityName(row))
   function draw(time){
    paint(time/1000)
    if(!reduced)frame=requestAnimationFrame(draw)
   }
   draw(0)
  }
  flag.src='/flags/'+country.value+'.svg'
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!city||busy)return
  await api('register',{...Object.fromEntries(new FormData(form)),city:city[0]})
  if(data.user)dialog.close()
 }
 fetch('/atlas106.txt').then(r=>r.json()).then(map=>{
  svg.innerHTML=Object.entries(map).map(([code,path])=>`<path d="${path}" ${countries[code]?'data-code="'+code+'"':''}>${countries[code]?'<title>'+esc(nationName(code))+'</title>':''}</path>`).join('')
  svg.querySelector('[data-code="'+country.value+'"]')?.classList.add('chosen106')
 }).catch(()=>{svg.hidden=true})
}
function flag106(canvas,flag,name){
 const cloth=document.createElement('canvas')
 cloth.width=320;cloth.height=180
 const c=cloth.getContext('2d'),g=canvas.getContext('2d')
 c.drawImage(flag,0,0,320,180)
 c.fillStyle='#081324cf';c.fillRect(0,65,320,52)
 c.font='bold 34px Manrope, sans-serif';c.fillStyle='white';c.textAlign='center';c.textBaseline='middle'
 c.fillText(name,160,92,292)
 const pole=canvas.classList.contains('west106')?361:39
 return t=>{
  g.clearRect(0,0,400,300)
  g.fillStyle='#ffcf62';g.beginPath();g.arc(pole,280,10,0,7);g.fill()
  g.fillStyle='#fff1bd';g.fillRect(pole-3,24,6,256)
  g.beginPath();g.arc(pole,23,7,0,7);g.fill()
  for(let x=0;x<320;x+=2){
   const u=x/320,phase=u*8-t*4.5
   const y=35+u*(16*Math.sin(phase)+5*Math.sin(phase*1.7)+7)
   const dx=pole===39?42+x:38+x
   const offset=pole===39?y:35+(1-u)*(18*Math.sin((1-u)*8-t*4.5)+7)
   g.drawImage(cloth,x,0,2,180,dx,offset,2.5,180)
   const light=Math.cos(phase)
   g.fillStyle=light>0?'rgba(255,255,255,'+light*.19+')':'rgba(0,0,0,'+(-light*.31)+')'
   g.fillRect(dx,offset,2,180)
  }
 }
}
