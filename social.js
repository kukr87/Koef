function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS boards(id INTEGER PRIMARY KEY,title TEXT UNIQUE COLLATE NOCASE,author TEXT);
 CREATE TABLE IF NOT EXISTS threadLocks(id INTEGER PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS threads(id INTEGER PRIMARY KEY,branch INTEGER,subject TEXT,author TEXT,created INTEGER);
 CREATE TABLE IF NOT EXISTS invitations(sender TEXT,recipient TEXT,PRIMARY KEY(sender,recipient));
 CREATE TABLE IF NOT EXISTS inboxRead(owner TEXT PRIMARY KEY,lastID INTEGER);
 CREATE INDEX IF NOT EXISTS byTarget ON posts(target,id);`)
}
function social(db,user,req,now){
 const get=(s,...args)=>db.prepare(s).get(...args)
 const all=(s,...args)=>db.prepare(s).all(...args)
 const run=(s,...args)=>db.prepare(s).run(...args)
 const {action,branch,subject,msg,target}=req
 const invalid={error:1}
 const valid=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n
 const pair=fn=>{
   db.exec('BEGIN IMMEDIATE')
   try{fn();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
 }
 let opened,createdBoard
 if(action==='board'){
   if(!valid(subject,36)||get('SELECT id FROM boards WHERE title=?',subject.trim()))return invalid
   createdBoard=run('INSERT INTO boards(title,author) VALUES(?,?)',subject.trim(),user).lastInsertRowid
 }
 const boards=all('SELECT * FROM boards ORDER BY id')
 if(action==='thread'){
   if((!Number.isSafeInteger(branch)||(![-2,-3].includes(branch)&&(branch<0||branch>2+boards.length)))||!valid(subject,100)||!valid(msg,1000))return invalid
   pair(()=>{
     opened=run('INSERT INTO threads(branch,subject,author,created) VALUES(?,?,?,?)',branch,subject.trim(),user,now).lastInsertRowid
     run('INSERT INTO posts(author,target,msg,time) VALUES(?,?,?,?)',user,'#t'+opened,msg.trim(),now)
   })
 }
 if(action==='respond'){
   if(!Number.isSafeInteger(req.thread)||!get('SELECT id FROM threads WHERE id=?',req.thread)||!valid(msg,1000))return invalid
   if(get('SELECT 1 FROM threadLocks WHERE id=?',req.thread))return {denied:'Тема закрыта для ответов',error:1}
   run('INSERT INTO posts(author,target,msg,time) VALUES(?,?,?,?)',user,'#t'+req.thread,msg.trim(),now)
 }
 if(['friend','accept','decline','delete','cancelInvite'].includes(action)){
   const other=get('SELECT name FROM users WHERE name=?',target)?.name
   if(!other||other===user)return invalid
   const full=name=>!(get('SELECT premiumUntil FROM identity WHERE owner=?',name)?.premiumUntil>now)&&get('SELECT count(*) n FROM friends WHERE owner=?',name).n>=10
   const linked=(a,b)=>get('SELECT 1 FROM friends WHERE owner=? AND name=?',a,b)
   const incoming=get('SELECT 1 FROM invitations WHERE sender=? AND recipient=?',other,user)
   if(action==='friend'){
     if(incoming||linked(user,other))return invalid
     if(full(user))return {error:5}
     run('INSERT OR IGNORE INTO invitations VALUES(?,?)',user,other)
   }else if(action==='cancelInvite')run('DELETE FROM invitations WHERE sender=? AND recipient=?',user,other)
   else if(action==='delete')run('DELETE FROM friends WHERE (owner=? AND name=?) OR (owner=? AND name=?)',user,other,other,user)
   else{
     if(!incoming)return invalid
     if(action==='accept'&&((!linked(user,other)&&full(user))||(!linked(other,user)&&full(other))))return {error:5}
     pair(()=>{
       if(action==='accept')run('INSERT OR IGNORE INTO friends VALUES(?,?),(?,?)',user,other,other,user)
       run('DELETE FROM invitations WHERE sender=? AND recipient=?',other,user)
     })
   }
 }
 if(action==='readMail'&&Number.isSafeInteger(req.lastID))run('INSERT OR REPLACE INTO inboxRead VALUES(?,?)',user,req.lastID)
 const unread=get('SELECT count(*) n FROM posts WHERE target=? AND id>coalesce((SELECT lastID FROM inboxRead WHERE owner=?),0)',user,user).n
 const invitations=all('SELECT sender FROM invitations WHERE recipient=?',user).map(r=>r.sender)
 const sent=all('SELECT recipient FROM invitations WHERE sender=?',user).map(r=>r.recipient)
 const threads=all(`SELECT t.*,EXISTS(SELECT 1 FROM threadLocks WHERE id=t.id) locked,count(p.id) messages,max(p.time) recent FROM threads t JOIN posts p ON p.target='#t'||t.id GROUP BY t.id ORDER BY recent DESC`)
 const thread=opened||req.thread
 const discussion=Number.isSafeInteger(thread)?all("SELECT * FROM posts WHERE target=? ORDER BY id",'#t'+thread):[]
 const feed=all(`SELECT * FROM (
 SELECT owner author,paid time,'buy' kind,id detail FROM receipts
 UNION ALL SELECT owner,started,'build',stand FROM builds
 UNION ALL SELECT author,created,'press',subject FROM releases
 UNION ALL SELECT author,created,'thread',subject FROM threads
 UNION ALL SELECT owner,started,'scout',scout FROM scouting
 ) WHERE author IN (SELECT name FROM friends WHERE owner=?) ORDER BY time DESC LIMIT 40`,user)
 return {personalUnread:unread,boards,createdBoard,invitations,sent,threads,opened,discussion,feed,unread}
}
module.exports={setup,social}
function mailThreads126(db,user,contact,limit){
 const conversations=db.prepare(`WITH letters AS (
  SELECT *,CASE WHEN author=? THEN target ELSE author END peer FROM posts
  WHERE target=? OR (author=? AND target NOT LIKE '#%')
 ), ranked AS (
  SELECT *,row_number() OVER(PARTITION BY peer ORDER BY id DESC) n,
   max(CASE WHEN author=peer THEN id END) OVER(PARTITION BY peer) incomingId,
   count(*) OVER(PARTITION BY peer) total FROM letters
 ) SELECT peer,msg,time,author,total,incomingId FROM ranked WHERE n=1 ORDER BY id DESC`).all(user,user,user)
 const peer=conversations.find(c=>c.peer===contact)?.peer
 const letters=peer?db.prepare('SELECT * FROM posts WHERE (author=? AND target=?) OR (author=? AND target=?) ORDER BY id DESC LIMIT ?').all(user,peer,peer,user,limit):[]
 return {conversations,peer,letters}
}
module.exports.mailThreads126=mailThreads126
