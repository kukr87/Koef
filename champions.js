const fixtures=require('./fixtures')
const engine=require('./public/engine')
const day=86400000
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS champions295(season INTEGER PRIMARY KEY,next INTEGER,state TEXT NOT NULL)')
}
// Six rounds of the circle method. For odd fields a seventh date pairs the
// six idle clubs across the two halves of the bye list without rematches.
function draw(n){
 if(n<3)return []
 if(n>=12&&n%2===0){
  // One opponent from each rating sixth, three home and three away.
  const half=n/2
  return Array.from({length:6},(_,r)=>Array.from({length:half},(_,i)=>{
   const pair=[2*i,2*((i+Math.floor(r*half/6))%half)+1]
   return r%2?pair.reverse():pair
  }))
 }
 const m=n%2?n:n-1,rounds=[]
 for(let r=0;r<Math.min(m,6);r++){
  const pairs=n%2?[]:[[m,r]]
  for(let j=1;j<=m>>1;j++)pairs.push([(r+j)%m,(r-j+m)%m])
  rounds.push(pairs)
 }
 if(n%2&&n>=7)rounds.push([[0,3],[1,4],[2,5]])
 if(n===7)rounds[6]=[[0,5],[1,4],[2,3]]
 if(n===6)rounds.push([[0,1],[2,3],[4,5]])
 if(n===5)rounds.push([[0,1],[2,3]],[[1,2],[3,4]],[[4,0]])
 if(n<=4)return rounds.concat(rounds.map(g=>g.map(([a,b])=>[b,a])))
 // Orient Euler tours, adding a temporary vertex for odd degrees.
 const edges=Array.from({length:n+1},()=>[])
 function add(p){for(const a of p)edges[a].push(p)}
 rounds.flat().forEach(add)
 for(let i=0;i<n;i++)if(edges[i].length%2)add([i,n])
 const seen=new Set()
 for(let i=0;i<=n;i++){
  let v=i
  while(edges[v].length){
   const p=edges[v].pop()
   if(seen.has(p))continue
   seen.add(p)
   if(p[0]!==v)p.reverse()
   v=p[1]
  }
 }
 return rounds
}
function cut(n){return n<2?0:Math.min(64,2**Math.max(1,Math.floor(Math.log2(n-1))))}
function table(c){
 const rows=c.clubs.map((_,id)=>({id,games:0,points:0,gf:0,ga:0,wins:0}))
 for(const g of c.games){
  if(g.stage||!g.score)continue
  for(const [i,id] of [g.home,g.away].entries()){
   const a=rows[id],x=g.score[i],y=g.score[1-i]
   a.games++;a.gf+=x;a.ga+=y;a.points+=x>y?3:x===y?1:0
   if(x>y)a.wins++
  }
 }
 return rows.sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||b.wins-a.wins||a.id-b.id)
}
function qualify(db,season,now){
 const rows=db.prepare(`SELECT t.manager owner,t.country,t.kind,p.title FROM nationalTitles t
 JOIN offices o ON o.owner=t.manager JOIN clubPeople p ON p.owner=t.manager
 LEFT JOIN clubControl b ON b.owner=t.manager WHERE t.season=? AND t.kind IN ('league','cup')
 AND o.guest=0 AND coalesce(b.bot,0)=0 ORDER BY t.manager,t.kind`).all(season-1)
 const clubs=new Map()
 for(const r of rows){
  if(!clubs.has(r.owner)){
   const players=[...require('./auction').readTeam(db,r.owner,now).values()]
   const rating=players.map(p=>p.total).sort((a,b)=>b-a).slice(0,11).reduce((a,b)=>a+b,0)
   clubs.set(r.owner,{owner:r.owner,country:r.country,title:r.title||r.owner,rating,titles:[]})
  }
  clubs.get(r.owner).titles.push(r.kind)
 }
 return [...clubs.values()].sort((a,b)=>b.rating-a.rating||a.owner.localeCompare(b.owner,'en'))
}
function append(c,pairs,round,stage=0){
 for(const [home,away] of pairs){
  const id=c.games.length+1
  c.games.push({id,fixture:'euro-'+c.number+'-'+id,round,stage,home,away,at:c.first+(round-1)*fixtures.week})
 }
}
function create(cal,clubs){
 const first=cal.start+((7-new Date(cal.start).getUTCDay())%7)*day+15*3600000
 const c={number:cal.number,clubs,first,cut:cut(clubs.length),games:[]}
 // Spread neighbouring seeds around the circle.
 const seeds=clubs.map((_,i)=>i)
 if(clubs.length%2)seeds.sort((a,b)=>a%3-b%3||a-b)
 draw(clubs.length).forEach((pairs,i)=>append(c,pairs.map(pair=>pair.map(j=>seeds[j])),i+1))
 if(clubs.length===2)append(c,[[0,1]],1,2)
 return c
}
function advance(c){
 const last=c.games.at(-1)
 if(!last||c.games.some(g=>!g.score))return
 if(last.stage===2){c.winner=last.winner;return}
 let ids
 if(!last.stage){
  const top=table(c).slice(0,c.cut).map(r=>r.id)
  let order=[1,2]
  while(order.length<c.cut)order=order.flatMap(i=>[i,order.length*2+1-i])
  ids=order.map(i=>top[i-1])
 }else ids=c.games.filter(g=>g.stage===last.stage).map(g=>g.winner)
 append(c,Array.from({length:ids.length/2},(_,i)=>ids.slice(2*i,2*i+2)),last.round+1,ids.length)
}
function simulate(db,c,g){
 const owners=[g.home,g.away].map(id=>c.clubs[id].owner)
 const sides=owners.map(owner=>fixtures.lineup(db,owner,g.at,g.fixture))
 if(sides.includes(null)){
  g.forfeit=true
  g.score=sides.map(s=>s?3:0)
  if(g.stage)g.winner=sides[0]?g.home:sides[1]?g.away:Math.min(g.home,g.away)
  return
 }
 sides.forEach((s,i)=>{s.awayKit=!!i;s.neutral=g.stage===2})
 const seed=c.number*100003+g.id
 engine.setWeather(sides,g.at,engine.weatherAt(seed,g.id))
 const events=engine.simulate(sides,seed,undefined,{cup:!!g.stage,noInjuries:true})
 const end=events.at(-1),view=engine.atMinute(sides,events,end.minute)
 g.score=end.score
 if(g.stage){
  if(end.shootout)g.penalties=end.shootout.score
  const [a,b]=g.penalties||g.score
  g.winner=a>b?g.home:g.away
 }
 owners.forEach((owner,i)=>{
  const stats=view.stats[i]
  const stars=Object.fromEntries([...view.sides[i].lineup.map((id,j)=>[id,stats.stars[j]]),...(stats.departed||[]).map(p=>[p.id,p.stars])])
  const game={at:g.at+fixtures.duration,minutes:engine.playedMinutes({sides,events},i),stars,lineup:sides[i].lineup,score:i?g.score.slice().reverse():g.score}
  const local={sides:[sides[i]],log:i?events.map(e=>({...e,side:1-e.side})):events}
  const trainer=JSON.parse(db.prepare('SELECT staff FROM clubPeople WHERE owner=?').get(owner)?.staff||'[]')[0]
  const ids=Object.fromEntries(db.prepare('SELECT local,id FROM playerRef WHERE owner=?').all(owner).map(p=>[p.local,p.id]))
  require('./nominations').record(db,owner,c.number+'-euro'+g.id,game,local,trainer,ids)
 })
}
// Avoid parsing the full tournament for every manager's periodic refresh.
const calendars=new WeakMap()
function upcoming(db,season,owner,now){
 let index=calendars.get(db)
 if(index?.season!==season){
  const row=db.prepare('SELECT state FROM champions295 WHERE season=?').get(season)
  if(!row)return []
  const {clubs,games}=JSON.parse(row.state)
  index={season,byOwner:new Map(clubs.map(c=>[c.owner,[]]))}
  for(const g of games)for(const i of [g.home,g.away]){
   index.byOwner.get(clubs[i].owner).push({at:g.at,fixture:g.fixture,champions:true})
  }
  calendars.set(db,index)
 }
 return (index.byOwner.get(owner)||[]).filter(g=>g.at>now).slice(0,3)
}
function save(db,c){
 calendars.delete(db)
 const next=c.games.find(g=>!g.score)?.at??null
 db.prepare('INSERT OR REPLACE INTO champions295 VALUES(?,?,?)').run(c.number,next,JSON.stringify(c))
}
function tick(db,now){
 for(const row of db.prepare('SELECT state FROM champions295 WHERE next<=?').all(now)){
  const c=JSON.parse(row.state)
  db.exec('SAVEPOINT champions')
  try{
   for(const g of c.games){
    if(g.at>now)break
    if(!g.score)simulate(db,c,g)
   }
   if(c.games.at(-1).at+fixtures.duration<=now)advance(c)
   save(db,c)
   if(!c.games.some(g=>!g.score)&&c.winner==null)db.prepare('UPDATE champions295 SET next=? WHERE season=?').run(c.games.at(-1).at+fixtures.duration,c.number)
   db.exec('RELEASE champions')
  }catch(e){db.exec('ROLLBACK TO champions; RELEASE champions');throw e}
 }
}
function ensure(db,cal,now){
 if(!db.prepare('SELECT 1 FROM champions295 WHERE season=?').get(cal.number)){
  save(db,create(cal,qualify(db,cal.number,now)))
 }
 tick(db,now)
}
function read(db,number,now){
 const c=JSON.parse(db.prepare('SELECT state FROM champions295 WHERE season=?').get(number).state)
 for(const g of c.games)if(g.at+fixtures.duration>now){
  delete g.score;delete g.penalties;delete g.winner;delete g.forfeit
 }
 return {...c,table:table(c)}
}
module.exports={clearSchedule:db=>calendars.delete(db),upcoming,setup,ensure,tick,read,draw,table,advance,create,qualify}
