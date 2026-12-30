const officials=require('./public/officials')
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS refereeGames(fixture TEXT PRIMARY KEY,country TEXT,tier INTEGER,season INTEGER,report TEXT);
 CREATE INDEX IF NOT EXISTS refereeLeague ON refereeGames(country,tier,season);
 CREATE TABLE IF NOT EXISTS refMoves(country TEXT,season INTEGER,tier INTEGER,slot INTEGER,originTier INTEGER,originIndex INTEGER,previous INTEGER,PRIMARY KEY(country,season,tier,slot));
 CREATE TABLE IF NOT EXISTS refSeasons(country TEXT,season INTEGER,PRIMARY KEY(country,season))`)
}
function identities(db,country,tier,season){
 return Object.fromEntries(db.prepare('SELECT slot,originTier,originIndex,previous FROM refMoves WHERE country=? AND tier=? AND season=?').all(country,tier,season).map(({slot,...row})=>[slot,row]))
}
function advance(db,country,season){
 if(db.prepare('SELECT 1 FROM refSeasons WHERE country=? AND season=?').get(country,season))return
 db.exec('SAVEPOINT promotion')
 try{
   const last=season-1
   const tables=new Map()
   for(const {tier} of db.prepare('SELECT DISTINCT tier FROM refereeGames WHERE country=? AND season=? ORDER BY tier').all(country,last)){
     tables.set(tier,officials.standings(tier,[],0,seasonStats(db,country,tier,last)).filter(r=>r.games>=3))
   }
   const put=db.prepare('INSERT OR REPLACE INTO refMoves VALUES(?,?,?,?,?,?,?)')
   db.prepare('INSERT INTO refMoves SELECT country,?,tier,slot,originTier,originIndex,tier FROM refMoves WHERE country=? AND season=?').run(season,country,last)
   for(const [tier,upper] of tables){
     const lower=tables.get(tier+1)
     if(upper.length<2||!lower||lower.length<2)continue
     const a=upper.at(-1),b=lower[0]
     if(a.rating===upper[0].rating||b.rating===lower.at(-1).rating)continue
     const demoted=identities(db,country,tier,last)[a.index]
     const promoted=identities(db,country,tier+1,last)[b.index]
     put.run(country,season,tier,a.index,promoted?.originTier??tier+1,promoted?.originIndex??b.index,tier+1)
     put.run(country,season,tier+1,b.index,demoted?.originTier??tier,demoted?.originIndex??a.index,tier)
   }
   db.prepare('INSERT INTO refSeasons VALUES(?,?)').run(country,season)
   db.exec('RELEASE promotion')
 }catch(e){db.exec('ROLLBACK TO promotion; RELEASE promotion');throw e}
}
function bans(db,country,tier,season){
 const recent=db.prepare('SELECT report FROM refereeGames WHERE country=? AND tier=? AND season=? ORDER BY rowid DESC LIMIT 2').all(country,tier,season)
 const out={}
 recent.forEach(({report},i)=>{
   const r=JSON.parse(report)
   if(r.ban)out[r.index]=r.ban-i
 })
 return out
}
function assign(db,user,key,season,serial){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='offices'").get())return
 const club=db.prepare('SELECT country,division tier,rowid id FROM offices WHERE owner=?').get(user)
 if(!club)return
 const prior=db.prepare('SELECT country,tier,season,report FROM refereeGames WHERE fixture=?').get(key)
 if(prior){
   const r=JSON.parse(prior.report)
   return r.crew||{country:prior.country,tier:prior.tier,season:prior.season,index:r.index}
 }
 const {country,tier}=club
 advance(db,country,season)
 const crew=officials.assignment(country,tier,season,serial+club.id-1)
 const excluded=bans(db,country,tier,season)
 const final=key.endsWith('-cup1')
 if(final){
   const ranks=officials.standings(tier,[],0,seasonStats(db,country,tier,season))
   crew.index=ranks.find(r=>r.games&&!excluded[r.index])?.index??crew.index
 }
 while(excluded[crew.index])crew.index=(crew.index+1)%officials.size(tier)
 return {...crew,...identities(db,country,tier,season)[crew.index],final}
}
function record(db,user,key,season,serial,log,crew=assign(db,user,key,season,serial),at=require('./gameClock').now()){
 if(!crew)return
 const result=officials.review(crew,log)
 const ban=result.cases?.some(c=>!c.role&&c.final!==c.truth&&c.loss>=1)?2:0
 const report={...result,crew,ban,at,fixture:key.split(':').at(-1),friendly:key.startsWith('friendly:')}
 db.prepare('INSERT OR IGNORE INTO refereeGames VALUES(?,?,?,?,?)').run(key,crew.country,crew.tier,season,JSON.stringify(report))
 return crew
}
function history(db,country,tier,season){
 advance(db,country,season)
 const reports=db.prepare('SELECT report FROM refereeGames WHERE country=? AND tier=? AND season=? ORDER BY rowid DESC').all(country,tier,season).map(r=>JSON.parse(r.report))
 return {reports,bans:bans(db,country,tier,season),moves:identities(db,country,tier,season)}
}
function seasonStats(db,country,tier,season){
 return db.prepare(`SELECT json_extract(report,'$.index') AS "index",count(*) games,
 sum(json_extract(report,'$.yellow')) yellow,sum(json_extract(report,'$.red')) red,
 sum(json_extract(report,'$.offside')) offside,sum(json_extract(report,'$.grades[0].grade')) total,
 sum(json_extract(report,'$.grades[0].calls')) calls,sum(json_extract(report,'$.grades[0].errors')) errors
 FROM refereeGames WHERE country=? AND tier=? AND season=? GROUP BY 1`).all(country,tier,season)
}
module.exports={setup,assign,record,seasonStats,advance,history,identities,bans}
