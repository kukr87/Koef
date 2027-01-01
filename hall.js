// A sale moves playerRef to the buyer. A reserve has removed=2.
// Only released players whose last club still owns the reference qualify.
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS hallMembers(owner TEXT,uid INTEGER,added INTEGER,PRIMARY KEY(owner,uid))')
}
function read(db,owner,now,add){
 const rows=db.prepare(`SELECT p.id uid,p.local,p.name,s.num,h.added
 FROM playerRef p JOIN squad s ON s.owner=p.owner AND s.id=p.local
 LEFT JOIN hallMembers h ON h.owner=p.owner AND h.uid=p.id
 WHERE p.owner=? AND s.removed=1 AND s.listed=0
 ORDER BY h.added DESC,p.id DESC`).all(owner)
 if(add!==undefined){
  const r=rows.find(p=>p.uid===add&&p.added==null)
  if(!r||!Number.isSafeInteger(add))return {error:1}
  db.prepare('INSERT INTO hallMembers VALUES(?,?,?)').run(owner,add,now)
  r.added=now
 }
 const candidates=rows.filter(r=>r.added==null).map(({uid,name})=>({uid,name}))
 const inducted=rows.filter(r=>r.added!=null).sort((a,b)=>b.added-a.added)
 if(!inducted.length)return {members:[],candidates}
 const profiles=require('./auction').recruits(db,owner)
 const styles=require('./clubLife').styles(db,owner)
 const totals=db.prepare(`SELECT count(*) games,coalesce(sum(goals),0) goals,coalesce(sum(assists),0) assists,
 coalesce(sum(saves),0) saves,coalesce(sum(minutes),0) minutes
 FROM playerCareerGames WHERE owner=? AND uid=? AND at<=? AND minutes>0`)
 const played=db.prepare(`SELECT DISTINCT season,
 CASE WHEN fixture LIKE '%-league%' THEN 'league' ELSE 'cup' END competition
 FROM playerCareerGames WHERE owner=? AND uid=? AND minutes>0 AND at<=?
 AND (fixture LIKE '%-league%' OR fixture LIKE '%-cup%')`)
 const members=inducted.map(({local,uid,name,num})=>{
  const p=profiles[local]||require('./public/progression').basePlayer(local)
  return {uid,name,num,played:played.all(owner,uid,now),face:p.face||local,role:p.role,style255:styles[local],...totals.get(owner,uid,now)}
 })
 return {members,candidates}
}
module.exports={setup,read}
