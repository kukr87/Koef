const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {setup,social}=require('../social')
function fixture(){
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE users(name TEXT COLLATE NOCASE);
 INSERT INTO users VALUES ('Alex'),('Lee'),('Carl');
 CREATE TABLE friends(owner TEXT,name TEXT,PRIMARY KEY(owner,name));
 CREATE TABLE identity(owner TEXT,premiumUntil INTEGER);
 CREATE TABLE posts(id INTEGER PRIMARY KEY,author TEXT,target TEXT,msg TEXT,time INTEGER);
 CREATE TABLE receipts(owner TEXT,paid INTEGER,id INTEGER);
 CREATE TABLE builds(owner TEXT,started INTEGER,stand INTEGER);
 CREATE TABLE releases(author TEXT,created INTEGER,subject TEXT);
 CREATE TABLE scouting(owner TEXT,started INTEGER,scout INTEGER);`)
 setup(db)
 return {db,call:(name,req={})=>social(db,name,req,1000)}
}
test('free managers get requests, confirm or decline, and only see friend news',()=>{
 const {call}=fixture()
 const invite={action:'friend',target:'Lee'}
 call('Alex',invite)
 call('Alex',invite)
 call('Carl',invite)
 assert.deepEqual(call('Lee').invitations.sort(),['Alex','Carl'])
 assert.equal(call('Carl',{action:'accept',target:'Alex'}).error,1)
 assert.equal(call('Lee',{action:'decline',target:'Carl'}).invitations.length,1)
 assert.equal(call('Lee',{action:'accept',target:'Alex'}).invitations.length,0)
 call('Alex',{action:'thread',branch:0,subject:'Opening match',msg:'Ready?'})
 assert.equal(call('Lee').feed[0].detail,'Opening match')
 assert.equal(call('Carl').feed.length,0)
 call('Alex',{action:'delete',target:'Lee'})
 assert.equal(call('Lee').feed.length,0)
})
test('custom boards, discussions and unread private mail remain separate',()=>{
 const {call,db}=fixture()
 call('Lee',{action:'board',subject:'Weekend'})
 const thread=call('Lee',{action:'thread',subject:'Preview',msg:'Match',branch:3}).opened
 assert.ok(thread)
 assert.equal(call('Alex',{action:'respond',thread:999,msg:'bad'}).error,1)
 const reply=call('Alex',{action:'respond',thread,msg:'Good luck!'})
 assert.equal(reply.discussion.length,2)
 assert.equal(reply.threads[0].messages,2)
 assert.equal(reply.unread,0)
 db.exec("INSERT INTO posts(author,target,msg,time) VALUES('Alex','Lee','Hello',1000)")
 assert.equal(call('Lee').unread,1)
 assert.equal(call('Lee',{action:'readMail',lastID:3}).unread,0)
})
test('questions and about keep their own topics without shifting custom boards',()=>{
 const {db,call}=fixture()
 call('Alex',{action:'board',subject:'Cup'})
 for(const branch of [-2,-3,3]){
  const thread=call('Lee',{action:'thread',branch,subject:'Season',msg:'Kickoff'}).opened
  assert.ok(thread)
  assert.equal(call('Alex',{action:'discussion',thread}).threads.find(r=>r.id===thread).branch,branch)
 }
 assert.equal(call('Lee',{action:'thread',branch:-1,subject:'Season',msg:'Kickoff'}).error,1)
 db.close()
})
test('private conversations group both directions and isolate third parties and forum',()=>{
 const {db}=fixture()
 db.exec("INSERT INTO posts VALUES(1,'Alex','Lee','hi',1),(2,'Lee','Alex','reply',2),(3,'Carl','Lee','secret',3),(4,'Alex','#t1','public',4),(5,'Carl','Alex','hey',5)")
 const read=(peer,n=50)=>require('../social').mailThreads126(db,'Alex',peer,n)
 assert.deepEqual(read('Lee').conversations.map(c=>[c.peer,c.total]),[['Carl',1],['Lee',2]])
 assert.deepEqual(read('Lee').conversations.map(c=>c.incomingId),[5,2])
 db.exec("INSERT INTO posts VALUES(6,'Alex','Lee','sent',6)")
 assert.equal(read('Lee').conversations[0].incomingId,2)
 db.exec('DELETE FROM posts WHERE id=6')
 assert.deepEqual(read('Lee',1).letters.map(m=>m.id),[2])
 assert.deepEqual(read('Lee').letters.map(m=>m.id),[2,1])
 assert.deepEqual(read('Carl').letters.map(m=>m.id),[5])
 assert.deepEqual(read('#t1').letters,[])
 db.close()
})
