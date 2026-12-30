// Natural Earth 1:50m, public domain. City coordinates from GeoNames cities500, CC BY 4.0.
function registration106(login){
 const dialog=document.createElement('dialog')
 dialog.className='registration106'
 const options=Object.keys(countries).sort((a,b)=>nationName(a).localeCompare(nationName(b),'en'))
 dialog.innerHTML=`<form>
 <header><strong>${t(57)}</strong><button type="button" aria-label="Close" data-close>×</button></header>
 <div class="fields106">
 <label>${tr('countries89')}<select name="country" required><option value="">—</option>${options.map(c=>`<option value="${c}">${nationName(c)}</option>`).join('')}</select></label>
 <label>${tr('city89')}<input data-place readonly disabled aria-haspopup="dialog" placeholder="${tr('city89')}" autocomplete="off"></label>
 </div>

 <div class="fields106"><label>${t(48)}${input('name',48)}</label><label>${t(58)}${input('password',58)}</label></div>
 <div class="fields106 club292"><label>${lang?t(0):"Название клуба"}<input name="clubTitle" required minlength="2" maxlength="28" pattern="[A-Za-z0-9 .'\\-]+" title="A–Z, a–z, 0–9" placeholder="${['Название клуба','Club name','Nom du club','Nombre del club','Vereinsname','Nome do clube'][lang]}"></label></div>

 <button class="join106" disabled>${t(57)} →</button>
 </form>
 <dialog class="registration106 picker292">
 <header><strong></strong><button type="button" aria-label="Close">×</button></header>
 <div class="fields106"><button data-tab="cities">${tr('cities89')}</button><button data-tab="areas"></button></div>
 <input type="search" placeholder="${tr('search18')}" autocomplete="off">
 <div class="towns106"></div>
 <small>GeoNames · CC BY 4.0</small>
 </dialog>`
 app.append(dialog)
 const $=q=>dialog.querySelector(q),form=$('form'),country=$('select'),place=$('[data-place]'),join=$('.join106')
 const picker=$('.picker292'),search=$('[type=search]'),towns=$('.towns106')
 for(const key of ['name','password'])form.elements[key].value=login.elements[key].value
 form.elements.name.pattern='[A-Za-z0-9_]{3,16}'
 form.elements.name.title='A–Z, a–z, 0–9, _ (3–16)'
 let rows=[],city,areas=false,matches=[],shown=0
 dialog.onclose=()=>dialog.remove()
 $('[data-close]').onclick=()=>dialog.close()
 $('.picker292 header button').onclick=()=>picker.close()
 country.onchange=()=>{
  place.value=''
  place.disabled=!country.value
  city=null
  join.disabled=true
 }
 function more(){
  const batch=matches.slice(shown,shown+80)
  towns.insertAdjacentHTML('beforeend',batch.map(r=>`<button type="button" data-city="${r[0]}" aria-pressed="${city===r}">${esc(town132(r))}${r[2]?' · '+esc(district292(r)):''}</button>`).join(''))
  shown+=batch.length
 }
 function filter(){
  const q=search.value.trim().toLowerCase()
  matches=rows.filter(r=>(r[0]<0)===areas&&(!q||[r[1],r[2],r[3],r[6]].some(s=>typeof s==="string"&&s.toLowerCase().includes(q))))
  shown=0
  towns.textContent=matches.length?'':'—'
  towns.scrollTop=0
  more()
 }
 function tab(regions){
  areas=regions
  search.value=''
  for(const b of picker.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',(b.dataset.tab==='areas')===areas)
  filter()
 }
 $('[data-tab=cities]').onclick=()=>tab(false)
 $('[data-tab=areas]').onclick=()=>tab(true)
 search.oninput=filter
 towns.onscroll=()=>{if(towns.scrollTop+towns.clientHeight>=towns.scrollHeight-80&&shown<matches.length)more()}
 place.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();place.click()}}
 place.onclick=async()=>{
  const code=country.value
  $('.picker292 strong').textContent=nationName(code)
  $('[data-tab=areas]').textContent=code==='US'?['Штаты','States','États','Estados','Bundesstaaten','Estados'][lang]:tr('regions18')
  rows=[]
  tab(city?.[0]<0)
  towns.textContent='…'
  picker.showModal()
  search.focus()
  try{
   const list=await cities132(code)
   if(country.value!==code||!picker.open)return
   rows=list.slice().sort((a,b)=>a[0]<0&&b[0]<0?town132(a).localeCompare(town132(b),"en"):0)
   filter()
  }catch{cityLists89.delete(code);if(country.value===code)towns.textContent=t(65)}
 }
 towns.onclick=e=>{
  const row=rows.find(r=>r[0]===Number(e.target.dataset.city))
  if(!row)return
  city=row
  place.value=town132(row)+(row[2]?' · '+district292(row):'')
  join.disabled=false
  picker.close()
  form.elements.name.focus()
 }
 dialog.showModal()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!city||busy)return
  await api('register',{...Object.fromEntries(new FormData(form)),city:city[0]})
  if(data.user){dialog.close();sign255()}
 }
}
