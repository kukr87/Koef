// Each manager currently has an independent simulated league and cup.
// Shared games use the same key for both participants.
const {teams,leagueData,currentRound26,nationalSeeds,cupRounds29,seasons}=require('./public/competition')
const knockout=require('./public/draw')
const {randomFor}=require('./public/progression')
const caches=new WeakMap()
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS matchRef(
 id INTEGER PRIMARY KEY, fixture TEXT UNIQUE NOT NULL, kind TEXT, season INTEGER,
 stage INTEGER, kickoff INTEGER, home TEXT, away TEXT, result TEXT, manager TEXT);
 CREATE INDEX IF NOT EXISTS matchManager ON matchRef(manager,season)`)
 caches.set(db,new Map())
}
function writer(db){
 const save=db.prepare(`INSERT INTO matchRef(fixture,kind,season,stage,kickoff,home,away,result,manager)
 VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(fixture) DO UPDATE SET
 kickoff=excluded.kickoff,home=excluded.home,away=excluded.away,result=excluded.result RETURNING id`)
 return (key,kind,season,stage,at,home,away,score,owner=null)=>
  save.get(key,kind,season,stage,at,home,away,score?.join(' : ')||null,owner).id
}
function catalog(db,user,schedule,scores,participants,now){
 const {number,rounds,tuesdays,games}=schedule
 const cache=caches.get(db)
 const signature=JSON.stringify([number,schedule.restart,schedule.start,schedule.zone,schedule.seat,schedule.shared,currentRound26(schedule),
  tuesdays.filter(g=>g.cup&&g.at+7200000<=now).length,scores,participants,
  games.filter(g=>g.status).map(g=>[g.id,g.score])])
 const prev=cache.get(user)
 if(prev?.signature===signature)return prev.ids
 const ids={}
 const save=writer(db)
 const local=(key,kind,stage,at,a,b,score)=>{
  ids[key]=save(JSON.stringify([user,key]),kind,number,stage,at,a,b,score,user)
 }
 const league=leagueData(8,schedule,scores)
 const draw=cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false,schedule,scores)
 db.exec('SAVEPOINT register_matches')
 try{
  rounds.forEach((d,r)=>league.rounds[r].forEach(({home,away,a,b},i)=>{
   local(d.fixture+'-'+i,'league',r+1,d.at,teams[home],teams[away],a==null?null:[a,b])
  }))
  const path=draw[0].findIndex(g=>g.a?.mine||g.b?.mine)
  draw.forEach((round,r)=>round.forEach((g,i)=>{
   const d=tuesdays[6+r],key=d.fixture+'-'+i
   local(key,'cup',d.cup,d.at,g.a?.name||null,g.b?.name||null,g.score)
   if(i===Math.floor(path/2**r))ids[d.fixture]=ids[key]
  }))
  for(const g of games)if(g.status)ids['friendly-'+g.at]=save('friendly:'+g.id,'friendly',number,null,g.at,g.host,g.guest,g.score)
  if(participants.length>=2)for(const round of knockout(participants.map(name=>({name}))))for(const g of round){
   if(!g.a||!g.b)continue
   ids['premium-'+g.key]=save(JSON.stringify(['premium',number,g.key,g.a.name,g.b.name]),'premium',number,round.length,null,g.a.name||null,g.b.name||null)
  }
  // Preserve links in a player's log after the calendar rolls over.
  for(const g of db.prepare('SELECT fixture,id FROM matchRef WHERE manager=? AND season=?').all(user,number-1)){
   const key=JSON.parse(g.fixture)[1]
   if(typeof key==='string'&&key.startsWith('league-')&&key.endsWith('-0'))ids[key]=g.id
  }
  for(const [year,,,,stage] of seasons){
   const club=year>=6?6:8,rngPast=randomFor(103*year+club)
   for(let i=0;i<22;i++){
    const key='career-'+year+'-'+i
    ids[key]=save(key,i%6===2?'cup':'league',year,null,null,teams[club],teams[(club+1+i%11)%12],[rngPast(5),rngPast(4)])
   }
   const rng=randomFor(300+year),opponents=teams.slice(1)
   for(let i=0;i<8-Math.max(1,stage);i++){
    const away=opponents.splice(rng(opponents.length),1)[0],low=rng(3),high=low+1+rng(3)
    const key='history-'+year+'-'+i
    ids[key]=save(key,'cup',year,2**(i+Math.max(stage,1)-1),null,teams[0],away,stage>0&&!i?[low,high]:[high,low])
   }
  }
  db.exec('RELEASE register_matches')
 }catch(e){db.exec('ROLLBACK TO register_matches; RELEASE register_matches');throw e}
 if(cache.size>=200)cache.delete(cache.keys().next().value)
 cache.set(user,{signature,ids})
 return ids
}
function demo(db,user,started,now){
 if(!Number.isSafeInteger(started)||started>now+60000||started<now-86400000)return
 return writer(db)(JSON.stringify([user,'demo',started]),'demo',null,null,started,teams[0],teams[1],null,user)
}
function resolve(db,id){
 const g=db.prepare('SELECT id,kind,season,stage,kickoff,home,away,result,manager FROM matchRef WHERE id=?').get(id)
 if(!g)return
 g.name=g.home&&g.away?g.home+' — '+g.away:'№ '+id
 return g
}
module.exports={setup,catalog,demo,resolve}
