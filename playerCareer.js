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
 const rows=db.prepare(`SELECT g.uid,g.season,g.owner,coalesce(nullif(c.title,''),g.owner) club,
  CASE WHEN fixture LIKE '%-league%' THEN 'league' WHEN fixture LIKE '%-cup%' THEN 'cup' ELSE 'euro' END competition,
  count(*) games,sum(minutes) minutes,sum(goals) goals,sum(assists) assists,sum(saves) saves,
  sum(yellow) yellow,sum(red) red,sum(injuries) injuries,sum(stars) stars
  FROM playerCareerGames g LEFT JOIN clubPeople c ON c.owner=g.owner
  WHERE uid IN (${Array(players.size).fill('?')}) AND g.at<=?
  GROUP BY uid,g.season,g.owner,competition ORDER BY g.season DESC,club,competition`)
 for(const {uid,...stats} of rows.iterate(...players.keys(),now))players.get(uid).career.push(stats)
}
module.exports={save,setup,attach}

// Resolve the permanent id before reading any club-local data. Never return the squad record.
function details(db,uid,tab,now){
 if(!Number.isSafeInteger(uid)||uid<1||![0,1,2,4].includes(tab))return null
 const ref=require('./directory').resolve(db,'player',uid)
 if(!ref)return null
 if(tab===0){
  const player={publicId:uid}
  attach(db,{players:[player]},now)
  return player.career
 }
 if(tab===2){
  const sale=db.prepare(`SELECT a.player,a.ends AS at,a.price AS fee,
    coalesce(nullif(s.title,''),a.seller) AS seller,coalesce(nullif(b.title,''),a.leader) AS buyer
    FROM auctions a LEFT JOIN clubPeople s ON s.owner=a.seller LEFT JOIN clubPeople b ON b.owner=a.leader
    WHERE a.id=? AND a.closed=1 AND a.ends<=?`)
  const history=[]
  for(let local=ref.local;local>100000000;){
   const transfer=sale.get(local-100000000,now)
   if(!transfer)break
   const {player,...entry}=transfer
   history.push(entry)
   if(player>=local)break
   local=player
  }
  return history
 }
 const injury=tab===4&&db.prepare(`SELECT json_extract(r.summary,'$.view.log') log,json_extract(a.facts,'$.players') players
  FROM awardGames a JOIN finalReports r ON r.fixture=? WHERE a.owner=? AND a.fixture=?`)
 const games=db.prepare(`SELECT g.owner,g.fixture,g.season,g.at,g.minutes,g.goals,g.assists,g.saves,g.stars,g.injuries,
    coalesce(nullif(c.title,''),g.owner) club,json_extract(a.facts,'$.score') score
    FROM playerCareerGames g LEFT JOIN clubPeople c ON c.owner=g.owner
    LEFT JOIN awardGames a ON a.owner=g.owner AND a.fixture=g.fixture
    WHERE g.uid=? AND g.at<=? AND (?=1 OR g.injuries>0) ORDER BY g.at DESC`).all(uid,now,tab)
 const lookup=db.prepare(`SELECT id,home,away FROM matchRef WHERE manager=? AND season=? AND kind=? AND stage=?
  AND (home='Northbridge' OR away='Northbridge') AND result IS NOT NULL LIMIT 1`)
 return games.map(({owner,fixture,score,...game})=>{
  const [,kind,stage]=fixture.match(/^\d+-(league|cup|euro)(\d+)$/)
  const match=lookup.get(owner,game.season,kind,+stage)
  const opponent=match?.home==='Northbridge'?match.away:match?.home
  if(injury){
   const report=injury.get(JSON.stringify([owner,fixture]),owner,fixture)
   if(report?.log&&report.players){
    const players=JSON.parse(report.players)
    const event=JSON.parse(report.log).find(e=>e.type==='injury'&&e.side===0&&players[e.out]?.uid===uid)
    if(Number.isFinite(event?.recoveryHours))game.recoveryHours=event.recoveryHours
   }
  }
  return {...game,kind,stage:+stage,match:match?.id,opponent,score:JSON.parse(score||'null')}
 })
}
module.exports.details=details

// League seats are assigned only to registered managers. Use the recorded
// player's permanent ID, never a generated opponent or a simulated tally.
function leaders(db,season,now,country,division=null){
 const cup=division===null
 const rows=db.prepare(`SELECT g.uid,g.owner,p.name,coalesce(nullif(c.title,''),g.owner) title,
    sum(g.goals) goals,sum(g.saves) saves
   FROM leagueSeats s JOIN playerCareerGames g ON g.owner=s.owner
   JOIN playerRef p ON p.id=g.uid
   LEFT JOIN clubPeople c ON c.owner=g.owner
   LEFT JOIN clubControl b ON b.owner=g.owner
   WHERE s.country=? AND s.season=? AND g.season=? AND g.at<=? AND g.minutes>0
   AND coalesce(b.bot,0)=0 AND g.fixture GLOB ?
   ${cup?'':'AND s.slot BETWEEN ? AND ?'}
   AND (g.goals>0 OR g.saves>0)
   GROUP BY g.uid,g.owner`).all(country,season,season,now,season+(cup?'-cup*':'-league*'),...(cup?[]:[division*16,division*16+15]))
 const top=key=>rows.filter(p=>p[key]>0).sort((a,b)=>b[key]-a[key]||a.uid-b.uid).slice(0,5)
 return {goals:top('goals'),saves:top('saves')}
}
module.exports.leaders=leaders
