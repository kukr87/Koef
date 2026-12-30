// One-time extension for existing registered managers at deployment.
module.exports=function managerBonus(db,now=require('./gameClock').now()){
 db.exec('SAVEPOINT managerBonus')
 try{
  db.exec('CREATE TABLE IF NOT EXISTS appliedBonuses(code TEXT PRIMARY KEY)')
  if(db.prepare('INSERT OR IGNORE INTO appliedBonuses VALUES(?)').run('manager30-20261225').changes){
   db.prepare(`INSERT INTO identity(owner,premiumUntil)
     SELECT u.name,?+? FROM users u JOIN offices o ON o.owner=u.name
     WHERE o.guest=0 AND u.name COLLATE NOCASE IN ('Igor','Sasha','Vital')
     ON CONFLICT(owner) DO UPDATE SET premiumUntil=max(coalesce(identity.premiumUntil,0),?)+?`)
     .run(now,30*86400000,now,30*86400000)
  }
  db.exec('RELEASE managerBonus')
 }catch(error){
  db.exec('ROLLBACK TO managerBonus; RELEASE managerBonus')
  throw error
 }
}
