const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const academy=require('../gifts')
test('Only registered clubs get one permanent choice, never a monthly or preview gift',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE gifts(id INTEGER PRIMARY KEY,owner,claimed);
 CREATE TABLE users(name TEXT,seen INTEGER);
 CREATE TABLE squad(owner TEXT,id INTEGER,num INTEGER,listed DEFAULT 0,removed DEFAULT 0,PRIMARY KEY(owner,id));
 CREATE TABLE clubs(owner TEXT,appearance TEXT);
 INSERT INTO gifts VALUES(1,'old',1),(2,'old',0);`)
 for(const service of [require('../premium'),require('../coach'),require('../auction'),academy])service.setup(db)
 const read=(user,action='check',args={})=>academy.mailbox(db,user,action,args)
 assert.equal(read('old').gifts.length,1)
 assert.equal(read('guest','check',{preview:true}).gifts.length,0)
 assert.ok(read('old','claimGift',{giftId:2}).error)
 const candidates=[1,2,3].map(n=>({name:'Player '+n,skills:[1,2,3,4,5,6,7]}))
 academy.issue(db,'A',candidates,100)
 assert.deepEqual(read('A').academyLetter.candidates,candidates)
 const pick=(choice,user='A')=>read(user,'academyPick',{choice})
 assert.ok(pick(0,'B').error)
 assert.ok(pick(3).error)
 assert.equal(pick(1).error,11)
 for(let i=26;i<=35;i++)db.prepare("INSERT INTO squad(owner,id,num,removed) VALUES('A',?,?,1)").run(i,i)
 const id=pick(1).academyLetter.chosen
 assert.equal(require('../auction').recruits(db,'A')[id].name,'Player 2')
 assert.ok(pick(2).error)
 assert.equal(read('A').academyLetter.candidates.length,0)
 db.close()
})
