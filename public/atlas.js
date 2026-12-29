// Natural Earth 1:50m, public domain. City coordinates from GeoNames cities500, CC BY 4.0.
function registration106(login){
 const dialog=document.createElement('dialog')
 dialog.className='registration106'
 const options=Object.keys(countries).sort((a,b)=>nationName(a).localeCompare(nationName(b),locale()))
 dialog.innerHTML=`<form>
 <header><strong>${t(57)}</strong><button type="button" aria-label="Close" data-close>×</button></header>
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
 const $=q=>dialog.querySelector(q),form=$('form'),country=$('select'),search=$('[type=search]'),join=$('.join106')
 for(const key of ['name','password'])form.elements[key].value=login.elements[key].value
 let rows=[],city,version=0
 const cityName=r=>!lang&&r[3]?r[3]:r[1]
 const stop=()=>{join.disabled=true;city=null}
 dialog.onclose=()=>{version++;stop();dialog.remove()}
 $('[data-close]').onclick=()=>dialog.close()
 dialog.showModal()
 stop()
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
  if(!code)return
  try{
   const list=await fetch('/cities-'+code+'.txt').then(r=>r.json())
   if(n!==version)return
   rows=list;search.disabled=false;cities()
  }catch{if(n===version)$('.towns106').textContent=t(65)}
 }
 country.onchange=()=>select(country.value)
 search.oninput=()=>{stop();cities()}
 $('.towns106').onclick=e=>{
  if(e.target.dataset.more){cities(Number(e.target.dataset.more));return}
  const row=rows.find(r=>r[0]===Number(e.target.dataset.city))
  if(!row)return
  stop();city=row;join.disabled=false
  for(const button of $('.towns106').children)button.setAttribute('aria-pressed',Number(button.dataset.city)===city[0])
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!city||busy)return
  await api('register',{...Object.fromEntries(new FormData(form)),city:city[0]})
  if(data.user){dialog.close();sign255()}
 }
}
