// One persistent world per server. Authentication, session expiry and rate limits use wall time.
let read,world,originQuery
function setup(db){
 world=db
 db.exec(`CREATE TABLE IF NOT EXISTS seasonClock(id INTEGER PRIMARY KEY CHECK(id=1),pausedAt INTEGER,delay INTEGER NOT NULL,revision INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS seasonOrigin(id INTEGER PRIMARY KEY,kickoff INTEGER,number INTEGER,revision INTEGER);
 INSERT OR IGNORE INTO seasonClock VALUES(1,NULL,0,0)`)
 originQuery=db.prepare('SELECT number,revision FROM seasonOrigin WHERE kickoff=?')
 read=db.prepare('SELECT pausedAt,delay,revision FROM seasonClock WHERE id=1')
}
function state(wall=Date.now()){
 const {pausedAt=null,delay=0,revision=0}=world?.isOpen?read.get():{}
 return {paused:pausedAt!==null,now:(pausedAt??wall)-delay,revision}
}
function now(){return state().now}
function toggle(db,pause,revision,wall=Date.now()){
 if(typeof pause!=='boolean'||!Number.isSafeInteger(revision))return false
 const sql=pause?'pausedAt=?':'delay=delay+max(0,?-pausedAt),pausedAt=NULL'
 return !!db.prepare('UPDATE seasonClock SET '+sql+',revision=revision+1 WHERE id=1 AND revision=? AND pausedAt IS '+(pause?'NULL':'NOT NULL')).run(wall,revision).changes
}
function origin(kickoff){return world?.isOpen?originQuery.get(kickoff):undefined}
module.exports={origin,setup,state,now,toggle}
