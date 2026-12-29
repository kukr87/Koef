const sleeveCode=require('./public/sleeveCode')
const {duration}=require('./fixtures')
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS seasonStyle(owner TEXT,season INTEGER,player INTEGER,choice INTEGER,PRIMARY KEY(owner,season));
 CREATE INDEX IF NOT EXISTS byPlayerStyle ON seasonStyle(player);

 CREATE INDEX IF NOT EXISTS opponents255 ON matchRef(manager,home,away,kickoff)`)
}
function style(db,user,premium,season,r){
 const sleeve=sleeveCode.decode(r.choice)
 if(!premium||!Number.isSafeInteger(r.player)||!Number.isInteger(r.choice)||r.choice<1||(!sleeve&&r.choice>17))return false
 const p=db.prepare('SELECT local FROM playerRef WHERE id=? AND owner=?').get(r.player,user)
 if(!p||!require('./auction').readTeam(db,user,Date.now()).has(p.local))return false
 const current=styles(db,user)[p.local]
 if(sleeve?current?.[sleeve.side]===r.choice:current&&(r.choice===17?current.band:current[r.choice<=8?'left':'right']===(r.choice-1)%8+1))return false
 return !!db.prepare('INSERT OR IGNORE INTO seasonStyle VALUES(?,?,?,?)').run(user,season,r.player,r.choice).changes
}
function styles(db,user){
 const map={}
 for(const r of db.prepare('SELECT local,choice FROM playerRef JOIN seasonStyle ON playerRef.id=seasonStyle.player WHERE playerRef.owner=? ORDER BY season,seasonStyle.rowid').iterate(user)){
  const s=map[r.local]??={}
  const sleeve=sleeveCode.decode(r.choice)
  if(sleeve)s[sleeve.side]=r.choice
  else if(r.choice===17)s.band=true
  else s[r.choice<=8?'left':'right']=(r.choice-1)%8+1
 }
 return map
}
function honours(db,user,cal,scores,tier){
 const counts={}
 for(const r of db.prepare('SELECT standings FROM leagueArchive WHERE owner=?').iterate(user)){
  const first=JSON.parse(r.standings)[0]
  if(first?.id===0&&first.tier)counts[first.tier]=(counts[first.tier]||0)+1
 }
 if(cal&&cal.rounds.at(-1).at+7200000<=Date.now()&&require('./public/competition').leagueData(8,cal,scores).table[0].id===0)
  counts[tier]=(counts[tier]||0)+1
 const cups=db.prepare(`SELECT count(*) n FROM (
 SELECT season FROM awardGames WHERE owner=? AND cup=1
 UNION SELECT season FROM matchRef WHERE manager=? AND kind='cup' AND stage=1 AND kickoff<=? AND
 ((home='Northbridge' AND CAST(result AS INT)>CAST(substr(result,instr(result,':')+1) AS INT)) OR
 (away='Northbridge' AND CAST(result AS INT)<CAST(substr(result,instr(result,':')+1) AS INT))))`).get(user,user,Date.now()-duration).n
 if(cups)counts[0]=cups
 return {counts}
}
function history(db,ref,now){
 if(!ref?.home||!ref.away||ref.kickoff<=now)return []
 const [a,b]=require('./matchDay').resolveOwners(db,ref)
 const games=[]
 const add=(g,reverse)=>games.push({at:g.kickoff,kind:g.kind,score:(reverse?g.result.split(':').reverse():g.result.split(':')).map(Number)})
 const before=now-duration
 if(ref.manager){
  for(const g of db.prepare(`SELECT kind,kickoff,home,result FROM matchRef WHERE manager=? AND kind IN ('league','cup') AND kickoff<=? AND result IS NOT NULL AND ((home=? AND away=?) OR (home=? AND away=?)) ORDER BY kickoff DESC LIMIT 20`).all(ref.manager,before,ref.home,ref.away,ref.away,ref.home)){
   if(g.kind==='league'&&a&&b)continue
   add(g,g.home!==ref.home)
  }
 }
 if(a&&b){
  for(const g of db.prepare(`SELECT finish,score,json_extract(snapshot,'$.clubs[0]') host FROM leagueGames WHERE finish<=? AND score IS NOT NULL AND ((json_extract(snapshot,'$.clubs[0]')=? AND json_extract(snapshot,'$.clubs[1]')=?) OR (json_extract(snapshot,'$.clubs[0]')=? AND json_extract(snapshot,'$.clubs[1]')=?)) ORDER BY finish DESC LIMIT 20`).all(now,a,b,b,a)){
   const score=JSON.parse(g.score)
   games.push({kind:'league',at:g.finish-duration,score:g.host===a?score:score.reverse()})
  }
  for(const g of db.prepare('SELECT at,host,result FROM friendlies WHERE at<=? AND result IS NOT NULL AND ((host=? AND guest=?) OR (host=? AND guest=?)) ORDER BY at DESC LIMIT 20').all(before,a,b,b,a)){
   const score=JSON.parse(g.result)[0]?.score
   if(score)games.push({at:g.at,kind:'friendly',score:g.host===a?score:score.reverse()})
  }
 }
 return games.sort((a,b)=>b.at-a.at).slice(0,20)
}
module.exports={setup,style,styles,honours,history}
