const fixtures=require('./fixtures')
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS clubRenames(owner TEXT,season INTEGER,changed INTEGER,PRIMARY KEY(owner,season))')
}
function status(db,owner,now,cal){
 if(!cal){
  if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='calendar'").get())return {allowed:false}
  const row=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get()
  if(!row)return {allowed:false}
  cal=fixtures.calendar(row.kickoff,now)
 }
 const used=!!db.prepare('SELECT 1 FROM clubRenames WHERE owner=? AND season=?').get(owner,cal.number)
 return {allowed:!used&&now>=cal.breakStart&&now<cal.breakEnd,used,next:cal.breakStart+(used?fixtures.season:0),until:cal.breakEnd,season:cal.number}
}
function change(db,owner,title,now,validTitle){
 if(!validTitle(title,owner))return false
 db.exec('SAVEPOINT renameClub')
 try{
  const gate=status(db,owner,now)
  const old=db.prepare('SELECT title FROM clubPeople WHERE owner=?').get(owner)
  if(!gate.allowed||!old||(old.title||'Northbridge FC')===title){
   db.exec('RELEASE renameClub')
   return false
  }
  db.prepare('INSERT INTO clubRenames VALUES(?,?,?)').run(owner,gate.season,now)
  db.prepare('UPDATE clubPeople SET title=? WHERE owner=?').run(title,owner)
  db.exec('RELEASE renameClub')
  return true
 }catch(e){db.exec('ROLLBACK TO renameClub; RELEASE renameClub');throw e}
}
module.exports={setup,status,change}
