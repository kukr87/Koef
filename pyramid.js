const {leagueData,pairings48}=require('./public/competition')
const {promotion,firstPrize}=require('./public/sponsors315')
const tier=slot=>1+Math.floor(Math.log2(1+Math.floor(slot/16)))
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS groupHistory(country TEXT,division INTEGER,season INTEGER,standings TEXT,PRIMARY KEY(country,division,season))')
 db.exec('CREATE TABLE IF NOT EXISTS nationalTitles(country TEXT,kind TEXT,season INTEGER,team TEXT,manager TEXT,PRIMARY KEY(country,kind,season))')
 db.exec('CREATE TABLE IF NOT EXISTS leagueGames(country TEXT,division INTEGER,season INTEGER,round INTEGER,home INTEGER,score TEXT,snapshot TEXT,PRIMARY KEY(country,division,season,round,home))')
 if(!db.prepare('PRAGMA table_info(leagueGames)').all().some(c=>c.name==='finish'))db.exec('ALTER TABLE leagueGames ADD COLUMN finish INTEGER')
 db.exec('CREATE TABLE IF NOT EXISTS leagueArchive(owner TEXT,season INTEGER,standings TEXT NOT NULL,PRIMARY KEY(owner,season))')
 db.exec('CREATE TABLE IF NOT EXISTS leagueSeats(owner TEXT PRIMARY KEY,country TEXT,slot INTEGER,season INTEGER,UNIQUE(country,slot))')
}
function movement(slot,place,depth){
 const group=Math.floor(slot/16)
 if(group&&place<=2)return Math.floor((group-1)/2)*16+12+((group-1)%2)*2+place-1
 if(place>12&&tier(slot)<depth)return (2*group+1+Math.floor((place-13)/2))*16+(place-13)%2
 return group*16+place-1
}
function arrange(db,number){
 const insert=db.prepare('INSERT INTO leagueSeats VALUES(?,?,?,?)')
 const update=db.prepare('UPDATE offices SET division=?,place=? WHERE owner=?')
 db.exec('SAVEPOINT pyramid')
 try{
  db.exec('DELETE FROM leagueSeats WHERE NOT EXISTS(SELECT 1 FROM offices o LEFT JOIN clubControl USING(owner) WHERE o.owner=leagueSeats.owner AND o.country=leagueSeats.country AND guest=0 AND coalesce(bot,0)=0)')
  const all=db.prepare('SELECT * FROM leagueSeats').all()
  const occupied=new Set()
  const depth={}
  for(const r of all)depth[r.country]=Math.max(depth[r.country]||8,tier(r.slot))
  const old=all.filter(r=>r.season<number)
  if(old.length){
   if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='matchRef'").get())
    for(const year of new Set(old.map(r=>r.season)))require('./world').cupTitles(db,year,require('./gameClock').now())
   const {calendar,season}=require('./fixtures')
   const start=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff
   const tables=new Map()
   const paidAt=calendar(start,start+(number-8)*season).start
   const pay=db.prepare("SELECT 1 FROM sqlite_master WHERE name='ledger'").get()&&
     db.prepare('INSERT OR IGNORE INTO ledger(owner,kind,at,amount) VALUES(?,?,?,?)')
   // Rank the outgoing groups while their real managers are still in their old seats.
   if(pay&&db.prepare("SELECT 1 FROM sqlite_master WHERE name='playerCareerGames'").get()){
     const groups=new Set()
     for(const r of old){
       const group=r.slot>>4
       const key=JSON.stringify([r.country,group,r.season])
       if(groups.has(key))continue
       groups.add(key)
       const top=require('./playerCareer').leaders(db,r.season,paidAt-1,r.country,group)
       if(top.goals.length)pay.run(top.goals[0].owner,'topScorer',paidAt,firstPrize)
       if(top.saves.length)pay.run(top.saves[0].owner,'topKeeper',paidAt,firstPrize)
     }
   }
   db.prepare('DELETE FROM leagueSeats WHERE season<?').run(number)
   const archive=db.prepare('INSERT OR IGNORE INTO leagueArchive VALUES(?,?,?)')
   for(const r of old){
    const group=r.country+':'+r.season+':'+Math.floor(r.slot/16)
    if(!tables.has(group)){
     const cal=calendar(start,start+(r.season-8)*season)
     attach(db,{...r,slot:r.slot-r.slot%16},cal,Infinity)
     cal.rounds.forEach(g=>g.at=Math.min(g.at,require('./gameClock').now()-7200001))
     tables.set(group,leagueData(8,cal,{}).table)
     db.prepare('INSERT OR IGNORE INTO groupHistory VALUES(?,?,?,?)').run(r.country,r.slot>>4,r.season,JSON.stringify(tables.get(group)))
     if(r.slot<16)require('./world').leagueTitle(db,r.country,r.season,tables.get(group)[0].id,old)
    }
    // Persist the same final ranking used by promotion, before moving the club.
    const local=r.slot%16
    const rows=tables.get(group).map(({id,played,pts})=>({id:id===local?0:id===0?local:id,played,pts}))
    rows[0].tier=tier(r.slot)
    archive.run(r.owner,r.season,JSON.stringify(rows))
    const place=rows.findIndex(c=>!c.id)+1
    r.slot=movement(r.slot,place,depth[r.country])
    const destination=tier(r.slot)
    if(pay&&destination<rows[0].tier&&promotion[destination])pay.run(r.owner,'promotion',paidAt,promotion[destination])
    update.run(destination,place,r.owner)
    insert.run(r.owner,r.country,r.slot,number)
   }
  }
  for(const r of all)occupied.add(r.country+r.slot)
  for(const r of db.prepare('SELECT owner,country FROM offices LEFT JOIN clubControl USING(owner) WHERE guest=0 AND coalesce(bot,0)=0 AND owner NOT IN (SELECT owner FROM leagueSeats) ORDER BY joined,owner').all()){
   let slot=0
   while(occupied.has(r.country+slot))slot++
   occupied.add(r.country+slot)
   insert.run(r.owner,r.country,slot,number)
   update.run(tier(slot),slot%16+1,r.owner)
  }
  db.exec('RELEASE pyramid')
 }catch(err){db.exec('ROLLBACK TO pyramid; RELEASE pyramid');throw err}
 return db.prepare('SELECT owner,country,slot FROM leagueSeats ORDER BY country,slot').all()
}
function seat(db,user){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='leagueSeats'").get())return
 return db.prepare('SELECT * FROM leagueSeats WHERE owner=?').get(user)
}
function attach(db,me,cal,now){
 if(!me||cal.number!==me.season)return
 cal.group=me.slot>>4
 cal.seat=me.slot%16
 cal.shared={}
 for(const [i,g] of cal.rounds.entries()){
  const pair=pairings48(i,cal.seat)[0]
  g.opponent=pair.home||pair.away
 }
 const results=db.prepare('SELECT round,home,score FROM leagueGames WHERE country=? AND division=? AND season=?').all(me.country,me.slot>>4,me.season)
 for(const g of results)if(cal.rounds[g.round-1].at+7200000<=now)cal.shared[(g.round-1)+'-'+g.home]=JSON.parse(g.score)
}
// Freeze the two lineups together. Each coach sees their own side first.
function match(db,me,round,at,side,crew,weather,sideFans){
 const {home,away,canonical}=pairings48(round-1,me.slot%16)[0]
 const index=home||away
 const other=me.slot-me.slot%16+(index===me.slot%16?0:index)
 const key=[me.country,me.slot>>4,me.season,round,canonical]
 const prior=db.prepare('SELECT snapshot FROM leagueGames WHERE country=? AND division=? AND season=? AND round=? AND home=?').get(...key)
 if(prior?.snapshot){
  const game=JSON.parse(prior.snapshot)
  if(home){
   game.sides.reverse()
   for(const e of game.events){
    if(e.side!=null)e.side=1-e.side
    e.score.reverse()
   }
  }
  return game
 }
 const manager=db.prepare('SELECT owner FROM leagueSeats WHERE country=? AND slot=?').get(me.country,other)
 // A vacant seat is a bot. An occupied seat without a coach cannot field a team.
 const otherReady=!manager||require('./contracts').hasCoach(db,manager.owner,at-7200000)
 if(!side||!otherReady){
  const score=[side?3:0,otherReady?3:0]
  db.prepare('INSERT OR IGNORE INTO leagueGames(country,division,season,round,home,score,finish) VALUES(?,?,?,?,?,?,?)').run(...key,JSON.stringify(home?score.slice().reverse():score),at)
  return {forfeit:true,score}
 }
 const engine=require('./public/engine')
 const rival=manager&&require('./fixtures').lineup(db,manager.owner,at-7200000,'league-'+me.season+'-'+round)
 const sides=[side,rival||engine.rival(index)]
 sides[0].awayKit=!!home
 sides[1].awayKit=!home
 engine.setWeather(sides,at-7200000,weather)
 const events=engine.simulate(sides,at,crew)
 const venue=require('./matchDay').venueInfo(db,home?manager?.owner:me.owner,at-7200000,home?undefined:sideFans)
 const game={sides,events,crew,weather,venue}
 const score=events.at(-1).score.slice()
 if(home)score.reverse()
 const owners=[me.owner,manager?.owner||null]
 const snapshot=JSON.stringify({...game,clubs:home?owners.reverse():owners,sides:home?sides.slice().reverse():sides,events:home?events.map(e=>({...e,side:e.side==null?undefined:1-e.side,score:e.score.slice().reverse()})):events})
 db.prepare('INSERT OR IGNORE INTO leagueGames(country,division,season,round,home,score,snapshot,finish) VALUES(?,?,?,?,?,?,?,?)').run(...key,JSON.stringify(score),snapshot,at)
 return game
}
module.exports={setup,arrange,movement,tier,seat,attach,match}

// Other fixtures in the same group use the same kickoff sheet as the two coaches.
function streams(db,me,cal,now){
 if(!me)return
 const g=cal.rounds.find(r=>r.at<=now&&r.at+7200000>now)
 if(!g)return
 const pairs=pairings48(g.round-1,me.slot%16)
 const result={}
 for(const row of db.prepare('SELECT home,snapshot FROM leagueGames WHERE country=? AND division=? AND season=? AND round=? AND snapshot IS NOT NULL').all(me.country,me.slot>>4,me.season,g.round)){
  const i=pairs.findIndex(m=>m.canonical===row.home)
  if(i>0)result[g.fixture+'-'+i]=require('./reports').broadcast({...JSON.parse(row.snapshot),at:g.at+7200000})
 }
 return result
}
module.exports.streams=streams

// Published results only. Never expose a frozen score while the match is live.
function worldStats(db,cal,now){
 const online=db.prepare('SELECT owner FROM leagueSeats JOIN users ON name=owner WHERE seen>? ORDER BY owner').all(now-45000).map(r=>r.owner)
 const rows=new Map(),pairs=new Map()
 function add(country,slot,gf,ga){
  const key=country+':'+slot
  if(!rows.has(key))rows.set(key,{country,slot,won:0,drawn:0,lost:0,gf:0,ga:0})
  const r=rows.get(key)
  r.gf+=gf;r.ga+=ga
  r[gf===ga?'drawn':gf>ga?'won':'lost']++
 }
 for(const g of db.prepare('SELECT country,division,round,home,score,finish FROM leagueGames WHERE season=? AND score IS NOT NULL').iterate(cal.number)){
  if((g.finish??cal.rounds[g.round-1].at+7200000)>now)continue
  if(!pairs.has(g.round))pairs.set(g.round,pairings48(g.round-1))
  const away=pairs.get(g.round).find(m=>m.home===g.home).away
  const [a,b]=JSON.parse(g.score)
  add(g.country,g.division*16+g.home,a,b)
  add(g.country,g.division*16+away,b,a)
 }
 return {online,rows:[...rows.values()]}
}
module.exports.worldStats=worldStats

// A manager may be offline while another manager has already settled their match.
module.exports.previousLeague=function(db,user,at,state){
 const me=seat(db,user)
 if(!me)return
 const after=Math.max(0,...Object.values(state.appearances||{}).filter(g=>g.index===0).map(g=>g.at))
 const rows=db.prepare('SELECT round,home,finish FROM leagueGames WHERE country=? AND division=? AND season=? AND finish>? AND finish<=? AND snapshot IS NOT NULL ORDER BY finish ASC').all(me.country,me.slot>>4,me.season,after,at)
 for(const row of rows){
  const pair=pairings48(row.round-1,me.slot%16)[0]
  if(pair.canonical!==row.home)continue
  const {snapshot}=db.prepare('SELECT snapshot FROM leagueGames WHERE country=? AND division=? AND season=? AND round=? AND home=?').get(me.country,me.slot>>4,me.season,row.round,row.home)
  const {sides,events}=JSON.parse(snapshot),i=pair.home===0?0:1
  const {formation,lineup,zones,bench}=sides[i]
  if(row.finish>(state.lastXI?.at||0))state.lastXI={at:row.finish,formation,lineup,zones,bench}
  require('./suspensions').finish(state,'league',events,i)
  // Carry injuries from matches already settled while the manager was away.
  state.appearances??={}
  state.appearances[me.season+'-league'+row.round]={index:0,at:row.finish,formation,lineup,zones,
   changes:events.filter(e=>e.side===i&&(e.dismissed||e.type==='injury'||e.type==='sub')).map(e=>({out:e.dismissed?e.id:e.out,in:e.dismissed?null:e.id,minute:e.minute})),
   injuries:events.filter(e=>e.side===i&&e.type==='injury').map(e=>require('./public/engine').injuryWindow(e,events.at(-1).minute,row.finish))}

 }
}

// Public summaries only. Lineups and unreleased results stay on the server.
function groupSummary(db,cal,now,code,group,seats){
 const engine=require('./public/engine')
 const {cupEvents107,teamStars107,currentRound26}=require('./public/competition')
 const round=currentRound26(cal),games={},ratings={}
 const rows=db.prepare('SELECT round,home,score,snapshot,finish FROM leagueGames WHERE country=? AND division=? AND season=? AND round<=? AND score IS NOT NULL').iterate(code,group,cal.number,round)
 for(const row of rows){
  const at=cal.rounds[row.round-1].at
  if((row.finish??at+7200000)>now)continue
  const game=games[(row.round-1)+'-'+row.home]={score:JSON.parse(row.score)}
  if(!row.snapshot)continue
  const {sides,events}=JSON.parse(row.snapshot)
  game.leaders=cupEvents107(sides,events)
  if(row.round===round)game.stars=teamStars107(engine.atMinute(sides,events,events.at(-1).minute))
 }
 for(const seat of seats)if(seat.country===code&&(seat.slot>>4)===group){
  const team=require('./fixtures').lineup(db,seat.owner,now,'public-rating')
  if(team)ratings[seat.slot%16]=engine.rate(team).total
 }
 const archive=db.prepare('SELECT season,standings FROM groupHistory WHERE country=? AND division=? AND season<? ORDER BY season DESC').all(code,group,cal.number).map(r=>({season:r.season,table:JSON.parse(r.standings)}))
 return {code,group,games,ratings,archive}
}
module.exports.groupSummary=groupSummary

// Only expose participation, never a pending result or a manager's plan.
function cupFlags(db,seats,now){
 const {calendar,duration}=require('./fixtures')
 const zones=require('./zones.json')
 const kickoff=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff
 const phases=new Map()
 const result=db.prepare('SELECT json_extract(state,?) score FROM coaching WHERE owner=?')
 for(const seat of seats){
  const zone=zones[seat.region]||zones[seat.country]||'UTC'
  if(!phases.has(zone)){
   const cal=calendar(kickoff,now,zone)
   const last=cal.tuesdays.findLast(g=>g.cup&&g.at+duration<=now)
   phases.set(zone,{season:cal.number,round:last?.cup})
  }
  const {season,round}=phases.get(zone)
  if(!round){seat.inCup=true;continue}
  if(round===1){seat.inCup=false;continue}
  const score=result.get(`$.appearances."${season}-cup${round}".score`,seat.owner)?.score
  const [a,b]=JSON.parse(score||'[]')
  seat.inCup=a>b
 }
}
module.exports.cupFlags=cupFlags
