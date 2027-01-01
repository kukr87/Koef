const opening=10_000_000
const limit=10_000_000

function setup(db){
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='debtCases'").get())return
 // Existing clubs keep their original funding. New offices are inserted afterwards.
 db.exec(`SAVEPOINT openingGrant;
 CREATE TABLE debtCases(owner TEXT PRIMARY KEY, reached INTEGER, deadline INTEGER, bankrupt INTEGER);
 CREATE INDEX debtDue ON debtCases(deadline) WHERE bankrupt IS NULL;
 INSERT INTO ledger SELECT owner,'openingGrant',joined,12450000-${opening} FROM offices;
 RELEASE openingGrant`)
}

function deadline(db,user,now){
 const f=require('./fixtures')
 const kickoff=db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff
 const zone=f.zoneOf(db,user)
 const last=at=>f.calendar(kickoff,at,zone).rounds.at(-1).at+f.duration
 const end=last(now)
 return end>now?end:last(now+f.season)
}

function observe(db,user,now,balance){
 const current=db.prepare('SELECT * FROM debtCases WHERE owner=?').get(user)
 if(current||balance>-limit)return current
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name='calendar'").get())return
 const due=deadline(db,user,now)
 db.prepare('INSERT INTO debtCases VALUES(?,?,?,NULL)').run(user,now,due)
 return {owner:user,reached:now,deadline:due,bankrupt:null}
}

function settle(db,now){
 const market=require('./auction'), offices=require('./office')
 const due=db.prepare('SELECT owner,deadline FROM debtCases WHERE bankrupt IS NULL AND deadline<=? ORDER BY deadline').all(now)
 for(const {owner,deadline:at} of due){
   market.settle(db,at)
   // Even offline clubs receive final gate receipts and sponsorship through the whistle.
   require('./coach').coach(db,owner,at,{},false,offices.staffLevels(db,owner,at),market.recruits(db,owner))
   const account=market.finance(db,owner)
   const balance=offices.office(db,owner,{},at,false,account).available+account.held
   if(balance>=0){
     db.prepare('DELETE FROM debtCases WHERE owner=?').run(owner)
     continue
   }
   db.exec('SAVEPOINT bankruptcy')
   try{
     db.prepare('UPDATE debtCases SET bankrupt=? WHERE owner=?').run(balance,owner)
     db.prepare('INSERT INTO clubControl VALUES(?,?,1) ON CONFLICT(owner) DO UPDATE SET bot=1').run(owner,at)
     db.prepare('DELETE FROM leagueSeats WHERE owner=?').run(owner)
     db.prepare('DELETE FROM orders WHERE owner=?').run(owner)
     db.prepare('DELETE FROM pool WHERE owner=?').run(owner)
     db.exec('RELEASE bankruptcy')
   }catch(e){
     db.exec('ROLLBACK TO bankruptcy; RELEASE bankruptcy')
     throw e
   }
 }
 market.settle(db,now)
 // Settle offline wages alongside sponsorship and debt checks.
 const pending=db.prepare('SELECT DISTINCT owner FROM staffDeals WHERE nextPay<ends AND nextPay<=? UNION SELECT owner FROM scoutJobs WHERE next<=?').all(now,now)
 for(const {owner} of pending)offices.office(db,owner,{},now,false,market.finance(db,owner))
}
module.exports={opening,limit,setup,observe,deadline,settle}
