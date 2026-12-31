// The same local squad number can occur in many clubs.
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS clubRef(id INTEGER PRIMARY KEY,owner TEXT UNIQUE);
 CREATE TABLE IF NOT EXISTS playerRef(id INTEGER PRIMARY KEY,owner TEXT,local INTEGER,name TEXT,UNIQUE(owner,local));
 CREATE TABLE IF NOT EXISTS legacyPlayerRef(old INTEGER PRIMARY KEY,id INTEGER UNIQUE);`)
 // Keep existing forum links working after removing the old 100000 offset.
 if(db.prepare('SELECT min(id) first FROM playerRef').get().first===100001){
   db.exec('BEGIN IMMEDIATE')
   try{
     db.exec(`INSERT OR IGNORE INTO clubRef(owner) SELECT owner FROM playerRef GROUP BY owner ORDER BY min(id);
       INSERT INTO legacyPlayerRef SELECT p.id,row_number() OVER (ORDER BY c.id,p.id)
         FROM playerRef p JOIN clubRef c USING(owner);
       UPDATE playerRef SET id=-id;
       UPDATE playerRef SET id=(SELECT id FROM legacyPlayerRef WHERE old=-playerRef.id);`)
     if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='posts'").get()){
       const lookup=db.prepare('SELECT id FROM legacyPlayerRef WHERE old=?')
       const save=db.prepare('UPDATE posts SET msg=? WHERE id=?')
       for(const post of db.prepare("SELECT id,msg FROM posts WHERE target LIKE '#t%' AND msg LIKE '%[player:%'").all()){
         const text=post.msg.replace(/\[player:(\d{1,15})\]/g,(token,num)=>{
           const ref=lookup.get(+num)
           return ref?'[player:'+ref.id+']':token
         })
         if(text!==post.msg)save.run(text,post.id)
       }
     }
     db.exec('COMMIT')
   }catch(e){db.exec('ROLLBACK');throw e}
 }
}
function enroll(db,owner,team){
 club(db,owner)
 register(db,owner,team)
}
function backfill(db,readTeam){
 const now=require('./gameClock').now()
 const owners=db.prepare('SELECT name FROM users LEFT JOIN clubRef ON owner=users.name ORDER BY clubRef.id NULLS LAST,users.rowid').all()
 db.exec('BEGIN IMMEDIATE')
 try{
   for(const {name} of owners)enroll(db,name,readTeam(db,name,now))
   db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
function club(db,owner){
 let ref=db.prepare('SELECT id FROM clubRef WHERE owner=?').get(owner)
 if(!ref)ref={id:db.prepare('INSERT INTO clubRef(owner) VALUES(?)').run(owner).lastInsertRowid}
 return ref.id
}
function register(db,owner,team){
 const ids=Object.fromEntries(db.prepare('SELECT local,id FROM playerRef WHERE owner=?').all(owner).map(p=>[p.local,p.id]))
 const insert=db.prepare('INSERT INTO playerRef(owner,local,name) VALUES(?,?,?)')
 for(const p of team.values())p.publicId=ids[p.id]||insert.run(owner,p.id,p.name).lastInsertRowid
}
function resolve(db,kind,id){
 if(!Number.isSafeInteger(id)||id<1)return
 if(kind==='league')return require('./public/leagueRef').resolve(id)
 if(kind==='match')return require('./matchDirectory').resolve(db,id)
 if(kind==='club')return db.prepare('SELECT owner FROM clubRef WHERE id=?').get(id)
 if(kind==='legacyPlayer'){
   id=db.prepare('SELECT id FROM legacyPlayerRef WHERE old=?').get(id)?.id??id
   kind='player'
 }
 if(kind==='player')return db.prepare(`SELECT p.id,p.owner,p.local,p.name FROM playerRef p LEFT JOIN squad s
 ON s.owner=p.owner AND s.id=p.local WHERE p.id=? AND coalesce(s.removed,0)=0`).get(id)
}
function decorate(db,social,reports=[]){
 const profiles=db.prepare(`SELECT country,division,shield,letter FROM offices LEFT JOIN identity USING(owner) WHERE owner=?`)
 social.profiles=Object.fromEntries([...new Set([...social.discussion,...reports].map(p=>p.author))].map(owner=>[owner,{...profiles.get(owner),id:club(db,owner)}]))
 social.links={}
 addLinks(db,social.discussion,social.links)
 addLinks(db,reports,social.links)
}
function addLinks(db,posts,links){
 for(const p of posts)for(const [,kind,id] of p.msg.matchAll(/\[(club|player|match|league):([1-9]\d{0,14})\]/g)){
   const key=kind+':'+id
   if(!(key in links))links[key]=resolve(db,kind,+id)||null
 }
}
module.exports={setup,backfill,enroll,club,register,resolve,decorate,addLinks}
