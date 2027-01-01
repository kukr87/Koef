function retire375(uid,button,name=roster().find(p=>p.publicId===uid)?.name){
 const question=[
  'Завершить карьеру и добавить в зал славы? Игрок навсегда покинет состав. Форма, статистика и награды сохранятся.',
  'Retire this player permanently and induct him into the Hall of Fame? His kit, stats and awards will be saved.',
  'Retraite définitive et entrée au Hall des légendes ? Maillot, statistiques et trophées seront conservés.',
  '¿Retirar definitivamente al jugador e incluirlo en el Salón de la fama? Se guardarán su equipación, estadísticas y premios.',
  'Karriere endgültig beenden und in die Ruhmeshalle aufnehmen? Trikot, Statistiken und Titel bleiben erhalten.',
  'Encerrar a carreira definitivamente e incluir no Hall da fama? Equipamento, estatísticas e troféus serão guardados.'
 ]
 if(!name||button.disabled||!confirm(name+'\n\n'+question[lang]))return
 button.disabled=true
 api('retire375',{uid,confirmed:true}).finally(()=>button.disabled=false)
}
const hallText359=[
 'Зал славы|Открыть|Выйти|Образец|За клуб|Матчи|Голы|Передачи|Сейвы|Минуты|В зал славы|Пока нет завершивших карьеру игроков|Потяните для обзора|Не удалось открыть зал',
 'Hall of Fame|Enter|Exit|Demo|For the club|Games|Goals|Assists|Saves|Minutes|Induct|No retired players yet|Drag to look around|Could not open the hall',
 'Hall des légendes|Entrer|Sortir|Exemple|Pour le club|Matchs|Buts|Passes|Arrêts|Minutes|Ajouter|Aucun retraité|Glissez pour regarder|Ouverture impossible',
 'Salón de la fama|Entrar|Salir|Ejemplo|Con el club|Partidos|Goles|Asistencias|Paradas|Minutos|Añadir|Sin retirados|Arrastra para mirar|No se ha podido abrir',
 'Ruhmeshalle|Öffnen|Verlassen|Beispiel|Im Verein|Spiele|Tore|Vorlagen|Paraden|Minuten|Aufnehmen|Keine Ex-Spieler|Ziehen zum Umsehen|Öffnen fehlgeschlagen',
 'Hall da fama|Entrar|Sair|Exemplo|Pelo clube|Jogos|Golos|Assistências|Defesas|Minutos|Adicionar|Sem reformados|Arraste para olhar|Erro ao abrir'
].map(s=>s.split('|'))
function wreath359(){
 return `<svg viewBox="-70 -55 140 110" aria-hidden="true">${[-1,1].map(k=>`<g transform="scale(${k} 1)" fill="currentColor">
 <path d="M-8 51Q69 41 40 -35Q74 40 -8 54Z"/>
 ${Array.from({length:9},(_,i)=>`<path transform="rotate(${i*11-47}) translate(48 0)" d="M1 6Q3 -6 13 -12Q12 1 1 6M-1 5Q-10 0 -9 -10Q-1 -5 -1 5"/>`).join('')}</g>`).join('')}
 <path fill="currentColor" d="M0 -50L5 -39 18 -38 8 -29 11 -16 0 -23 -11 -16 -8 -29 -18 -38 -5 -39Z"/></svg>`
}
function hallEntry359(){
 const enabled=data.club.premium&&!data.club.bot
 return `<article class="hall359"><h2>${wreath359()}${hallText359[lang][0]}<small>PREMIUM</small></h2>
 ${enabled?'<club-hall>…</club-hall>':`<p>${tr('locked')}</p>`}</article>`
}
function trophies360(p){
 if(p.awards)return p.awards
 return earned().filter(([year,tier])=>year&&p.played.some(g=>g.season===year&&g.competition===(tier?'league':'cup')))
}
customElements.define('club-hall',class extends HTMLElement{
 connectedCallback(){
  this.owner=data.user
  this.load()
 }
 async load(){
  try{
   const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'hall359'})})
   const info=await res.json()
   if(!this.isConnected||data.user!==this.owner)return
   if(!res.ok||!info.members)throw Error()
   this.info=info
   this.draw(0)
  }catch{
   this.innerHTML=`<button>${hallText359[lang][13]} ↻</button>`
   this.firstElementChild.onclick=()=>this.load()
  }
 }
 legend(p,index){
  const labels=hallText359[lang]
  const art=portrait(p.face,p.num,false,null,'hall359_'+index,p.kit||shirt45({name:teams[0]},p.role),p)
  const stats=[['games',5],p.role===0?['saves',8]:['goals',6],['assists',7],['minutes',9]]
  const awards=trophies360(p)
  return `<div class="legend360">
   <div class="picture360"><b>${p.num}</b>${art}</div>
   <div class="record360">
    <small>${esc(position(p))}</small>
    <h3>${esc(p.name)}</h3>
    <div class="stats360">${stats.map(([key,label])=>`<span><b>${p[key]}</b>${labels[label]}</span>`).join('')}</div>
    <strong>${tr('awards')} · ${awards.length+(p.medals?.length||0)}</strong>${medal257(p)}
    <div class="cups360">${awards.map(([year,tier],i)=>trophy([year,tier],'hall'+index+'_'+i)).join('')}</div>
   </div></div>`
 }
 draw(index){
  const {members,candidates}=this.info,labels=hallText359[lang]
  const size=4,pages=Math.ceil(members.length/size),start=index*size
  const players=members.length?members.slice(start,start+size):[
   {face:12,name:'Leon Mercer',num:10,role:3,games:186,goals:94,assists:38,minutes:15120,awards:[[9,1],[8,0]]},
   {face:27,name:'Evan Hall',num:1,role:0,games:213,saves:542,assists:2,minutes:19170,awards:[[9,1]]},
   {face:8,name:'Ryan Cole',num:5,role:1,games:158,goals:12,assists:16,minutes:13740,awards:[[9,1],[8,0],[8,2]]},
   {face:19,name:'Theo West',num:8,role:2,games:192,goals:43,assists:81,minutes:16410,awards:[[8,0]]}
  ].map(p=>({...p,demo:true}))
  this.innerHTML=`${members.length?'':'<strong class="demo362">'+labels[3]+'</strong>'}
   <div class="gallery362" aria-live="polite">${players.map((p,i)=>this.legend(p,start+i)).join('')}</div>
   ${pages>1?`<div class="turn360"><button aria-label="←">‹</button>${index+1} / ${pages}<button aria-label="→">›</button></div>`:''}
   ${candidates.length?`<div class="add360"><select aria-label="${labels[10]}">${candidates.map(c=>`<option value="${c.uid}">${esc(c.name)} · #${c.uid}</option>`).join('')}</select><button>${labels[10]} ＋</button></div>`:!members.length?`<p>${labels[11]}</p>`:''}`
  this.querySelectorAll('.turn360 button').forEach((button,i)=>button.onclick=()=>{
   this.draw((index+(i?1:-1)+pages)%pages)
   this.querySelectorAll('.turn360 button')[i].focus({preventScroll:true})
  })
  const add=this.querySelector('.add360 button')
  if(add)add.onclick=()=>{
   const uid=Number(this.querySelector('select').value)
   retire375(uid,add,candidates.find(c=>c.uid===uid)?.name)
  }
 }
})
