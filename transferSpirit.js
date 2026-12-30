// The indexes follow public/club.js temperaments. Persist the draw with the deal.
const chances=[10,40,10,35,15,15]
function setup(db){
 require('./transferMail').setup(db)
 db.exec(`CREATE TABLE IF NOT EXISTS spiritDeals(owner TEXT,kind TEXT,deal INTEGER,stamp INTEGER,loss INTEGER,
 PRIMARY KEY(owner,kind,deal));
 CREATE INDEX IF NOT EXISTS spiritTime ON spiritDeals(owner,stamp)`)
}
function purchase(db,owner,kind,deal,stamp,temper,random=Math.random){
 const loss=Number(random()*100<chances[temper])
 db.prepare('INSERT OR IGNORE INTO spiritDeals VALUES(?,?,?,?,?)').run(owner,kind,deal,stamp,loss)
}
function sold(db,owner,deal,stamp){
 db.prepare("INSERT OR IGNORE INTO spiritDeals VALUES(?,'sale',?,?,0)").run(owner,deal,stamp)
}
function cancel(db,kind,id){
 db.prepare('DELETE FROM transferMail WHERE deal=? AND kind=?').run(id,kind)
 db.prepare('DELETE FROM spiritDeals WHERE deal=? AND kind=?').run(id,kind)
}
function update(db,owner,state,clock,at,persist=false){
 state.spirit??=5
 if(state.spiritSeason>clock.number)return
 if(state.spiritSeason!==clock.number){
  if(state.spiritSeason!=null)state.spirit=5
  state.spiritSeason=clock.number
  state.dealPenalty=0
 }
 const row=db.prepare("SELECT sum(kind='sale') sales,sum(loss) losses FROM spiritDeals WHERE owner=? AND stamp BETWEEN ? AND ?").get(owner,clock.start,at)
 const penalty=Math.max(0,row.sales-1)*.25+(row.losses||0)
 const delta=penalty-(state.dealPenalty||0)
 if(persist)require('./transferMail').apply(db,owner,clock,at,state.spirit,delta)
 if(delta)state.spirit=Math.max(1,Math.min(10,state.spirit-delta))
 state.dealPenalty=penalty
}
module.exports={setup,purchase,sold,cancel,update}
