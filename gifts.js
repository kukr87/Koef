// Historic squad rows remain valid. Only registration can issue an academy letter.
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS academyLetters(id INTEGER PRIMARY KEY, owner TEXT UNIQUE, created INTEGER, candidates TEXT, chosen INTEGER, signed INTEGER, opened INTEGER DEFAULT 0)')
 if(!db.prepare("PRAGMA table_info(academyLetters)").all().some(c=>c.name==="signed"))db.exec("ALTER TABLE academyLetters ADD COLUMN signed INTEGER")
}
function issue(db,user,players,now){
 db.prepare('INSERT INTO academyLetters(owner,created,candidates) VALUES(?,?,?)').run(user,now,JSON.stringify(players))
}
function mailbox(db,user,action,request){
 if(['openGift','claimGift','boost'].includes(action))return {error:1}
 const row=db.prepare('SELECT * FROM academyLetters WHERE owner=?').get(user)
 if(action==='academyDecline'){
  if(!row||row.chosen!=null)return {error:1}
  if(!db.prepare("UPDATE academyLetters SET chosen=0,opened=1,candidates='[]' WHERE owner=? AND chosen IS NULL").run(user).changes)return {error:1}
  row.opened=1;row.chosen=0;row.candidates='[]'
 }
 if(action==='academyPick'){
  if(!row||row.chosen!=null||![0,1,2].includes(request.choice))return {error:1}
  db.exec('BEGIN IMMEDIATE')
  try{
   const team=require('./auction').readTeam(db,user,require('./gameClock').now())
   const held=db.prepare('SELECT count(*) n FROM auctions WHERE leader=? AND seller<>leader AND closed IS NULL').get(user).n
   if(team.size+held>=require('./rosterLimit').limit){db.exec('ROLLBACK');return {error:11}}
   const taken=new Set([...team.values()].map(p=>p.num))
   let num=1
   while(taken.has(num))num++
   const id=50000000+row.id
   const player={...JSON.parse(row.candidates)[request.choice],id,num}
   db.prepare('INSERT INTO recruits(owner,id,profile) VALUES(?,?,?)').run(user,id,JSON.stringify(player))
   db.prepare('INSERT INTO squad(owner,id,num) VALUES(?,?,?)').run(user,id,num)
   db.prepare('UPDATE academyLetters SET opened=1,chosen=?,signed=? WHERE owner=?').run(id,require('./gameClock').now(),user)
   db.exec('COMMIT')
   row.chosen=id
   row.opened=1
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 if(row&&!row.opened&&request.academyInbox===true){
  db.prepare('UPDATE academyLetters SET opened=1 WHERE owner=?').run(user)
  row.opened=1
 }
 return {gifts:db.prepare('SELECT id,claimed FROM gifts WHERE owner=? AND claimed=1').all(user),
  academyLetter:row?{...row,candidates:row.chosen?[]:JSON.parse(row.candidates)}:null}
}
module.exports={setup,issue,mailbox}
