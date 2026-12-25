const {teams,leagueData}=require('./public/competition')
const countries=require('./public/countries')
const ids=new Map()
function cityExists(country,id){
 if(!Object.hasOwn(countries,country)||!Number.isSafeInteger(id))return false
 if(!ids.has(country)){
  const rows=JSON.parse(require('fs').readFileSync(__dirname+'/public/cities-'+country+'.txt','utf8'))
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
 // Cup draws are personal. Prefer a manager's own win, then the first
 // occupied league slot with a recorded final. Never count guest draws.
 const finals=db.prepare(`SELECT s.country,s.slot,m.manager,m.home,m.away,m.result
 FROM matchRef m JOIN leagueSeats s ON m.manager=s.owner AND m.season=s.season
 WHERE m.kind='cup' AND m.stage=1 AND m.result IS NOT NULL AND m.season=? AND m.kickoff<=?
 ORDER BY s.slot`).all(cal.number,now-7200000)
 const winners=new Map()
 for(const f of finals){
  const [a,b]=f.result.split(':').map(Number)
  if(!(a>b||b>a))continue
  const name=a>b?f.home:f.away
  const owner=name===teams[0]?f.manager:null
  if(!winners.has(f.country)||owner&&!winners.get(f.country).owner)
    winners.set(f.country,{name:owner?teams[f.slot%16]:name,owner})
 }
 for(const [country,w] of winners)db.prepare("INSERT OR REPLACE INTO nationalTitles VALUES(?,'cup',?,?,?)").run(country,cal.number,w.name,w.owner)
}
function summary(db,user){
 const registered=db.prepare('SELECT count(*) n FROM users JOIN offices ON owner=name WHERE guest=0').get().n
 const cities=db.prepare(`SELECT o.country,c.city,count(*) n FROM clubCity c JOIN offices o USING(owner,country)
 LEFT JOIN clubControl USING(owner) WHERE o.guest=0 AND coalesce(bot,0)=0 GROUP BY o.country,c.city`).all()
 const titles=db.prepare('SELECT country,kind,team,manager,max(season) season FROM nationalTitles GROUP BY country,kind').all()
 return {registered,cities,titles,city:db.prepare('SELECT city FROM clubCity WHERE owner=?').get(user)?.city||null}
}
module.exports={setup,summary,snapshot,leagueTitle,cityExists}
