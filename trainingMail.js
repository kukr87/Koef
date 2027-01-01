function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS trainingMail(
   id INTEGER PRIMARY KEY,owner TEXT NOT NULL,stamp INTEGER NOT NULL,player INTEGER NOT NULL,
   skill INTEGER NOT NULL,previous INTEGER NOT NULL,level INTEGER NOT NULL,
   snapshot TEXT NOT NULL,opened INTEGER NOT NULL DEFAULT 0,UNIQUE(owner,stamp,player,skill));
   CREATE INDEX IF NOT EXISTS trainingInbox ON trainingMail(owner,stamp DESC,id DESC);
   CREATE INDEX IF NOT EXISTS trainingUnread ON trainingMail(owner,opened)`)
}
function deliver(db,user,at,rows,snapshot){
 const changes=rows.filter(r=>Number.isInteger(r.level)&&r.old!==r.level)
 if(!changes.length||!db.prepare("SELECT 1 FROM sqlite_master WHERE name='identity'").get())return
 if(!db.prepare('SELECT 1 FROM identity WHERE owner=? AND premiumUntil>?').get(user,at))return
 const insert=db.prepare('INSERT OR IGNORE INTO trainingMail(owner,stamp,player,skill,previous,level,snapshot) VALUES(?,?,?,?,?,?,?)')
 for(const r of changes)insert.run(user,at,r.id,r.skill,r.old,r.level,JSON.stringify(snapshot(r.id)))
}
function inbox(db,user,request,social,now=Date.now()){
 social.trainingUnread=db.prepare('SELECT count(*) n FROM trainingMail WHERE owner=? AND opened=0 AND stamp<=?').get(user,now).n
 social.unread+=social.trainingUnread
 if(!request.trainingInbox)return
 const offset=Number.isSafeInteger(request.trainingOffset)?Math.max(0,request.trainingOffset):0
 const rows=db.prepare(`SELECT id,stamp,skill,previous,level,opened,snapshot FROM trainingMail
 WHERE owner=? AND stamp<=? ORDER BY stamp DESC,id DESC LIMIT 11 OFFSET ?`).all(user,now,offset)
 social.trainingMore=rows.length>10
 social.trainingLetters=rows.slice(0,10).map(({snapshot,...r})=>({...r,player:JSON.parse(snapshot)}))
}
module.exports={setup,deliver,inbox}
