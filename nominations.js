const {season}=require('./fixtures')
function period(cal,now){
 const first=8+3*Math.floor((cal.number-8)/3)
 const last=first+2
 // Season boundaries are UTC midnight. Announce worldwide on the first Sunday at 17:00 Moscow time.
 const day=86400000
 const start=Math.floor(cal.breakStart/day)*day+(last-cal.number)*season
 const end=start+(7-new Date(start).getUTCDay())%7*day+14*3600000
 return {first,last,closed:cal.number===last&&now>=end,end}
}
// Keep only public match facts, including the keeper actually facing each shot.
function facts(view,game,coach,ids={}){
 const side=view.sides[0],players={}
 for(const [id,p] of Object.entries(side.players)){
  if(!game.minutes?.[id])continue
  players[id]={name:p.name,role:p.role===4?2:p.role,face:p.face,uid:ids[id],stars:game.stars?.[id]||0,minutes:game.minutes[id],goals:0,saves:0}
 }
 let keeper=game.lineup[0]
 for(const e of view.log){
  if(e.side===0){
   if(e.goal&&players[e.id])players[e.id].goals++
   if((e.type==='injury'||e.type==='sub')&&e.out===keeper)keeper=e.id
  }else if(e.side===1&&e.type==='shot'&&!e.goal&&!e.offside&&!e.variant&&players[keeper])players[keeper].saves++
 }
 return {players,coach,score:game.penalties||game.score}
}
function leaders(entries){
 const groups=Array.from({length:6},()=>new Map())
 for(const {owner,title,match} of entries){
  function add(k,p,n){
   if(!p?.name||n==null)return
   const key=p.uid?'id'+p.uid:JSON.stringify([owner,p.name,p.face])
   const v=groups[k].get(key)||{uid:p.uid,role:p.role,name:p.name,face:p.face,look:p.look,sum:0,games:0,wins:0}
   v.title=title;v.sum+=n;v.games++
   if(k===5&&n===3)v.wins++
   groups[k].set(key,v)
  }
  for(const p of Object.values(match.players)){
   if(p.role===0)add(0,p,p.saves)
   if(p.role>=1&&p.role<=3&&p.minutes>=65)add(p.role,p,p.stars)
   add(4,p,p.goals)
  }
  const [a,b]=match.score
  add(5,match.coach,a>b?3:a===b?1:0)
 }
 return groups.map((group,k)=>[...group.values()].filter(p=>p.sum>0||k===5)
  .map(p=>({...p,value:k===5?p.sum/p.games:p.sum}))
  .sort((a,b)=>b.value-a.value||b.wins-a.wins||b.games-a.games||a.name.localeCompare(b.name)).slice(0,5))
}
function record(db,owner,key,game,view,coach,ids){
 const m=key.match(/^(\d+)-(league|cup|euro)(\d+)$/)
 if(!m||!game.minutes||!game.score)return
 const match=facts(view,game,coach,ids)
 require('./playerCareer').save(db,owner,key,+m[1],game.at,match,view.log)
 const cup=m[2]==='cup'&&m[3]==='1'&&match.score[0]>match.score[1]
 db.prepare('INSERT OR IGNORE INTO awardGames VALUES(?,?,?,?,?,?)').run(owner,key,+m[1],game.at,+cup,JSON.stringify(match))
}
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS awardGames(owner TEXT,fixture TEXT,season INTEGER,at INTEGER,cup INTEGER,facts TEXT,PRIMARY KEY(owner,fixture));
 CREATE INDEX IF NOT EXISTS awardPeriod ON awardGames(season,at)`)
 require('./playerCareer').setup(db)
 db.exec('CREATE INDEX IF NOT EXISTS playerCompetition ON playerCareerGames(owner,season,fixture,at)')
 const report=db.prepare('SELECT summary FROM finalReports WHERE fixture=?')
 const exists=db.prepare('SELECT 1 FROM awardGames WHERE owner=? AND fixture=?')
 for(const row of db.prepare('SELECT owner,staff,state FROM coaching JOIN clubPeople USING(owner)').iterate()){
  for(const [key,g] of Object.entries(JSON.parse(row.state).appearances||{})){
   if(!g.minutes||exists.get(row.owner,key))continue
   const r=report.get(JSON.stringify([row.owner,key]))
   if(!r)continue
   const view=JSON.parse(r.summary).view
   if(!view?.sides?.[0]?.players||!view.log)continue
   const ids={}
   for(const p of db.prepare('SELECT local,id,name FROM playerRef WHERE owner=?').all(row.owner)){
    if(view.sides[0].players[p.local]?.name===p.name)ids[p.local]=p.id
   }
   record(db,row.owner,key,g,view,JSON.parse(row.staff||'[]')[0],ids)
  }
 }
}
function standings(db,cal,now){
 const cycle=period(cal,now),entries=[],previous=[]
 for(const row of db.prepare(`SELECT owner,title,season,facts FROM awardGames JOIN offices USING(owner)
 JOIN clubPeople USING(owner) WHERE guest=0 AND season BETWEEN ? AND ? AND at<=? ORDER BY at,owner`).iterate(Math.max(8,cycle.first-3),cycle.last,now)){
   const list=row.season<cycle.first?previous:entries
   list.push({owner:row.owner,title:row.title||'Northbridge FC',match:JSON.parse(row.facts)})
 }
 return {...cycle,groups:leaders(entries),previous:previous.length?leaders(previous):null}
}
function read(db,cal,now){
 const result=standings(db,cal,now)
 if(!result.closed){
  result.groups=result.groups.map(group=>group.map(({name,face,look,title})=>({name,face,look,title}))
   .sort((a,b)=>a.name.localeCompare(b.name,'en')||a.title.localeCompare(b.title,'en')||(a.face||0)-(b.face||0)))
 }
 return result
}
const awardCache=new WeakMap()
function awards(db,cal,now){
 const cycle=period(cal,now)
 const last=cycle.closed?cycle.last:cycle.first-1
 if(last<10)return {}
 const stamp=db.prepare('SELECT max(rowid) n FROM awardGames WHERE season<=? AND at<=?').get(last,now).n
 const cached=awardCache.get(db)
 if(cached?.last===last&&cached.stamp===stamp)return cached.result
 const result={}
 for(let number=10;number<=last;number+=3){
  const {groups}=standings(db,{number,breakStart:now},now)
  for(const [category,group] of groups.slice(0,5).entries()){
   const p=group[0]
   if(p?.uid)(result[p.uid]??=[]).push({category,last:number,value:p.value,keeper:p.role===0||category===0})
  }
 }
 awardCache.set(db,{last,stamp,result})
 return result
}
module.exports={awards,setup,record,period,facts,leaders,read}
