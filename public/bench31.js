Object.assign(dictionary,Object.fromEntries(`medical31|Калькулятор лечения|Recovery calculator|Calcul des soins|Calculadora médica|Heilungsrechner|Cálculo de recuperação
saved31|Сэкономлено|Time saved|Temps gagné|Tiempo ahorrado|Zeitgewinn|Tempo poupado
base31|Без врача|Without doctor|Sans médecin|Sin médico|Ohne Arzt|Sem médico
rank31|Рейтинг судей|Referee ranking|Classement des arbitres|Clasificación arbitral|Schiedsrichter-Rangliste|Ranking de árbitros
grade31|Оценка за матч|Match grade|Note du match|Nota del partido|Spielnote|Nota do jogo
games31|Матчей за сезон|Season games|Matchs de la saison|Partidos de temporada|Saisonspiele|Jogos da época
per31|За матч|Per match|Par match|Por partido|Pro Spiel|Por jogo
calls31|Спорные решения|Questionable calls|Décisions discutables|Decisiones dudosas|Strittige Entscheidungen|Decisões duvidosas
method31|Оценка учитывает позицию и внимание в быстрых атаках, при пенальти, удалениях и офсайдах. Рейтинг учитывает четыре стартовые оценки по 8 баллов. Демо-матчи учитываются только в этом браузере.|Positioning and focus are tested on breaks, penalties, dismissals and offsides. Ratings start with four scores of 8. Demos count only in this browser.|Placement et attention sur contres, penalties, expulsions et hors-jeu. Quatre notes initiales de 8. Démos locales.|Posición y atención en contras, penaltis, expulsiones y fueras de juego. Cuatro notas iniciales de 8. Demos locales.|Position und Fokus bei Kontern, Elfmetern, Platzverweisen und Abseits. Vier Startnoten von 8. Lokale Demos.|Posição e atenção em contra-ataques, penáltis, expulsões e foras de jogo. Quatro notas iniciais de 8. Demos locais.`.split('\n').map(l=>{const [k,...v]=l.split('|');return [k,v]})))
function medical31(){
 return card(tr('medical31'),`<div class="med31"><label>${tr('base31')} · ${tr('week')}<input aria-label="${tr('heal21')}" type="number" min="1" max="104" value="4" oninput="this.closest('.med31').querySelector('output').innerHTML=this.value&&this.validity.valid?recovery31(+this.value):''"></label><output>${recovery31(4)}</output></div>`,17)
}
function recovery31(weeks){
 const base=MatchEngine.recoveryHours(weeks)
 return `<div class="heal31"><b>${terms('jobs18')[1]}</b><b>${tr('heal21')}</b><b>${tr('saved31')}</b></div>`+[1,2,3,4,5].map(level=>{
   const h=MatchEngine.recoveryHours(weeks,level)
   return `<div class="heal31 ${activeGrade(1)===level?'on31':''}"><strong>${level} · −${level*5}%</strong><span>${hours21(h)}</span><span>${hours21(base-h)}</span></div>`
 }).join('')+`<small>${tr('risk21')} · −5% × ${tr('coachLvl')} · ${terms('jobs18')[1]} ${activeGrade(1)}/5</small>`
}
// National name banks. Countries with a shared language use separate registries.
const pools31={}
for(const line of `RU|Алексей Илья Дмитрий Сергей Максим Роман Никита Артём|Лебедев Власов Крылов Орлов Соколов Морозов Волков Зуев
GB|James Oliver Martin Alan Michael Thomas Ryan Daniel|Taylor Cooper Walker Wood Wilson Clark Shaw Webb
ES AR UY CO EC CL PE PY VE BO MX CR PA HN SV GT|Diego Juan Pablo Luis Sergio Carlos Miguel Mateo|García López Sánchez Romero Ruiz Torres Vega Ramos
DE AT CH|Lukas Max Felix Stefan Leon Erik Markus Paul|Schmidt Keller Bauer Wagner Fischer Braun Koch Mayer
FR|Jean Pierre Luc Hugo Louis Jules Marc Theo|Martin Dubois Leroy Garnier Petit Mercier Robert Morel
IT|Luca Marco Paolo Enzo Matteo Andrea Gianni Fabio|Rossi Conte Ricci Marino Riva Ferrari Gallo Serra
PT BR CV AO|João Luis Pedro Tiago Rui Paulo Bruno Diogo|Silva Costa Gomes Santos Alves Ferreira Soares Lima
BE NL|Jan Bram Lucas Tom Joris Daan Pieter Dirk|Bos Peeters Smit Jacobs Visser Bakker Janssen Vos
HR RS BA ME MK SI|Marko Nikola Luka Ivan Petar Milan Filip Stefan|Jović Ilić Popović Kovač Babić Tomić Marić Savić
DK SE NO|Erik Jens Lars Nils Sven Karl Henrik Ole|Lund Berg Dahl Holm Lind Hansen Strand Nord
PL|Jan Piotr Adam Tomasz Marek Paweł Filip Jakub|Nowak Kowalski Mazur Lis Zieliński Wójcik Dudek Kaczmarek
UA BY|Андрій Іван Максим Роман Олег Сергій Данило Петро|Бондар Коваль Шевченко Мороз Гончар Мельник Кравчук Савчук
TR AZ|Ali Emre Murat Can Deniz Orhan Kemal Onur|Yılmaz Demir Kaya Aslan Arslan Aydın Kurt Çelik
CZ SK|Jan Marek Pavel Tomáš Roman Petr Adam Martin|Novák Svoboda Horák Dvořák Veselý Procházka Černý Kučera
HU|István László Ádám Tamás Zoltán Péter Ferenc Gábor|Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár
RO MD|Andrei Dan Victor Mihai Florin Adrian Ion Radu|Popa Ionescu Stan Dumitru Popescu Marin Tudor Rusu
GR CY|Nikos Giorgos Kostas Andreas Petros Christos Dimitris Manos|Pappas Georgiou Nikolaou Vasileiou Ioannou Antoniou Petrou Alexiou
IE US CA JM TT ZA AU NZ|Jack Sean Liam Owen Patrick Connor Kevin Noah|Smith Kelly Murphy Brown Green Ryan Williams King
IS|Jón Erik Aron Karl Ólafur Björn Einar Ari|Jónsson Karlsson Guðmundsson Magnússon Ólafsson Einarsson Sigurðsson Arnarsson
FI EE|Mika Jari Antti Olli Sami Marko Timo Ari|Virtanen Laine Koski Niemi Lehto Mäkelä Aaltonen Kivi
AL|Arben Ilir Dritan Alban Erion Altin Besnik Artan|Hoxha Dema Kola Meta Leka Gjoni Dervishi Shehu
BG|Ivan Georgi Petar Dimitar Stefan Nikola Boris Stoyan|Ivanov Georgiev Petrov Dimitrov Nikolov Todorov Stoyanov Kolev
GE|Giorgi Irakli Levan Nika Davit Luka Gela Zaza|Beridze Kapanadze Gelashvili Maisuradze Kvaratskhelia Lomidze Kiknadze Dvali
AM|Aram Armen Tigran Hayk Levon Vahan Karen Artur|Sargsyan Grigoryan Petrosyan Harutyunyan Hakobyan Mkrtchyan Avagyan Manukyan
KZ UZ|Али Тимур Руслан Данияр Арман Марат Азиз Рустам|Ахметов Алиев Каримов Рахимов Султанов Исмаилов Омаров Абдуллаев
IL|David Yossi Omer Daniel Aviv Eyal Noam Eli|Cohen Levi Mizrahi Peretz Katz Azoulay David Shalev
LV LT|Jonas Andris Tomas Edgars Darius Marius Arturs Lukas|Kalniņš Ozols Bērziņš Liepa Kazlauskas Petrauskas Jankauskas Žukauskas
LU|Luc Paul Marc Tom Ben Louis Max Nico|Weber Klein Muller Schmit Hoffmann Hansen Becker Wagner
MA EG DZ TN SA QA IQ AE JO|Ali Omar Ahmed Karim Youssef Mohamed Sami Hassan|Hassan Said Mansour Hamdi Khalil Nasser Amr Saleh
SN CI ML BF GN CM CD|Abdou Moussa Jean Ali Ibrahim Amadou Pierre Oumar|Traoré Diallo Diop Keita Touré Sarr Ndiaye Kouamé
NG GH ZM KE UG|Samuel Daniel James Michael Joseph David Thomas Emmanuel|Mensah Owusu Okoro Kamau Okafor Asante Osei Njoroge
JP|Ken Yuki Akira Haru Ryo Sota Hiro Ren|Sato Tanaka Suzuki Ito Kato Watanabe Mori Abe
KR|Minho Jisung Junho Jinho Seojun Taehyun Sunwoo Dongho|Kim Lee Park Choi Jung Kang Han Cho
IR|Reza Ali Amir Mehdi Hamid Hossein Hassan Omid|Karimi Ahmadi Mohammadi Hosseini Azizi Moradi Rahimi Kazemi
CN|Wei Jun Ming Tao Hao Lei Yang Chen|Li Wang Zhang Liu Huang Zhao Wu Xu
IN|Rahul Arjun Amit Raj Ravi Sanjay Dev Rohan|Patel Kumar Singh Sharma Gupta Das Roy Shah
TH|Somchai Anan Chai Niran Somsak Sakchai Suriya Vichai|Saetang Wongchai Boonmee Saelim Saengchan Intanon Thongchai Srisuk
VN|Minh Huy Long Nam Quang Hai Anh Hung|Nguyen Tran Le Pham Hoang Vu Bui Do
ID|Agus Budi Andi Ahmad Dedi Rizki Joko Adi|Wijaya Santoso Saputra Hidayat Gunawan Putra Setiawan Pratama`.split('\n')){
 const [countries,first,last]=line.split('|')
 for(const c of countries.split(' '))pools31[c]=[first.split(' '),last.split(' ')]
}
function ref31(c,index,role){
 const move=c.moves?.[index]??(index===c.index&&c.originTier?c:series31(c)===series31(registry31())?data.refMoves?.[index]:null)
 if(move){index=move.originIndex;c={...c,tier:move.originTier}}
 const [first,last]=pools31[c.country]||pools31.GB
 const n=(index*3+role)*37%64
 const alphabet=c.country==='RU'?'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ':'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 const offset=c.country.charCodeAt(1)+c.tier*5
 const extra=index*3+role<64?'':alphabet[Math.floor((index*3+role)/64)-1]||String(index)
 const name=first[(n+offset)%8]+' '+(extra?extra+'. ':'')+last[(Math.floor(n/8)+offset)%8]
 return {...Officials.member(c.country,c.tier,index,role),name}
}
function registry31(){
 return {country:data.office.country,tier:data.office.sponsor.division,season:data.schedule.number}
}
function series31(c){return ['refs31',data.user,c.country,c.tier,c.season].join(':')}
function assign31(){
 const {country,tier,season}=registry31()
 const key=series31({country,tier,season})+':next'
 const serial=Number(localStorage.getItem(key)||0)
 localStorage.setItem(key,String(serial+1))
 const crew=Officials.assignment(country,tier,season,serial)
 while(data.refBans[crew.index])crew.index=(crew.index+1)%Officials.size(tier)
 return {...crew,...data.refMoves[crew.index]}
}
function assignment31(game){
 if(game.crew)return game.crew
 const {country,tier,season}=registry31()
 return Officials.assignment(country,tier,season,game.index||0)
}
function results31(c,game){
 const key=series31(c)
 const local=JSON.parse(localStorage.getItem(key)||'{}')
 let update=false
 for(const g of [game,currentDemo(),...liveArchive20()]){
   if(!g||g.report38||!finished47(g)||local[g.started]||series31(assignment31(g))!==key)continue
   const result=Officials.review(assignment31(g),g.events)
   local[g.started]={...result,crew:assignment31(g),at:g.started,demo:true,teams:g.sides.map(s=>s.name)}
   update=true
 }
 if(update)localStorage.setItem(key,JSON.stringify(local))
 const official=data.club.premium&&series31(registry31())===key?data.refereeStats:[]
 return Officials.standings(c.tier,Object.values(local),0,official)
}
function officialPortrait44(c,role,slot){
   const r=ref31(c,c.index,role),rand=randomFor(r.seed)
   const look=[rand(7),rand(6),rand(7),rand(4),rand(3),0,rand(4),rand(4),rand(2),1,0]
   const face=portrait(r.seed%100000+50,0,false,look,'ref27'+slot+role)
   return {r,face:slot==='panel'?face.replace('-134 0 268 348','-111 0 222 223'):face}
}
function crew27(game,log){
 const c=assignment31(game),results=results31(c,game)
 const current=game.events.some(e=>e.decision)?Justice.inspect(log):Officials.review(c,log)
 const rows=results
 const main=rows.find(r=>r.index===c.index)
 const avg=k=>main.games?(main[k]/main.games).toFixed(2):'—'

 function portrait31(role){
   const {r,face}=officialPortrait44(c,role,'panel')
   const grade=current.grades[role].grade
   return `<div>${face}<strong>${r.name}</strong><span class="grade31" title="${tr('grade31')}">${grade==null?'—':grade.toFixed(2)} / 10</span></div>`
 }
 const ref=ref31(c,c.index,0)
 const body=`<div class="crew27"><div class="country31">${nationFlag(c.country)} ${nationName(c.country)} · ${c.tier===1?t(28):t(12)+' '+c.tier}</div>
 <small>${tr('main27')}</small>${portrait31(0)}<small>${tr('assist27')}</small><div class="assist27">${portrait31(1)}${portrait31(2)}</div></div>
 <div class="ref31">
 ${row(tr('grade31'),current.grades[0].grade?.toFixed(2)??'—')}
 ${row(tr('calls31'),current.grades[0].errors+' / '+current.grades[0].calls)}
 ${row(tr('yellow27')+' / '+tr('red27'),current.yellow+' / '+current.red)}
 ${data.club.premium?`${row(tr('games31'),main.games)}
 ${row(tr('rank31'),(main.rank?main.rating.toFixed(2)+' · #'+main.rank:'—')+' / '+rows.length)}
 `:''}
 ${row(terms('refSkills')[0],ref.position+' / 50')}</div>`
 return card(tr('refs34'),body+inspector32(c,current,game),6)
}
dictionary.off31=['Офсайды','Offsides','Hors-jeu','Fueras de juego','Abseits','Impedimentos']
function ranking31(){
 if(!data.club.premium)return
 const g=page===15?archivedReport()?.game:currentDemo()
 if(!g)return
 const c=assignment31(g),rows=results31(c,g)
 popup(tr('rank31'),`<div class="board31"><small>${nationFlag(c.country)} ${nationName(c.country)} · ${t(30)} ${season48(c.season)} · ${tr('main27')}</small><p>${tr('method32')}</p>
 <div><b>#</b><b>${tr('official')}</b><b>${t(36)}</b><i class="yellow27"></i><i class="red27"></i><b>★</b></div>
 ${rows.map(r=>`<div class="${r.index===c.index?'on31':''}"><b>${r.rank||'–'}</b><span>${ref31(c,r.index,0).name}</span><b>${r.games}</b><span>${r.games?(r.yellow/r.games).toFixed(2):'–'}</span><span>${r.games?(r.red/r.games).toFixed(2):'–'}</span><b>${r.rating?r.rating.toFixed(2):'–'}</b></div>`).join('')}</div>`)
}
