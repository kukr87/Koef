const {catalog,points}=require('./public/achievements')
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS careerGames(owner TEXT,fixture TEXT,metrics TEXT,PRIMARY KEY(owner,fixture));
 CREATE TABLE IF NOT EXISTS careerBest(owner TEXT PRIMARY KEY,metrics TEXT)`)
}
function matchMetrics(kind,g,log,players){
 const own=log.filter(e=>e.side===0),goals=own.filter(e=>e.type==='shot'&&e.goal)
 const [a,b]=g.score,win=a>b,home=g.attendance!=null
 const count=fn=>goals.filter(fn).length
 const ids=goals.map(e=>e.id),max=Math.max(0,...ids.map(id=>ids.filter(v=>v===id).length))
 const subs=own.filter(e=>['sub','injury'].includes(e.type)&&e.id)
 const values={
 games:1,wins:win,goals:goals.length,clean:!b,shut:win&&!b,big:a-b>=3,one:a-b===1,tight:a===1&&!b,triple:goals.length>=3,five:goals.length>=5,
 home:win&&home,away:win&&!home,saves:g.saves||0,busy:g.saves>=3,shots:own.filter(e=>e.type==='shot').length,
 early:count(e=>e.minute<=15),late:count(e=>e.minute>=85),half:goals.some(e=>e.minute<=45)&&goals.some(e=>e.minute>45),
 brace:max>=2,hat:max>=3,variety:new Set(ids).size>=3,assist:g.assists?.length||0,
 left:count(e=>e.lane===0),right:count(e=>e.lane===2),center:count(e=>e.lane===1),
 def:count(e=>e.line===1),mid:count(e=>e.line===2),atk:count(e=>e.line===3),
 free:count(e=>e.setPiece===0),corner:count(e=>e.setPiece===1),pen:count(e=>e.setPiece===2),
 counter:count(e=>e.counter),creative:count(e=>e.creative),sub:count(e=>subs.some(s=>s.id===e.id&&s.minute<=e.minute)),
 come:win&&log.some(e=>e.score?.[0]<e.score?.[1]),fair:win&&!own.some(e=>e.type==='card'),
 order:g.noOrders===false,coach:subs.length,young:count(e=>players[e.id]?.age<21),veteran:count(e=>players[e.id]?.age>=30)
 }
 const result={['play'+g.formation]:1,['win'+g.formation]:+win,stars:Math.max(0,...Object.values(g.stars||{})),crowd:g.attendance||0}
 for(const [key,v] of Object.entries(values))if(v)result[kind+'.'+key]=+v
 return result
}
function record(db,user,key,g,view){
 const kind=key.match(/^\d+-(league|cup)\d+$/)?.[1]
 if(!kind||!g.score||!view)return
 const row=matchMetrics(kind,g,view.log,view.sides[0].players)
 db.prepare('INSERT OR IGNORE INTO careerGames VALUES(?,?,?)').run(user,key,JSON.stringify(row))
}
function progress(db,user,office,now){
 const query=(sql,...args)=>db.prepare(sql).get(...args)
 const n=(table,where='owner=?',expr='count(*)')=>query('SELECT '+expr+' n FROM '+table+' WHERE '+where,user)?.n||0
 const v={}
 for(const {metrics} of db.prepare('SELECT metrics FROM careerGames WHERE owner=?').iterate(user)){
  for(const [k,val] of Object.entries(JSON.parse(metrics)))v[k]=['stars','crowd'].includes(k)?Math.max(v[k]||0,val):(v[k]||0)+val
 }
 const squad=[...require('./auction').readTeam(db,user,now).values()]
 for(const p of squad){
  ;[...p.skills,p.fitness,p.stamina,p.xp].forEach((x,i)=>v['best'+i]=Math.max(x||0,v['best'+i]||0))
 }
 const state=query("SELECT json_extract(state,'$.spirit') spirit FROM coaching WHERE owner=?",user)
 const sales='seller=? AND closed=1',purchases='leader=? AND closed=1'
 Object.assign(v,{
  rating:Math.max(0,...squad.map(p=>p.total)),youth:squad.filter(p=>p.age<21).length,special:squad.filter(p=>p.specialty!=null).length,
  spirit:Math.min(10,(state?.spirit??5)+require('./public/drills').spiritGain[require('./office').staffLevels(db,user,now)[0]]),
  scouts:n('scouting','owner=? AND scout>=0'),countries:n('scouting','owner=? AND scout>=0','count(distinct country)'),sign:n('scouting','owner=? AND chosen IS NOT NULL'),
  weeks:n('weekly'),boosts:n('upgrades'),fans:office.count,capacity:office.capacity,build:office.builds.filter(b=>b.finish<=now).length,
  tickets:n('ledger',"owner=? AND kind='tickets'",'sum(amount)'),contracts:n('staffDeals'),sponsor:n('grants'),orders:n('orders'),
  sold:n('auctions',sales),bought:n('auctions',purchases)+n('purchases')-n('refunds129'),sellers:n('auctions',purchases,'count(distinct seller)'),buyers:n('auctions',sales,'count(distinct leader)'),turnover:n('auctions',sales,'sum(price)'),bids:n('offers','bidder=?'),
  friends:n('friends'),threads:n('threads','author=?'),press:n('releases','author=?'),likes:n('votes v JOIN releases r ON r.id=v.release','r.author=? AND v.value>0 AND v.author<>r.author'),referrals:n('users','ref=?'),gifts:n('gifts','owner=? AND claimed=1'),
  friendly:query('SELECT count(*) n FROM friendlies WHERE (host=? OR guest=?) AND result IS NOT NULL AND at+7200000<=?',user,user,now).n,
  hosts:n('tournaments','host=? AND started IS NOT NULL'),entries:n('tournamentMembers m JOIN tournaments t ON m.cup=t.id','m.owner=? AND t.started IS NOT NULL'),privateTitles:n('tournaments','winner=?'),
  champion:n('nationalTitles',"manager=? AND kind='league'"),cupTitle:n('nationalTitles',"manager=? AND kind='cup'"),
  double:n('nationalTitles l JOIN nationalTitles c USING(season,country,manager)',"manager=? AND l.kind='league' AND c.kind='cup'")
 })
 for(const g of db.prepare('SELECT home,result FROM tournamentGames WHERE result IS NOT NULL AND (home=? OR away=?)').iterate(user,user)){
  const r=JSON.parse(g.result),i=Number(g.home!==user)
  v.private=(v.private||0)+1
  v.privateGoals=(v.privateGoals||0)+r.score[i]
  if(r.winner===user||r.score[i]>r.score[1-i])v.privateWins=(v.privateWins||0)+1
 }
 const prior=query('SELECT metrics FROM careerBest WHERE owner=?',user)?.metrics
 const best=JSON.parse(prior||'{}')
 for(const {key} of catalog)if(v[key]>(best[key]||0))best[key]=v[key]
 const metrics=JSON.stringify(best)
 if(metrics!==prior)db.prepare('INSERT OR REPLACE INTO careerBest VALUES(?,?)').run(user,metrics)
 return best
}
function awards(best,visible=true){
 let total=0,count=0
 const metrics={}
 for(const goal of catalog){
  const value=best[goal.key]||0
  goal.steps.forEach((threshold,i)=>{
   if(value>=threshold){count++;total+=points(goal,i);metrics[goal.key]=threshold}
  })
 }
 return {total,count,metrics:visible?best:metrics}
}
module.exports={setup,record,matchMetrics,progress,awards}
