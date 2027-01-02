const paths=[
'M12 2 3 5v6q1 7 9 11 8-4 9-11V5Z M9 11l2 2 4-4',
'M2 6l5.5 5L12 3l4.5 8L22 6l-3 11H5ZM6 21h12',
'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
'M3 7h18l-5-5m5 15H3l5 5',
'M1 9l11-6 11 6-11 6Z M5 12v5q7 6 14 0v-5m3-2v7',
'M4 3h12q2 0 2 2v8H9l-5 4v-4H2V5q0-2 2-2M9 16v2h7l4 3v-3h2V9h-1M7 8h6',
'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
'M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 7q-5 5 0 10m10 0q5-5 0-10M4 4q-7 8 0 16m16 0q7-8 0-16',
'M4 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M1 21q0-7 7-7t7 7M16 4q6 4 0 8m2 3q4 1 4 6',
'M2 5h20v14H2ZM2 6l10 8L22 6',
'M7 7a5 5 0 1 0 10 0 5 5 0 1 0-10 0M3 22q0-8 9-8t9 8',
'M8 3Q12 9 16 3l6 3-2 6-3-1v10H7V11l-3 1-2-6Z',
'M2 21V11h6v10ZM9 21V3h6v18ZM16 21v-7h6v7Z',
'M6 3h12q0 12-6 12T6 3M6 5H2q0 6 6 6m10-6h4q0 6-6 6m-4 4v4m-5 2h10l-2-2H9Z',
'M2 16V8q0-2 2-2l3 3 4-2 4 4q2 2 6 2l1 3v2H2ZM3 15h18M5 18v2m4-2v2m7-2v2m4-2v2M10 11l2-2m1 4 2-2M16 12l-4-4',
'M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 15h1m5 0h1',
'M2 8q10-6 20 0v10q-10 6-20 0ZM2 8q10 6 20 0M7 11v9m10-9v9M12 5V1h4',
8,'M9 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 20v-2a6 6 0 0 1 12 0v2M5 6a2.5 2.5 0 1 0 0 5M19 6a2.5 2.5 0 1 1 0 5M1 19v-2q0-3 4-3M23 19v-2q0-3-4-3',3,'M20 7H3V4l15-2v5M3 7v14h18V7Zm18 5h-6v5h6',2,7,2,8,'M10 3H3v18h7M8 12h14l-5-5m5 5-5 5']
paths[87]='M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.3'
paths[88]='M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20M5 9L9 10M15 10L19 9M5 13L9 14M15 14L19 13'
paths[84]="M3 4h15v15a2 2 0 0 0 4 0V8h-4M3 4v15a2 2 0 0 0 2 2h15M7 9h7M7 13h7M7 17h4";paths[76]=15;paths[77]=2;paths[73]=paths[72]=13
const walletIcon=`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V6q0-1.6 2-2l12-2v5M3 6q0 1 2 1h14a2 2 0 0 1 2 2v2M3 8v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2M22 11h-5a3 3 0 0 0 0 6h5Z"/><circle cx="17.5" cy="14" r="1" fill="currentColor" stroke="none"/></svg>`
const icon=i=>i===20?coinT.replace('<t-coin ','<t-coin class="icon" '):`<svg class="icon" viewBox="0 0 24 24"><path d="${paths[paths[i]]||paths[i]||paths[5]}"/></svg>`
const previewGift=location.hash==='#gift'

paths[92]=13
const routes18={complaints:95,nominations:92,rules:6,profile:10,manager:91,account:90,orders:79,cupOrders:80,academy:4,reports:76,friends:8,tournaments:72,forum:45,questions:87,aboutGame:88,tactics:46,marketForum:78,stadium:16,staff:17,fans:18,auctions:19,finance:20,world:21,news:84,committee:82,market:3}
const linkedGroup120=location.hash.match(/^#(?:league|world)\/([A-Z]{2})\/(\d+)$/)
if(linkedGroup120&&Object.hasOwn(countries,linkedGroup120[1])&&+linkedGroup120[2]>=1&&+linkedGroup120[2]<=255){
 viewedLeague119={code:linkedGroup120[1],group:Number(linkedGroup120[2])-1}
}
const direct18=visit22?81:currentThread?45:viewedLeague119?12:nationCode?77:routes18[location.hash.slice(1)]
const startPremium=location.hash==='#premium'
const startMail=direct18===95||previewGift||location.hash==='#mail'
let lang=+localStorage.lang||0,data={},section=direct18===6?6:[10,90,91].includes(direct18)?10:direct18===81?8:[21,77,82,84,92].includes(direct18)?2:[4,76].includes(direct18)?4:direct18===8?8:direct18===72?1:[45,46,78,87,88].includes(direct18)?5:direct18===3?3:location.hash==='#live'?7:location.hash==='#premiumCup'?1:startMail?9:startPremium?1:0,page=previewGift?83:direct18??({'#roster':11,'#live':22,'#matches':15,'#history':74,'#transfers':75,'#training':14})[location.hash]??(location.hash==='#premiumCup'?73:location.hash==='#cup'?13:startMail?9:startPremium?1:location.hash==='#squad'?11:location.hash==='#league'?12:0),recipient='',busy=false
const t=i=>i===92?'Номинации года':i===21&&section===2?tr("countries89"):i===72?tr("events"):i===89?tr("euro48"):i===87?tr('questions39'):i===88?tr('about39'):i===84?tr("news37"):i===83?tr('admin34'):i===9&&section===9?tr('managers34'):i===82?tr('panel32'):[79,80].includes(i)?tr('order'):i===81?t(10):i>=1000?esc(data.social.boards[i-1000]?.title||''):i===76?tr('reports19'):i===77?nationName(nationCode):i===78?t(3):i===27&&data.office?nationName(data.office.country):i===73?tr("premiumCup"):i===72?tr('events'):labels[i][lang],esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const englandFlag='<span class="flag"></span>'
let flag=englandFlag
const logo=()=>`<button class="logo" onclick="go(0)"><img src="${document.querySelector('link[rel=icon]').href}" alt=""><div>TRIUMPH<small>${t(26)}</small></div></button>`
const navOrder=[0,2,3,4,5,6,7,8,9,1,10]
const menus=[[0,11,12,13,14,15,91,16,17,18,19,20],[1,73,72],[21,84,89,82,92],[3],[4,76],[45,46,78],[6],[22],[8],[83,9],[10,91,90,24,25]]
let orderOrigin117
let pendingDesign281=null
const fabric281=new Image()
fabric281.src='/jersey190.webp?v=191'
const shirtReady281=fabric281.decode?.().catch(()=>{})
function go(s,p=s===9?9:menus[s]?.[0],leagueView=null){
 if(!data.user)return
 if(pendingDesign281&&[11,16,22].includes(p)){
  pendingDesign281.route=[s,p,leagueView]
  return
 }
 if([10,90,91].includes(p))s=10
 if(s===2&&p===82&&!data.club.premium)return
 if(p===25){if(confirm(t(64)))api('logout');return}
 if([79,80].includes(p)){
   if(![79,80].includes(page))orderOrigin117=[0,10,15,72,89].includes(page)?[section,page]:null
 }else{selectedFixture34=null;orderOrigin117=null}
 viewedLeague119=p===12&&leagueView&&(leagueView.code!==data.office.country||leagueView.group!==homeGroup119())?leagueView:null
 if(p!==81){visit22='';visitorTab170=10}
 if(p!==13&&p!==80)stage34=null
 if(p===3)resetMarket363()
 if(p===19)marketPage34=0
 if(p===11)squadSort74='position74'
 if(page===9&&p!==9)selectMail126('')
 if(p===12)data.leagueChat=[]
 playback440=null;currentThread=0;detailId=null;draftLook=null;leagueYear=8;section=s;page=p;render()
 if(p===3||p===19||p===13||p===8||p===22&&Object.values(watched34()).some(g=>g.friend))api('check')
 if(p===83)refreshPanel126()
 if(p===10)api('profile')
 if([9,21,77,84,89,92,93,94,95].includes(p))refreshPanel126()
 if(p===12)refreshLeague120(viewedLeague119)
 if(([72,22].includes(p)||needTours112(p))&&!data.tour?.list)api('check')
 history.replaceState(null,'',location.pathname+location.search+(s===5&&p>=1000?'#forum':p===77?'#world/'+nationCode+(group59===null?'':'/'+(group59+1)):Object.values(routes18).includes(p)?'#'+Object.keys(routes18).find(k=>routes18[k]===p):p===22?'#live':p===15?'#matches':p===74?'#history':p===75?'#transfers':p===14?'#training':p===13?'#cup':p===73?'#premiumCup':p===12?'#league'+(viewedLeague119?'/'+viewedLeague119.code+'/'+(viewedLeague119.group+1):''):p===11?'#squad':p===9?'#mail':p===1?'#premium':''))
}
const card=(title,body,i)=>`<article><h2>${i==null?'':icon(i)}${title}</h2>${body}</article>`
const row=(a,b='')=>`<div class="row"><span>${a}</span><b>${b}</b></div>`
const profile=(name=data.user,slot='profile')=>`<div class="profile">${avatar(slot)}<div><strong>${nick305(name)}${data.club.premium?`<span class="profilePremium" role="img" aria-label="Premium" title="Premium">${icon(1)}</span>`:""}</strong><small>${badge(0)} ${esc(data.club.title||'Northbridge FC')}</small><small>${flag} ${t(27)} · ${division(data.office.sponsor.division)}</small></div></div>`
const form=i=>`<span class="result r${[0,0,1,2,0][i]}">${t([40,40,41,42,40][i])}</span>`
const matches=()=>results.map((score,i)=>row(form(i)+badge(i+2)+teams[i+2],score)).join('')
const next=()=>card(t(32),`<div class="match"><div>${badge(0)}${team127(0)}</div><div><small>${division(data.office.sponsor.division)} · ${t(33)} ${Math.min(30,currentRound26()+1)}</small><strong>14:00</strong><small>${matchDate(Math.min(30,currentRound26()+1))}</small></div><div>${badge(nextOpponent26())}${teams[nextOpponent26()]}</div></div><div class="ground">${icon(16)} ${clubName('stadium')}</div>${preMatch()}`,15)
const input=(name,idx)=>`<input required name="${name}" placeholder="${t(idx)}" maxlength="${idx===47?500:16}" ${name==='password'?'type=password minlength=8':''} value="${name==='target'?esc(recipient):''}">`
function toggleTopic(id){
 const key='topics'+data.user
 const list=JSON.parse(localStorage[key]||'["#0","#1","#2"]')
 localStorage[key]=JSON.stringify(list.includes(id)?list.filter(v=>v!==id):list.concat(id))
 render()
}
function content(){
if(page===83)return notices312()+giftLetters()||row(t(52))
if(section===5)return forumPage()
switch(page){
case 0:return ''
case 1:return premiumPage()
case 12:return leagueTable(8)
case 10:return managerProfile132()
case 14:return groupPage()
case 19:return exchange(true)
case 72:return tournaments()
case 16:return stadiumPage()
case 17:return staffPage()
case 18:return fanPage()
case 20:return financePage()
case 82:return panel32()
case 84:return pressPage(null,true)

case 21:return worldPage()
case 79:case 80:return ''
case 81:return visitorPage22()
case 11:return squadView()
case 3:return exchange(false)
case 4:return academy()
case 76:return scoutReports()
case 77:return nationPage(nationCode)
case 8:return friendsPage()
case 23:return languages.map((l,i)=>`<button class="option ${lang===i?'active':''}" onclick="localStorage.lang=lang=${i};render()">${l}${lang===i?' ✓':''}</button>`).join('')
case 24:return referrals34()
default:return row(t(53))
}
}
const branch39=p=>p===87?-2:p===88?-3:menus[5].indexOf(p)
const board39=b=>b===-2?87:b===-3?88:[45,46,78][b]??997+b
const subscribed=p=>JSON.parse(localStorage['topics'+data.user]||'["#0","#1","#2"]').includes('#'+branch39(p))
function navigation126(slot){return `<div class="bar"><nav>${navOrder.map(i=>`<button data-section="${i}" class="${section===i?'selected':''}" onclick="go(${i});window.scrollTo(0,0)">${i===10?avatar(slot):i===7?antenna158():icon(i)}${i===10?esc(managerName406(data.user))+(data.club.premium?icon(1):""):i===9?labels[9][lang]:t(i)}${i===9?count19(data.social.unread):i===8?count19(data.social.invitations.length+incoming79(data).length):''}</button>`).join('')}</nav></div>`}
function render(){
if(page!==22||playback440?.owner!==data.user)playback440=null
const sidebarSection=page===6?0:section
const previousArena142=disposeArena142?.()
disposeArena142=null
document.title="TRIUMPH · "+t(26)
document.documentElement.lang=['ru','en','fr','es','de','pt'][lang]
if(!data.user){
app.innerHTML=`<article class="login">${languagePicker()}${logo()}<form onsubmit="submitData(event,event.submitter.value)">${input('name',48)}${input('password',58)}<button value="login">${t(56)}</button><button type="button" onclick="registration106(this.form)">${t(57)}</button></form><button onclick="api('guest')">${t(60)}</button></article>`
return
}
if(page===82&&!data.club.premium){
 page=21;section=2;history.replaceState(null,'','#world')
}
if(page===22&&!playback440&&data.coach.live&&(!currentDemo()||currentDemo().key&&finished47(currentDemo()))){
 const own=liveList34().find(g=>g.at<=Date.now()+clockDelta22&&g.pair.some(c=>c.id===0))
 if(own&&currentDemo()?.key!==own.key)return launchDemo(-1,own)
}
flag=nationFlag(data.office.country)
menus[5]=[45,46,78,...data.social.boards.map(b=>999+b.id)]
app.innerHTML=`${ad()}<header><div class="top">${logo()}<div class="team">${badge(0)}<div><span translate="no">${esc(data.club.title||'Northbridge FC')}</span><small>${division(data.office.sponsor.division)} <i></i> ${flag} ${t(27)}</small></div></div><div id="beacon16"></div><div class="status"><u></u>${t(29)} <b id="online">${data.online}</b><i></i>${icon(15)} ${t(30)} <b>${season48()}</b>${languagePicker()}</div></div>
${navigation126('top')}</header>
<main class="${[11,86].includes(page)?'squadLayout':page===85?'report38':''}"><aside><article><h3>${section===9?labels[9][lang]:sidebarSection===0?t(31):section===5?tr('board19'):section===10?t(63):t(section)}</h3>${(section===5?[45,87,88,...menus[5].slice(3).sort((a,b)=>+subscribed(b)-subscribed(a))]:menus[sidebarSection]).map(p=>`<button class="option ${page===p||page===77&&p===21?'active':''}" ${p===82?lock33():''} onclick="go(${sidebarSection},${p})">${p===20?walletIcon:p===83?adminMark319(20):icon(p===90?0:p===91?10:p)}${p===83?t(83)+count19((data.social.notices?.unread||0)+(data.academyLetter&&!data.academyLetter.opened?1:0)):p===90?accountLabel130():p===91?t(10):section===10&&p===10?t(63):t(p)}${section===5&&subscribed(p)?" ★":""}<em>${p===82&&!data.club.premium?icon(1):'›'}</em></button>`).join('')}
${section===9?`<button class="option ${page===93?'active':''}" data-office295 onclick="go(9,93)">${icon(10)}Офис-менеджер${count19(data.social.officeUnread||0)}<em>›</em></button><button class="option ${page===94?'active':''}" data-training365 onclick="trainingOffset365=0;go(9,94)">${icon(14)}Тренерский штаб${count19(data.social.trainingUnread||0)}<em>›</em></button>${reportButton310()}`:''}
${page===81&&data.marketplace.visitor?visitorMenu170():''}</article>
${section===5?`<article><form class="newBoard19" onsubmit="submitData(event,'board')"><input name="subject" maxlength="36" required placeholder="${tr('boardName19')}"><button title="${tr('create')}">＋</button></form></article>`:''}
${[22,85].includes(page)?'<div id="liveCard343" hidden></div>':''}
<article class="manager"  onclick="go(0,10)">${profile()}${managerFacts()}</article></aside>
<div class="center">${page===6?'':page===90?account127():page===91?card(tr('look'),managerPage(),10):page===10?managerProfile132():page===81?'':(data.office.debt&&page!==20?debtNotice298():data.club.bot?row(tr('managerBot')):'')+trainingAlert()}${page===92?nominees255():page===6?guidePage178():[10,90,91].includes(page)?'':page===81?visitorPage22():page===85?matchPage38():page===86?profileBody38():page===22?playback440?liveMain16():liveTournaments107()+watchBar48()+liveMain16()+livePanel34()+demoList38():page===74||page===75?archivePage():page===1?premiumPage():page===12?leaguePage():page===0?clubPage()+pressPage()+academyNote181():page===13||page===73?cupPage():page===15?clubCalendar34():page===93?transferInbox266()||card('Офис-менеджер',row(data.social.transfers?'Писем о трансферах пока нет':'…'),20):page===95?reports310():page===94?trainingInbox365():page===89?europe48():page===9?mailPage():card(page===11?t(11)+" · "+roster().length:t(page),content(),page)}</div>
<aside>${page===92?worldAside():page===6?guideNav178():page===72?tourAside92():page===85?matchAside38():page===86?profileAside38():page===81?(visitingLeague170()?groupAside120():visitorAside34()):page===91?managers34():[10,90].includes(page)?(page===10?clubActions135():'')+orders112()+managers34():page===1?premiumAside34():page===82?panelSide32():section===4?academyAside():section===5?forumAside():[3,16,17,18,19,20,21,77,84].includes(page)&&section!==5?officeAside():page===22?liveAside16():page===14?coachAside():page===13?cupAside()+cupLeaders107():page===73?premiumAside():page===12?leagueAside():page===0?clubActions135()+orders112()+clubSidebar():page===11?squadPanel():`${card(t(34),standings()+`<button class="more" onclick="go(0,12)">${t(38)} →</button>`,12)}
${page===15?poolAside109():card(t(39),`<button class="form" onclick="go(0,15)">${results.map((_,i)=>form(i)).join('')}</button>`,7)}`}${page===77?countryStaff305(nationCode,true):admin128()}</aside></main><footer class="footer126">${socialIcons126()}</footer>`
if(page===6)guideCalc178()
if(page===9&&mailDraft124)preview29(document.querySelector('.compose124 textarea'))
if(page===12||visitingLeague170())refreshLeagueStatus122()
if(page===79||page===80)mountTactics(page===80)

updateTimers22()
if(page===82)load32()
if(page===0||page===81&&visitorTab170===0)fitScarf189()
header235()
if(page===22)mountFlight235()
if(page===22||page===85)refreshCard343()
else selected343=null
if(page===16)mountArena142(previousArena142)
if(page===81&&visitorTab170===16)mountArena142(previousArena142,data.office.visitor)
if(page===14)compute26(document.querySelector(".calc26"))
markRead19()
const nav=document.querySelector('nav'),selected=nav.querySelector('.selected')
const active=document.querySelector('aside .active')
if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.clientWidth/2
nav.scrollLeft=selected.offsetLeft-nav.clientWidth/2
const chosen=document.querySelector('.roster .chosen')
if(chosen){
  const list=chosen.parentElement
  list.scrollTop=chosen.offsetTop-list.clientHeight/2+chosen.clientHeight/2
  list.scrollLeft=chosen.offsetLeft-list.clientWidth/2+chosen.clientWidth/2
}
}
function refreshLeague120(view){
 if(page!==12||view!==viewedLeague119)return
 if(busy)return setTimeout(()=>refreshLeague120(view),100)
 api('check')
}
function submitData(e,a){e.preventDefault();api(a,Object.fromEntries(new FormData(e.target)))}
async function api(action,fields={}){
const design=['kit','stadiumStyle'].includes(action)
if(design)pendingDesign281??={}
if(busy){
  if((design||busy==='check'||busy==='readMail')&&action!=='check')setTimeout(()=>api(action,fields),100)
  return
}
busy=action
const requestedView=viewedLeague119
const drafts=['vote','reply','publish'].includes(action)?
  [...document.querySelectorAll('.press [name=msg],.press [name=subject]')].filter(el=>!(action==='publish'&&el.name==='subject')&&el.id!==(action==='publish'?'newsDraft':action==='reply'?'reply'+fields.id:'')).map(el=>[el.id,el.value]):[]
try{
const r=await fetch('/api',{method:'POST',keepalive:design,headers:{'Content-Type':'application/json'},body:JSON.stringify({action,nominees255:page===92,academyInbox:page===83,profilePage:page===10,friendsPage:page===8,friendStreams:page===22&&data.user&&data.schedule?Object.values(watched34()).filter(g=>g.friend&&g.at<=Date.now()+clockDelta22).map(g=>g.friend):[],reportPage:page===95,reportIndex:reportIndex310,reportCategory:reportCategory334,mailPage:page===9||page===93,champions295:page===89||selectedFixture34?.startsWith('euro-'),transferLimit:transferLimit266,trainingInbox:page===94,trainingOffset:trainingOffset365,mailPeer:mailPeer126,mailLimit:mailLimit126,worldPage:[21,84].includes(page),wealthCountry:page===77?nationCode:null,cupStats:page===13,leaguePage235:page===12,leagueView:page===12||visitingLeague170()?viewedLeague119:null,tourPage:needTours112(page)||[72,22].includes(page)||!!selectedFixture34?.startsWith('private-')||action==='answerTournament',viewOwner:visit22,thread:currentThread,branch:branch39(page),preview:previewGift,ref:new URLSearchParams(location.search).get('ref')||'',...fields})})
const d=await r.json()
if(!d.paused292&&document.getElementById('paused293')){location.reload();return}
if(d.paused292){
 data={}
 app.innerHTML=`<article id="paused293" class="login">${logo()}<h2>Сезон приостановлен</h2><p>Игровое время остановлено · ${new Date(d.at).toLocaleString()}</p><p>Игра продолжится автоматически после запуска сезона.</p><button onclick="location.href='/admin.html'">Панель управления</button></article>`
 setTimeout(()=>api('check'),5000)
 return
}
if(d.denied)return alert(d.denied)
if(d.stop){
 data={}
 app.innerHTML=`<article class="login">${logo()}<h2>${esc(d.stop)}</h2><p>${esc(d.message)}</p>${d.until?'<small>'+new Date(d.until).toLocaleString()+'</small>':''}<button onclick="location.reload()">Обновить</button><details><summary>Вход владельца</summary><form onsubmit="submitData(event,'login')">${input('name',48)}${input('password',58)}<button>Войти в игру</button></form></details><button onclick="location.href='/admin.html'">Панель управления</button><button onclick="api('logout')">Выйти</button></article>`
 return
}
if(page===12&&requestedView!==viewedLeague119&&action==='check')return
if(d.error===9){
 document.querySelector('dialog.auction22 input:focus')?.blur()
 setTimeout(()=>api('check'),0)
}
if(d.error)return alert(d.error===12?tr('needCoach376'):d.error===11?tr('limit34'):d.error===10?tr('unavailable26'):d.error===9?tr('changed22'):d.error===8?tr('needRoles'):d.error===7?tr('boostRule'):d.error===6?tr('funds'):d.error===4?tr('limit377'):d.error===5?tr('limit10'):d.error===3?tr('noNumber'):d.error===2?tr("taken"):t(59))
if(action==="release"||action==="logout")detailId=null
if(action==='logout'||(action==='post'&&page===9&&fields.msg===mailDraft124)){
 mailDraft124='';drafts126.delete(mailPeer126)
 if(action==='logout'){drafts126.clear();mailPeer126=''}
 else mailPeer126=d.social.mail?.peer||fields.target
 recipient=mailPeer126;mailFilter124='all'
}
const accountChanged=d.user!==data.user
if(accountChanged)resetMarket363()
if(action==='logout'){visit22='';currentThread=0;recipient='';localStorage.out=1;draftLook=null;section=page=0}
if(d.user){
 delete localStorage.out
 const url=new URL(location.href)
 if(url.searchParams.has('login')){
  url.searchParams.delete('login')
  history.replaceState(history.state,'',url)
 }
}
if(action==='check'&&section===5&&document.querySelector('.entry30:not([hidden]),.editor29 textarea:valid,.start29:not([hidden])'))return
if(action==='check'&&(page===12||visitingLeague170())&&d.user&&d.social?.invitations.length===data.social?.invitations.length&&d.social?.unread===data.social?.unread&&d.user===data.user){
  if(data.leagueChat?.[0]?.id!==d.leagueChat?.[0]?.id){
    data.faces=d.faces;data.leagueChat=d.leagueChat
    if(document.querySelector('.chatStream'))document.querySelector('.chatStream').innerHTML=chatStream()
  }
}else if(action==='check'&&document.querySelector('input:focus,textarea:focus,select:focus,.press textarea:valid,.press input:valid'))return
if(d.user&&d.user===data.user&&!d.club.medals)d.club.medals=data.club.medals
if(d.user&&d.user===data.user&&data.schedule&&d.schedule&&data.schedule.restart!==d.schedule.restart){
 localStorage.removeItem('demo16:'+d.user)
 location.reload()
 return
}
const appearance281=x=>JSON.stringify([x.club?.colors,x.club?.patterns,x.office?.decor,x.office?.levels])
const refresh=accountChanged||(page===17&&JSON.stringify(data.office?.contracts)!==JSON.stringify(d.office?.contracts))||(page===13&&JSON.stringify(data.schedule?.rankings?.cupPlayers)!==JSON.stringify(d.schedule?.rankings?.cupPlayers))||(page===94&&JSON.stringify(data.social?.trainingLetters)!==JSON.stringify(d.social?.trainingLetters))||((page===3||page===19||page===86&&selected38?.kind==='lot')&&JSON.stringify(data.marketplace?.lots)!==JSON.stringify(d.marketplace?.lots))||JSON.stringify(data.social?.notices)!==JSON.stringify(d.social?.notices)||JSON.stringify(data.club?.reports)!==JSON.stringify(d.club?.reports)||(page===90&&JSON.stringify(data.club?.violations)!==JSON.stringify(d.club?.violations))||JSON.stringify(data.club?.moderators)!==JSON.stringify(d.club?.moderators)||(page===89&&JSON.stringify(data.office?.champions)!==JSON.stringify(d.office?.champions))||(page===92&&JSON.stringify(data.office?.nominees)!==JSON.stringify(d.office?.nominees))||([0,11,16].includes(page)&&appearance281(data)!==appearance281(d))||([9,93].includes(page)&&JSON.stringify(data.social?.transfers)!==JSON.stringify(d.social?.transfers))||(page===92&&JSON.stringify(data.office?.nominees)!==JSON.stringify(d.office?.nominees))||((page===12||visitingLeague170())&&JSON.stringify(d.office?.news235)!==JSON.stringify(data.office?.news235))||(page===14&&(d.coach?.planStart!==data.coach?.planStart||d.coach?.nextReport!==data.coach?.nextReport||d.coach?.next!==data.coach?.next||JSON.stringify(d.coach?.week)!==JSON.stringify(data.coach?.week)))||(page===10&&d.club?.medals?.count!==data.club?.medals?.count)||(page===0&&data.club?.rename?.allowed!==d.club?.rename?.allowed)||(page===9&&JSON.stringify(data.social?.mail)!==JSON.stringify(d.social?.mail))||(page===12&&JSON.stringify(data.office?.groupView)!==JSON.stringify(d.office?.groupView))||(needTours112(page)&&!data.tour?.list&&!!d.tour?.list)||(page===15&&JSON.stringify([data.schedule?.dates,data.schedule?.queues])!==JSON.stringify([d.schedule?.dates,d.schedule?.queues]))||(page===17&&JSON.stringify(data.office?.contracts)!==JSON.stringify(d.office?.contracts))||([0,10,12,13,15,72,79,80].includes(page)&&JSON.stringify(data.schedule?.orderable)!==JSON.stringify(d.schedule?.orderable))||([12,13].includes(page)&&JSON.stringify(data.schedule?.rankings)!==JSON.stringify(d.schedule?.rankings))||d.social?.unread!==data.social?.unread||([72,9,22].includes(page)&&JSON.stringify(data.tour)!==JSON.stringify(d.tour))||notices79(d)!==notices79(data)||(page===22&&data.schedule?.games?.find(g=>g.live)?.live.minute!==d.schedule?.games?.find(g=>g.live)?.live.minute)||(page===22&&data.coach?.live?.key!==d.coach?.live?.key)||(page===15&&JSON.stringify(data.schedule?.games)!==JSON.stringify(d.schedule?.games))||([3,11,19,81].includes(page)&&JSON.stringify([data.marketplace?.lots,data.marketplace?.visitor,data.squad])!==JSON.stringify([d.marketplace?.lots,d.marketplace?.visitor,d.squad]))||d.social?.unread!==data.social?.unread||d.social?.invitations.length!==data.social?.invitations.length||
 (d.user&&((section===5||section===8)&&JSON.stringify([data.social,data.friends?.map(f=>[f.name,f.news])])!==JSON.stringify([d.social,d.friends.map(f=>[f.name,f.news])])||
 ((page===84||page===0)&&JSON.stringify(data.releases)!==JSON.stringify(d.releases))||section===2&&JSON.stringify([data.office?.world,data.office?.seats,data.office?.regions])!==JSON.stringify([d.office.world,d.office.seats,d.office.regions])||
 section===4&&JSON.stringify(data.office?.missions)!==JSON.stringify(d.office.missions)))||(d.user&&data.office&&(d.office.roof!==data.office.roof||d.office.capacity!==data.office.capacity||data.office.count!==d.office.count||d.perks.balance!==data.perks.balance))||(page===14&&data.coach?.next!==d.coach?.next)||(page===0&&JSON.stringify(data.releases)!==JSON.stringify(d.releases))||(page===73&&JSON.stringify(data.participants)!==JSON.stringify(d.participants))||data.user!==d.user||d.club?.premium!==data.club?.premium||data.perks?.month!==d.perks?.month||
  data.perks?.alert?.id!==d.perks?.alert?.id||(page===72&&JSON.stringify(data.perks?.cups)!==JSON.stringify(d.perks?.cups))||JSON.stringify(data.academyLetter)!==JSON.stringify(d.academyLetter)||((section===5||section===9)&&JSON.stringify(data.posts)!==JSON.stringify(d.posts))
if(!d.club?.premium){
 loaded32=null;filter32=null
 if(data.club?.premium)document.querySelectorAll('dialog:has(.board31,.log32,.crew27)').forEach(d=>d.close())
}
if(d.club){
 d.supportsCrests=Object.hasOwn(d.club,'design')
 if(action==='crest'&&d.supportsCrests)localStorage.removeItem('crest83:'+d.user)
 restoreCrest83(d)
}
if(!data.user&&d.user)await shirtReady281
data=d
if(d.user&&action==='check')header235()
if(d.club?.staff){
 const staff=d.club.staff
 for(let i=0;i<3;i++){
  scoutNames[i]=staff[i+1].name
  scoutLooks[i]=staff[i+1].look
 }
 for(let i=0;i<5;i++){
  staff18[i]=staff[i+4].name
  looks18[i]=staff[i+4].look
 }
}
if(d.user&&page===12&&viewedLeague119&&viewedLeague119.code===d.office.country&&viewedLeague119.group===homeGroup119())viewedLeague119=null
if(d.user&&pending29){const [,kind,id]=pending29;pending29=null;setTimeout(()=>follow29(kind,+id),0)}
if(d.marketplace)clockDelta22=d.marketplace.now-Date.now()
if(action==='location'){setTimeout(()=>api('visit'),0)}
if(action==='order'){if(orderOrigin117)go(...orderOrigin117);else if(fields.fixture?.startsWith('private-'))go(1,72);else go(0,fields.fixture?.startsWith('friendly')?15:fields.cup?13:12);savedNotice();return}
if(action==='check'&&d.user&&[79,80].includes(page))return
if(action==='check'&&d.user&&page===11){
 const panel=document.querySelector('[data-injuries429]')
 if(panel&&panel.dataset.injuries429!==injuryStamp429())return render()
}

if(d.social?.createdBoard){page=999+d.social.createdBoard;currentThread=0}
if(d.social?.opened&&section===5){
 currentThread=d.social.opened
 history.replaceState(null,'','#forum/'+currentThread)
}
if(section===5&&currentThread&&d.social){
 const thread=d.social.threads.find(r=>r.id===currentThread)
 if(thread)page=board39(thread.branch)
}
if(action==='retire375'){
 go(0)
 document.querySelector('.hall359')?.scrollIntoView({block:'center'})
 return
}
if(action==='signYouth'){enterSquad(fields.id);return}
if(action==='academyPick'){enterSquad(d.academyLetter.chosen);return}
if(action==='post'&&fields.target==='#league'&&(page===12||visitingLeague170())&&d.user){
  document.querySelector('.chatStream').innerHTML=chatStream()
  document.querySelector('.leagueChat form').reset()
  document.querySelector('.chatStream').scrollTop=0
}else if(action!=='check'||refresh&&!document.querySelector('input:focus,textarea:focus,select:focus,.press textarea:valid,.press input:valid'))render()
else if(document.querySelector('#online'))online.textContent=d.online
if((page===12||visitingLeague170())&&data.user)refreshLeagueStatus122()
if(page===8&&data.user)refreshFriends161()
for(const [id,value] of drafts){
  const field=document.getElementById(id)
  if(field)field.value=value
}

if(['list','raise','delist','buy','watch','bid'].includes(action))document.querySelectorAll('.customDialog[open]').forEach(box=>box.close())
if(['newTournament','inviteTournament','answerTournament','list','raise','delist','scout','friend','accept','buy','location','hire','build','roof','bid','schedule','order','club','crest','kit','stadiumStyle','train','boost'].includes(action)){document.querySelector('.customDialog')?.close();savedNotice()}
}catch(e){console.error(e);if(action!=='check')alert(t(65))}
finally{
 busy=false
 if(design){
  const route=pendingDesign281?.route
  pendingDesign281=null
  if(route)go(...route)
 }
}
}
render()
let pending29=location.hash.match(/^#(club|player|player-id|match|market-player|lot|youth)\/([1-9]\d{0,14})$/)
if(!new URLSearchParams(location.search).has('login'))api(localStorage.out||location.search.includes('ref=')?'check':'guest')
setInterval(()=>{if(data.user&&!document.hidden)api('check')},5000)
function owner127(owner){
 return esc(data.office.seats.find(s=>s.owner===owner)?.title||'Northbridge FC')
}
function team127(id,foreign=false){
 const seat=foreign?groupSeat120(id):id===0?data.club:seat48(id)
 return seat?.title||teams[id]
}
function accountLabel130(){return ['Учётная запись','Account','Compte','Cuenta','Konto','Conta'][lang]}
function account127(){
 const history=data.club.violations||[],n=history.length
 const labels=[
 ['Учётная запись','Нарушения','История нарушений','Нарушений нет'],
 ['Account','Violations','Violation history','No violations'],
 ['Compte','Infractions','Historique','Aucune infraction'],
 ['Cuenta','Infracciones','Historial','Sin infracciones'],
 ['Konto','Verstöße','Verlauf','Keine Verstöße'],
 ['Conta','Infrações','Histórico','Sem infrações']
 ][lang]
 const scale=Array.from({length:10},(_,i)=>`<i style="--tone:hsl(${130-i*14.4} 70% 54%);opacity:${i<n?1:.27}"></i>`).join('')
 return card(labels[0],`<div class="discipline127"><div>${labels[1]} <b>${n}</b></div><div class="scale127" role="meter" aria-label="${labels[1]}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${Math.min(n,10)}">${scale}</div>
 <strong>${labels[2]}</strong>${history.map(v=>`<p><small>${new Date(v.stamp).toLocaleDateString(locale())}</small>${esc(v.reason)}</p>`).join('')||`<p class="clean127">✓ ${labels[3]}</p>`}</div>`,10)
}
function cupName127(c){
 return c?.mine?team127(0):Number.isInteger(c?.id)&&c.id<16?team127(c.id):c?.name
}
function editTitle127(button){
 if(!data.club.rename?.allowed)return
 const form=document.createElement('form')
 form.className='rename'
 form.innerHTML=`<input aria-label="${t(0)}" minlength="2" maxlength="28" pattern="[A-Za-z0-9 .'\\-]+" title="A–Z, a–z, 0–9" required value="${esc(data.club.title||'')}"><button>${tr('save')}</button><button type="button" onclick="render()">×</button>`
 button.replaceWith(form)
 form.elements[0].focus()
 form.onsubmit=e=>{
  e.preventDefault()
  const value=form.elements[0].value.trim().replace(/\s+/g,' ')
  if(value===(data.club.title||'Northbridge FC'))return render()
  if(confirm((lang?'One change per off-season. Confirm?':'Изменить имя клуба? Следующая смена будет доступна только в следующем межсезонье.')+'\n'+value))api('club',{field:'title',value})
 }
}

const letters406=Object.fromEntries(Array.from('абвгдеёжзийклмнопрстуфхцчшщъыьэюяіїєґў',(c,i)=>[c,"a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch ' y ' e yu ya i yi ye g u".split(' ')[i]]))
function managerName406(name){
 return String(name??'').replace(/[ъь]/gi,'').replace(/[а-яёіїєґў]/gi,c=>{
  const lower=c.toLowerCase(),out=letters406[lower]
  return c===lower?out:out[0].toUpperCase()+out.slice(1)
 })
}
function nick305(name){
 const person=data.club?.moderators?.find(s=>s.owner===name)
 return staffBadge305(person,lang)+'<span translate="no">'+esc(managerName406(name))+'</span>'
}
function admin128(){
 const panel=data.club.staffRole==='owner'?'<a href="/admin.html" style="display:block;color:#ffda82;padding:14px">Панель управления →</a>':''
 if(data.club.moderators?.length)return `<article class="admin128"><h2>${icon(10)}${tr('admin34')}</h2>${data.club.moderators.map(s=>row(nick305(s.owner),staffLabel305(s.role,lang))).join('')}${panel}</article>`

 const empty=['Пока не назначены','None assigned yet','Aucune affectation','Sin asignar','Noch nicht zugewiesen','Ainda sem atribuição'][lang]
 return `<article class="admin128"><h2>${icon(10)}${tr('admin34')}</h2><div><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="#292929" stroke="#665839"/><circle cx="22" cy="16" r="7" fill="currentColor"/><path d="M9 35Q10 25 22 25T35 35Q22 45 9 35" fill="currentColor"/></svg>${empty}</div>${panel}</article>`
}
function archive128(count){
 const rows=data.squad.filter(p=>p.removed===2)
 if(!rows.length)return ''
 const label=['Архив состава','Squad archive','Archives','Archivo','Archiv','Arquivo'][lang]
 return `<details class="archive128"><summary>${label} · ${rows.length}</summary>${rows.map(({id})=>row(esc(data.office.incoming[id]?.name||playerName(id)),`<button ${count>=30?'disabled':''} onclick="api('restore128',{id:${id}})">＋ ${t(11)}</button>`)).join('')}</details>`
}
