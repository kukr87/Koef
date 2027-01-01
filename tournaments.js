const {randomInt}=require('node:crypto')
const engine=require('./public/engine')
const fixtures=require('./fixtures')
const {localInstant,dayMS,tournamentWall95}=require('./public/drills')
const lock=3600000, duration=20*60*1000
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS tournaments(id INTEGER PRIMARY KEY,host TEXT,title TEXT,size INTEGER,format TEXT,wall INTEGER,zone TEXT,days INTEGER,started INTEGER,winner TEXT);
 CREATE TABLE IF NOT EXISTS tournamentMembers(cup INTEGER,owner TEXT,PRIMARY KEY(cup,owner));
 CREATE TABLE IF NOT EXISTS tournamentMail(cup INTEGER,owner TEXT,post INTEGER,state TEXT,PRIMARY KEY(cup,owner));
 CREATE TABLE IF NOT EXISTS tournamentGames(id INTEGER PRIMARY KEY,cup INTEGER,round INTEGER,pool INTEGER,home TEXT,away TEXT,at INTEGER,events TEXT,result TEXT);
 CREATE INDEX IF NOT EXISTS tournamentSchedule ON tournamentGames(cup,round);
 CREATE INDEX IF NOT EXISTS tournamentDue ON tournamentGames(at) WHERE result IS NULL;`)
 if(!db.prepare('PRAGMA table_info(tournamentGames)').all().some(f=>f.name==='deadline')){
  db.exec('ALTER TABLE tournamentGames ADD COLUMN deadline INTEGER')
 }
 db.prepare('UPDATE tournamentGames SET deadline=at-? WHERE deadline IS NULL OR (events IS NULL AND result IS NULL AND deadline!=at-?)').run(lock,lock)
}
function roundRobin(names,twice){
 const ring=names.slice()
 if(ring.length%2)ring.push(null)
 const rounds=[]
 for(let i=0;i<ring.length-1;i++){
  const games=[]
  for(let j=0;j<ring.length/2;j++){
   const pair=[ring[j],ring[ring.length-1-j]]
   if(pair.every(Boolean))games.push((j||i)%2?pair.reverse():pair)
  }
  rounds.push(games)
  ring.splice(1,0,ring.pop())
 }
 return twice?rounds.concat(rounds.map(r=>r.map(([a,b])=>[b,a]))):rounds
}
function table(names,games){
 const rows=names.map(name=>({name,p:0,w:0,d:0,l:0,f:0,a:0,pts:0}))
 for(const {home,away,result} of games)if(result){
  const [x,y]=JSON.parse(result).score
  for(const [name,f,a] of [[home,x,y],[away,y,x]]){
   const r=rows.find(t=>t.name===name)
   r.p++;r.f+=f;r.a+=a;r.pts+=f>a?3:f===a?1:0
   r[f>a?'w':f===a?'d':'l']++
  }
 }
 return rows.sort((a,b)=>b.pts-a.pts||(b.f-b.a)-(a.f-a.a)||b.f-a.f)
}
function members(db,id){
 return db.prepare('SELECT owner FROM tournamentMembers WHERE cup=? ORDER BY rowid').all(id).map(r=>r.owner)
}
function pools(c,names){
 return c.format==='groups'?Array.from({length:c.size/4},(_,i)=>names.slice(i*4,i*4+4)):[names]
}
function insertRound(db,c,round,pool,pairs){
 const at=localInstant(tournamentWall95(c.wall,c.days,round),c.zone)
 const deadline=at-lock
 const add=db.prepare('INSERT INTO tournamentGames(cup,round,pool,home,away,at,deadline) VALUES(?,?,?,?,?,?,?)')
 for(const [home,away] of pairs)add.run(c.id,round,pool,home,away,at,deadline)
}
function start(db,c,names,now){
 while(localInstant(c.wall,c.zone)<=now+lock)c.wall+=dayMS
 db.prepare('UPDATE tournaments SET started=?,wall=? WHERE id=?').run(now,c.wall,c.id)
 db.prepare("UPDATE tournamentMail SET state='full' WHERE cup=? AND state='pending'").run(c.id)
 pools(c,names).forEach((group,i)=>roundRobin(group,c.format==='double').forEach((pairs,j)=>insertRound(db,c,j+1,i,pairs)))
}
function advance(db,c){
 const games=db.prepare('SELECT id,round,pool,home,away,result FROM tournamentGames WHERE cup=? ORDER BY id').all(c.id)
 if(games.some(g=>!g.result))return
 const last=games.at(-1),names=members(db,c.id)
 const finish=name=>db.prepare('UPDATE tournaments SET winner=? WHERE id=?').run(name,c.id)
 if(c.format!=='groups')return finish(table(names,games)[0].name)
 const pairs=[]
 if(last.pool>=0){
  const ranks=pools(c,names).map((group,i)=>table(group,games.filter(g=>g.pool===i)))
  for(let i=0;i<ranks.length;i+=2)pairs.push([ranks[i][0].name,ranks[i+1][1].name],[ranks[i][1].name,ranks[i+1][0].name])
  if(pairs.length===4)[pairs[1],pairs[2]]=[pairs[2],pairs[1]]
 }else{
  const winners=games.filter(g=>g.round===last.round).map(g=>JSON.parse(g.result).winner)
  if(winners.length===1)return finish(winners[0])
  for(let i=0;i<winners.length;i+=2)pairs.push(winners.slice(i,i+2))
 }
 insertRound(db,c,last.round+1,-1,pairs)
}
function banned(db,g,user){
 const previous=db.prepare('SELECT home,result FROM tournamentGames WHERE cup=? AND round<? AND (home=? OR away=?) ORDER BY round DESC LIMIT 1').get(g.cup,g.round,user,user)
 return JSON.parse(previous?.result||'null')?.reds[previous.home===user?0:1]||[]
}
function canOrder(db,user,key,now,ids){
 if(!/^private-[1-9]\d*$/.test(key))return false
 const g=db.prepare('SELECT cup,round FROM tournamentGames WHERE id=? AND deadline>? AND events IS NULL AND (home=? OR away=?)').get(Number(key.slice(8)),now,user,user)
 return !!g&&!banned(db,g,user).some(id=>ids.includes(id))
}
function freeze(db,g){
 const sides=[g.home,g.away].map(user=>fixtures.lineup(db,user,g.deadline,'private-'+g.id,banned(db,g,user)))
 if(sides.includes(null)){
  const score=sides.map(t=>t?3:0)
  return {score,log:[],end:90,forfeit:true}
 }
 sides[0].awayKit=false;sides[1].awayKit=true
 const seed=randomInt(0x100000000)
 engine.setWeather(sides,g.at,engine.weatherAt(seed,g.id))
 const events=engine.simulate(sides,seed,undefined,{noInjuries:true,cup:g.pool<0})
 const log=events.filter(e=>['shot','card','coachCard'].includes(e.type)).map(e=>({
  minute:e.minute,type:e.type,side:e.side,id:e.id,name:sides[e.side].players[e.id]?.name,
  goal:e.goal,yellow:e.yellow,red:!!e.dismissed||!!e.second,score:e.score
 }))
 return {shootout:events.at(-1).shootout,log,score:events.at(-1).score,end:events.at(-1).minute}
}
function complete(g,sim){
 const {score,log,forfeit}=sim
 const reds=[0,1].map(side=>log.filter(e=>e.type==='card'&&e.side===side&&e.red).map(e=>e.id))
 const result={score,reds,forfeit}
 if(g.pool<0){
  let [x,y]=score
  if(x===y&&sim.shootout){result.penalties=sim.shootout.score;[x,y]=result.penalties}
  else if(x===y){
   x=y=0
   for(let i=0;i<5||x===y;i++){x+=Number(randomInt(100)<75);y+=Number(randomInt(100)<75)}
   result.penalties=[x,y]
  }
  result.winner=x>y?g.home:g.away
 }
 return result
}
function tick(db,now){
 // Catch up in chronological order after sleep, including newly opened playoffs.
 while(true){
  const g=db.prepare('SELECT * FROM tournamentGames WHERE result IS NULL AND at<=? AND ((events IS NULL AND deadline<=?) OR (at<=? AND json_extract(events, \'$.coachChecked\') IS NULL) OR at<=?) ORDER BY at,id LIMIT 1').get(now+lock,now,now,now-duration)
  if(!g)return
  db.exec('SAVEPOINT tournamentTick')
  try{
   let sim=g.events?JSON.parse(g.events):freeze(db,g)
   // Lineups lock one hour early. Staff can still leave before kickoff.
   if(now>=g.at&&!sim.coachChecked){
    const ready=[g.home,g.away].map(owner=>require('./contracts').hasCoach(db,owner,g.at))
    if(!ready.every(Boolean))sim={score:ready.map(ok=>ok?3:0),log:[],end:90,forfeit:true}
    sim.coachChecked=true
   }
   if(!sim.final)sim.final=complete(g,sim)
   db.prepare('UPDATE tournamentGames SET events=? WHERE id=?').run(JSON.stringify(sim),g.id)
   if(now>=g.at+duration){
    db.prepare('UPDATE tournamentGames SET result=? WHERE id=?').run(JSON.stringify(sim.final),g.id)
    advance(db,db.prepare('SELECT * FROM tournaments WHERE id=?').get(g.cup))
   }
   db.exec('RELEASE tournamentTick')
  }catch(e){db.exec('ROLLBACK TO tournamentTick; RELEASE tournamentTick');throw e}
 }
}
function viewGame(g,now){
 const {id,round,pool,home,away,at}=g
 const view={id,round,pool,home,away,at,fixture:'private-'+id,deadline:g.deadline,locked:now>=g.deadline}
 if(now<at||!g.events)return view
 const sim=JSON.parse(g.events)
 if(g.result&&now>=at+duration){
  const {score,penalties,forfeit}=JSON.parse(g.result)
  return {...view,done:true,score,penalties,forfeit,shootout:sim.shootout,log:sim.log}
 }
 let minute=0
 while(minute<sim.end&&engine.scheduledFraction(minute+1,sim.end)*duration<=now-at)minute++
 const log=sim.log.filter(e=>e.minute<=minute)
 return {...view,minute,log,score:log.at(-1)?.score||[0,0]}
}
function act(db,user,premium,r,now){
 const invalid={error:10}
 if(r.action==='newTournament'){
  if(!premium||typeof r.title!=='string'||!r.title.trim()||r.title.length>40||
    !['single','double','groups'].includes(r.format)||!(r.format==='groups'?[8,16]:[3,4,6,8]).includes(r.size)||
    ![0,1,2,3,7].includes(r.days)||typeof r.time!=='string'||typeof r.date!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||r.time<'14:00'||r.time>'23:00'||
    !/^\d{4}-\d{2}-\d{2}$/.test(r.date))return invalid
  const wall=Date.parse(r.date+'T'+r.time+':00Z')
  if(!Number.isFinite(wall)||new Date(wall).toISOString().slice(0,10)!==r.date||wall<now-2*dayMS)return invalid
  const id=db.prepare('INSERT INTO tournaments(host,title,size,format,wall,zone,days) VALUES(?,?,?,?,?,?,?)').run(user,r.title.trim(),r.size,r.format,wall,fixtures.zoneOf(db,user),r.days).lastInsertRowid
  db.prepare('INSERT INTO tournamentMembers VALUES(?,?)').run(id,user)
  return
 }
 if(!Number.isSafeInteger(r.id))return invalid
 const c=db.prepare('SELECT * FROM tournaments WHERE id=? AND started IS NULL').get(r.id)
 if(!c)return invalid
 const names=members(db,c.id)
 if(r.action==='inviteTournament'){
  if(c.host!==user||!Number.isSafeInteger(r.club))return invalid
  const target=db.prepare('SELECT owner FROM clubRef WHERE id=?').get(r.club)?.owner
  if(!target||names.includes(target)||db.prepare("SELECT 1 FROM tournamentMail WHERE cup=? AND owner=? AND state='pending'").get(c.id,target))return invalid
  const post=db.prepare('INSERT INTO posts VALUES(?,?,?,?,?)').run(null,user,target,'🏆 '+c.title,now).lastInsertRowid
  db.prepare("INSERT OR REPLACE INTO tournamentMail VALUES(?,?,?,'pending')").run(c.id,target,post)
 }else{
  if(typeof r.accept!=='boolean'||!db.prepare("UPDATE tournamentMail SET state=? WHERE cup=? AND owner=? AND state='pending'").run(r.accept?'joined':'declined',c.id,user).changes)return invalid
  if(r.accept){
   db.prepare('INSERT INTO tournamentMembers VALUES(?,?)').run(c.id,user)
   names.push(user)
   if(names.length===c.size)start(db,c,names,now)
  }
 }
}
function manage(db,user,premium,bot,r,now){
 if(['newTournament','inviteTournament','answerTournament'].includes(r.action)){
  if(bot)return {error:1}
  db.exec('SAVEPOINT tournamentAction')
  try{
   const err=act(db,user,premium,r,now)
   if(err)db.exec('ROLLBACK TO tournamentAction')
   db.exec('RELEASE tournamentAction')
   if(err)return err
  }catch(e){db.exec('ROLLBACK TO tournamentAction; RELEASE tournamentAction');throw e}
 }
 const mail=db.prepare('SELECT t.id,t.host,t.title,t.size,t.format,t.wall,t.zone,t.days,m.post,m.state FROM tournamentMail m JOIN tournaments t ON t.id=m.cup WHERE m.owner=? ORDER BY m.post DESC').all(user)
 if(r.tourPage===false){
  const active=db.prepare(`SELECT g.* FROM tournamentMembers m JOIN tournamentGames g ON g.cup=m.cup
    WHERE m.owner=? AND g.at<=? AND g.at>? AND g.events IS NOT NULL ORDER BY g.id`).all(user,now,now-duration)
  return {mail,live:active.map(g=>{
   const {id,home,away,minute,score,at}=viewGame(g,now)
   return {id,home,away,minute,score,at}
  })}
 }
 const list=db.prepare('SELECT t.* FROM tournaments t JOIN tournamentMembers m ON m.cup=t.id WHERE m.owner=? ORDER BY t.id DESC').all(user)
 for(const c of list){
  c.names=members(db,c.id)
  if(!c.started){
   if(c.host===user)c.invites=db.prepare('SELECT owner,state FROM tournamentMail WHERE cup=?').all(c.id)
   continue
  }
  const games=db.prepare('SELECT * FROM tournamentGames WHERE cup=? ORDER BY round,id').all(c.id)
  c.tables=pools(c,c.names).map((group,i)=>table(group,games.filter(g=>g.pool===i)))
  c.games=games.map(g=>{
   const view=viewGame(g,now)
   if(!view.locked&&[g.home,g.away].includes(user))view.banned=banned(db,g,user)
   return view
  })
 }
 return {list,mail}
}
module.exports={setup,tick,manage,canOrder,roundRobin,viewGame,advance,complete,lock}
