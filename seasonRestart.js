// Called inside the owner's audited transaction. Keep the world clock and contracts intact.
const {season}=require('./fixtures')
const day=86400000
function restart(db,number,revision,now,wall=Date.now()){
 const update=db.prepare(`UPDATE seasonClock SET delay=delay+coalesce(?-pausedAt,0),
 pausedAt=NULL,revision=revision+1 WHERE id=1 AND revision=?`)
 if(!update.run(wall,revision).changes)return false
 // The existing fixture generator uses Tuesday as day zero, with kickoff 44 days later.
 const today=Math.floor(now/day)*day
 const first=today+((9-new Date(today).getUTCDay())%7||7)*day+14*3600000
 const kickoff=first+44*day-(number-8)*season
 db.prepare('INSERT OR REPLACE INTO calendar VALUES(8,?),(9,?)').run(kickoff,kickoff+season)
 db.prepare('INSERT OR REPLACE INTO seasonOrigin VALUES(1,?,?,?)').run(kickoff,number,revision+1)
 for(const r of db.prepare('SELECT owner FROM debtCases WHERE bankrupt IS NULL').all()){
   db.prepare('UPDATE debtCases SET deadline=? WHERE owner=?').run(require('./budget').deadline(db,r.owner,now),r.owner)
 }
 db.prepare('UPDATE leagueSeats SET season=?').run(number)
 for(const table of ['leagueGames','leagueArchive','groupHistory','nationalTitles','awardGames','playerCareerGames','refereeGames','refMoves','refSeasons','champions295']){
  db.prepare('DELETE FROM '+table+' WHERE season>=?').run(number)
 }
 require('./champions').clearSchedule(db)
 db.prepare('UPDATE champions295 SET next=NULL WHERE season<?').run(number)
 db.prepare("DELETE FROM interviews235 WHERE json_extract(game,'$[1]')>=? AND json_extract(game,'$[0]') IN ('league','cup')").run(number)
 db.prepare("UPDATE matchRef SET result=NULL WHERE season>=? AND kind IN ('league','cup')").run(number)
 db.prepare("DELETE FROM orders WHERE fixture GLOB 'league-*' OR fixture GLOB 'cup-*' OR fixture GLOB 'euro-*'").run()
 const save=db.prepare('UPDATE coaching SET state=? WHERE owner=?')
 // Reports may outlive the short list of appearances kept by the coach.
 db.prepare(`DELETE FROM finalReports WHERE CASE WHEN json_valid(fixture)
   THEN CAST(json_extract(fixture,'$[1]') AS INTEGER)>=? ELSE 0 END`).run(number)
 db.prepare("DELETE FROM careerGames WHERE CAST(fixture AS INTEGER)>=?").run(number)
 for(const {owner,state} of db.prepare('SELECT owner,state FROM coaching').all()){
  const s=JSON.parse(state)
  for(const key of Object.keys(s.appearances||{})){
   if(parseInt(key,10)>=number)delete s.appearances[key]
  }
  for(const key of Object.keys(s.played||{}))if(parseInt(key,10)>=number)delete s.played[key]
  for(const year of Object.keys(s.eliminated||{}))if(+year>=number)delete s.eliminated[year]
  delete s.live
  s.bans={league:[],cup:[]}
  s.cards436={}
  s.lastFixture=now
  save.run(JSON.stringify(s),owner)
 }
 return first
}
module.exports=restart
