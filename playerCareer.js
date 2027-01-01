// Keep the public player id across changes of club and local squad number.
function save(db,owner,key,season,at,match,log){
 const insert=db.prepare('INSERT OR IGNORE INTO playerCareerGames VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)')
 for(const [id,p] of Object.entries(match.players)){
  if(!p.uid)continue
  let assists=0,yellow=0,red=0,injuries=0
  for(const e of log){
   if(e.side!==0)continue
   if(e.goal&&+e.id!==+id&&+(e.setPiece===1?e.taker:e.provider)===+id)assists++
   if(e.type==='card'&&+e.id===+id){if(e.yellow)yellow++;if(e.dismissed)red++}
   if(e.type==='injury'&&+e.out===+id)injuries++
  }
  insert.run(p.uid,owner,key,season,at,p.minutes,p.goals,assists,p.saves,yellow,red,injuries,p.stars)
 }
}
function setup(db){
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='playerCareerGames'").get())return
 db.exec('SAVEPOINT careerInit')
 try{
  db.exec(`CREATE TABLE playerCareerGames(uid INTEGER,owner TEXT,fixture TEXT,season INTEGER,at INTEGER,
    minutes INTEGER,goals INTEGER,assists INTEGER,saves INTEGER,yellow INTEGER,red INTEGER,injuries INTEGER,stars REAL,
    PRIMARY KEY(uid,owner,fixture)) WITHOUT ROWID`)
  const report=db.prepare('SELECT summary FROM finalReports WHERE fixture=?')
  for(const r of db.prepare('SELECT * FROM awardGames').iterate()){
   const raw=report.get(JSON.stringify([r.owner,r.fixture]))
   save(db,r.owner,r.fixture,r.season,r.at,JSON.parse(r.facts),raw?JSON.parse(raw.summary).view.log:[])
  }
  db.exec('RELEASE careerInit')
 }catch(e){db.exec('ROLLBACK TO careerInit; RELEASE careerInit');throw e}
}
function attach(db,visitor,now){
 if(!visitor?.players.length)return
 const players=new Map(visitor.players.map(p=>{p.career=[];return [p.publicId,p]}))
 const rows=db.prepare(`SELECT g.uid,g.season,coalesce(nullif(c.title,''),g.owner) club,
  CASE WHEN fixture LIKE '%-league%' THEN 'league' WHEN fixture LIKE '%-cup%' THEN 'cup' ELSE 'euro' END competition,
  count(*) games,sum(minutes) minutes,sum(goals) goals,sum(assists) assists,sum(saves) saves,
  sum(yellow) yellow,sum(red) red,sum(injuries) injuries,sum(stars) stars
  FROM playerCareerGames g LEFT JOIN clubPeople c ON c.owner=g.owner
  WHERE uid IN (${Array(players.size).fill('?')}) AND g.at<=?
  GROUP BY uid,g.season,g.owner,competition ORDER BY g.season DESC,club,competition`)
 for(const {uid,...stats} of rows.iterate(...players.keys(),now))players.get(uid).career.push(stats)
}
module.exports={save,setup,attach}
