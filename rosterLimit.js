const limit=30
function migrate(db,readTeam){
 const archive=db.prepare(`INSERT INTO squad(owner,id,num,removed) VALUES(?,?,?,2)
 ON CONFLICT(owner,id) DO UPDATE SET removed=2`)
 db.exec('BEGIN IMMEDIATE')
 try{
  for(const {owner} of db.prepare('SELECT owner FROM offices').all()){
   const team=readTeam(db,owner,require('./gameClock').now())
   if(team.size<=limit)continue
   const listed=new Set(db.prepare('SELECT id FROM squad WHERE owner=? AND listed=1').all(owner).map(p=>p.id))
   const priority=new Set([...team.values()].filter(p=>p.role===0).sort((a,b)=>b.total-a.total).slice(0,2).map(p=>p.id))
   for(const {plan} of db.prepare('SELECT plan FROM orders WHERE owner=? ORDER BY rowid DESC').all(owner)){
    const o=JSON.parse(plan)
    for(const id of [...o.lineup,...(o.bench||[])])if(id)priority.add(id)
   }
   // Keep listed players, saved selections and recruits ahead of unselected starters.
   const candidates=[...team.values()]
   const recruit=p=>p.id>35&&p.id!==900001
   candidates.sort((a,b)=>listed.has(a.id)-listed.has(b.id)||priority.has(a.id)-priority.has(b.id)||recruit(a)-recruit(b)||a.total-b.total||b.id-a.id)
   for(const p of candidates.slice(0,team.size-limit))archive.run(owner,p.id,p.num)
  }
  db.exec('COMMIT')
 }catch(err){db.exec('ROLLBACK');throw err}
}
function restore(db,owner,id,team){
 const row=db.prepare('SELECT num FROM squad WHERE owner=? AND id=? AND removed=2').get(owner,id)
 if(!row||team.size>=limit)return false
 const used=new Set([...team.values()].map(p=>p.num))
 let num=row.num
 if(used.has(num)){num=1;while(used.has(num))num++}
 db.prepare('UPDATE squad SET removed=0,num=? WHERE owner=? AND id=?').run(num,owner,id)
 return true
}
module.exports={limit,migrate,restore}
