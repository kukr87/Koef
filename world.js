const {teams,leagueData}=require('./public/competition')
const countries=require('./public/countries')
const ids=new Map()
function regionOf(country,id){
 if(id>=0)return null
 return require('./public/regions292')(countries[country].regions).find(r=>r[0]===id)?.[7]||null
}
function cityExists(country,id){
 if(!Object.hasOwn(countries,country)||!Number.isSafeInteger(id))return false
 if(!ids.has(country)){
  const rows=JSON.parse(require('fs').readFileSync(__dirname+'/public/cities-'+country+'.txt','utf8'))
  rows.push(...require('./public/regions292')(countries[country].regions))
  ids.set(country,new Set(rows.map(r=>r[0])))
 }
 return ids.get(country).has(id)
}
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS clubCity(owner TEXT PRIMARY KEY,country TEXT,city INTEGER);
 CREATE TABLE IF NOT EXISTS nationalTitles(country TEXT,kind TEXT,season INTEGER,team TEXT,manager TEXT,PRIMARY KEY(country,kind,season));
 CREATE INDEX IF NOT EXISTS cupFinals89 ON matchRef(season,manager) WHERE kind='cup' AND stage=1 AND result IS NOT NULL;`)
}
function leagueTitle(db,country,season,slot,members){
 const owner=members.find(r=>r.country===country&&r.slot===slot&&r.season===season)?.owner
 db.prepare("INSERT OR REPLACE INTO nationalTitles VALUES(?,'league',?,?,?)").run(country,season,teams[slot],owner||null)
}
function snapshot(db,cal,now){
 if(cal.rounds.at(-1).at+7200000<=now){
  const members=db.prepare('SELECT * FROM leagueSeats WHERE season=? AND slot<16').all(cal.number)
  for(const country of new Set(members.map(r=>r.country))){
   const table={...cal}
   require('./pyramid').attach(db,{country,slot:0,season:cal.number},table,now)
   leagueTitle(db,country,cal.number,leagueData(8,table,{}).table[0].id,members)
  }
 }
 cupTitles(db,cal.number,now)
}
function cupTitles(db,number,now){
 // Cup draws are personal. Prefer a manager's own win, then the first
 // occupied league slot with a recorded final. Never count guest draws.
 const finals=db.prepare(`SELECT s.country,s.slot,m.manager,m.home,m.away,m.result
 FROM matchRef m JOIN leagueSeats s ON m.manager=s.owner AND m.season=s.season
 WHERE m.kind='cup' AND m.stage=1 AND m.result IS NOT NULL AND m.season=? AND m.kickoff<=?
 ORDER BY s.slot`).all(number,now-7200000)
 const winners=new Map()
 for(const f of finals){
  const [a,b]=f.result.split(':').map(Number)
  if(!(a>b||b>a))continue
  const name=a>b?f.home:f.away
  const owner=name===teams[0]?f.manager:null
  if(!winners.has(f.country)||owner&&!winners.get(f.country).owner)
    winners.set(f.country,{name:owner?teams[f.slot%16]:name,owner})
 }
 for(const [country,w] of winners)db.prepare("INSERT OR REPLACE INTO nationalTitles VALUES(?,'cup',?,?,?)").run(country,number,w.name,w.owner)
}
function summary(db,user){
 const registered=db.prepare('SELECT count(*) n FROM users JOIN offices ON owner=name WHERE guest=0').get().n
 const cities=db.prepare(`SELECT o.country,c.city,count(*) n FROM clubCity c JOIN offices o USING(owner,country)
 LEFT JOIN clubControl USING(owner) WHERE o.guest=0 AND coalesce(bot,0)=0 GROUP BY o.country,c.city`).all()
 const titles=db.prepare('SELECT country,kind,team,manager,max(season) season FROM nationalTitles GROUP BY country,kind').all()
 return {registered,cities,titles,city:db.prepare('SELECT city FROM clubCity WHERE owner=?').get(user)?.city||null}
}
module.exports={cupTitles,regionOf,setup,summary,snapshot,leagueTitle,cityExists}

// Public rankings contain only identity and one score per list.
function rankPlayers(entries){
 const order=(a,b)=>b.value-a.value||a.id-b.id
 const top={stars:[],rating:[]}
 for(const {owner,country,team,ids,appearances} of entries){
  const latest=new Map()
  for(const [key,game] of Object.entries(appearances)){
   if(!/^\d+-(league|cup)\d+$/.test(key))continue
   for(const [id,value] of Object.entries(game.stars||{})){
    if(value>0&&(!latest.has(+id)||latest.get(+id).at<game.at))latest.set(+id,{at:game.at,value})
   }
  }
  for(const player of team.values()){
   const id=ids.get(player.id)
   if(!id)continue
   const entry={owner,country,id,name:player.name}
   top.rating.push({...entry,value:player.total})
   if(latest.has(player.id))top.stars.push({...entry,value:latest.get(player.id).value})
  }
  for(const k of Object.keys(top))top[k]=top[k].sort(order).slice(0,5)
 }
 return top
}
const rankingCache=new WeakMap()
function playerLeaders(db,now){
 const last=db.prepare('SELECT max(rowid) id FROM finalReports').get().id
 const cached=rankingCache.get(db)
 if(cached&&cached.last===last&&now-cached.at<15000)return cached.result
 const ids=db.prepare('SELECT local,id FROM playerRef WHERE owner=?')
 function *entries(){
  for(const {owner,country,records} of db.prepare("SELECT owner,country,json_extract(state,'$.appearances') records FROM leagueSeats LEFT JOIN coaching USING(owner)").iterate()){
   yield {owner,country,team:require('./auction').readTeam(db,owner,now),ids:new Map(ids.all(owner).map(p=>[p.local,p.id])),appearances:JSON.parse(records||'{}')}
  }
 }
 const result=rankPlayers(entries())
 rankingCache.set(db,{at:now,last,result})
 return result
}
Object.assign(module.exports,{rankPlayers,playerLeaders})

// Same spendable balance as the club finances page. Aggregate once per account.
function richestClubs(db,country=null){
 return db.prepare(`WITH movements(owner,amount) AS (
   SELECT owner,amount FROM ledger
   UNION ALL SELECT owner,amount FROM grants
   UNION ALL SELECT owner,-cost FROM scouting
   UNION ALL SELECT owner,-cost FROM builds
   UNION ALL SELECT owner,-price FROM purchases
   UNION ALL SELECT owner,amount FROM transferShares JOIN auctions ON lot=id WHERE closed=1
   UNION ALL SELECT seller,price FROM auctions WHERE closed=1
   UNION ALL SELECT leader,-price FROM auctions WHERE closed=1 OR closed IS NULL
 ), totals AS (SELECT owner,sum(amount) net FROM movements GROUP BY owner)
 SELECT o.owner,o.country,coalesce(nullif(c.title,''),o.owner) title,
        ${require('./budget').opening}+coalesce(t.net,0) balance
 FROM offices o JOIN users u ON u.name=o.owner
 LEFT JOIN clubPeople c ON c.owner=o.owner
 LEFT JOIN clubControl cc ON cc.owner=o.owner
 LEFT JOIN totals t ON t.owner=o.owner
 WHERE o.guest=0 AND coalesce(cc.bot,0)=0 AND (? IS NULL OR o.country=?)
 ORDER BY balance DESC,title COLLATE NOCASE,o.owner LIMIT 10`).all(country,country)
}
module.exports.richestClubs=richestClubs
