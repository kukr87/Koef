function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS hallMembers(owner TEXT,uid INTEGER,added INTEGER,portrait TEXT,PRIMARY KEY(owner,uid))')
 if(!db.prepare('PRAGMA table_info(hallMembers)').all().some(c=>c.name==='portrait'))
  db.exec('ALTER TABLE hallMembers ADD COLUMN portrait TEXT')
}
function candidates(db,owner){
 // Starter players have no squad row until a number or status changes.
 return db.prepare(`SELECT p.id uid,p.local,p.name,coalesce(s.num,p.local) num
 FROM playerRef p LEFT JOIN squad s ON s.owner=p.owner AND s.id=p.local
 LEFT JOIN hallMembers h ON h.owner=p.owner AND h.uid=p.id
 WHERE p.owner=? AND h.uid IS NULL AND coalesce(s.listed,0)=0
 ORDER BY coalesce(s.removed,0),p.name`).all(owner)
}
function records(db,owner,now){
 const totals=db.prepare(`SELECT count(*) games,coalesce(sum(goals),0) goals,coalesce(sum(assists),0) assists,
 coalesce(sum(saves),0) saves,coalesce(sum(minutes),0) minutes
 FROM playerCareerGames WHERE owner=? AND uid=? AND at<=? AND minutes>0`)
 const played=db.prepare(`SELECT DISTINCT season,
 CASE WHEN fixture LIKE '%-league%' THEN 'league' ELSE 'cup' END competition
 FROM playerCareerGames WHERE owner=? AND uid=? AND at<=? AND minutes>0
 AND (fixture LIKE '%-league%' OR fixture LIKE '%-cup%')`)
 const profiles=require('./auction').recruits(db,owner)
 const styles=require('./clubLife').styles(db,owner)
 return ({local,uid,name,num})=>{
  const p=profiles[local]||require('./public/progression').basePlayer(local)
  return {uid,name,num,played:played.all(owner,uid,now),face:p.face||local,role:p.role,style255:styles[local],...totals.get(owner,uid,now)}
 }
}
function retire(db,owner,now,uid,kit,awards,medals){
 if(!Number.isSafeInteger(uid))return false
 const row=candidates(db,owner).find(p=>p.uid===uid)
 if(!row)return false
 const player=records(db,owner,now)(row)
 player.kit={...kit,...(player.role===0?{color:'#07866c',pattern:0}:{})}
 player.awards=awards.filter(([year,tier])=>player.played.some(g=>g.season===year&&g.competition===(tier?'league':'cup')))
 player.medals=medals
 db.exec('SAVEPOINT retirePlayer')
 try{
  db.prepare(`INSERT INTO squad(owner,id,num,removed,listed) VALUES(?,?,?,1,0)
   ON CONFLICT(owner,id) DO UPDATE SET removed=1`).run(owner,row.local,row.num)
  db.prepare('INSERT INTO hallMembers(owner,uid,added,portrait) VALUES(?,?,?,?)').run(owner,uid,now,JSON.stringify(player))
  db.exec('RELEASE retirePlayer')
  return true
 }catch(e){db.exec('ROLLBACK TO retirePlayer; RELEASE retirePlayer');throw e}
}
function read(db,owner,now){
 const rows=db.prepare(`SELECT h.uid,h.portrait,p.local,p.name,s.num FROM hallMembers h
 LEFT JOIN playerRef p ON p.id=h.uid AND p.owner=h.owner
 LEFT JOIN squad s ON s.owner=h.owner AND s.id=p.local
 WHERE h.owner=? ORDER BY h.added DESC,h.rowid DESC`).all(owner)
 let legacy
 const members=rows.filter(r=>r.portrait||r.local).map(r=>r.portrait?JSON.parse(r.portrait):(legacy??=records(db,owner,now))(r))
 return {members,candidates:candidates(db,owner).map(({uid,name})=>({uid,name}))}
}
module.exports={setup,read,retire}
