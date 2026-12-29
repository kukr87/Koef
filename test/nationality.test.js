const test=require('node:test'),assert=require('node:assert/strict')
const nationality=require('../nationality')
test('scout country and original club survive resale',()=>{
 const db=new(require('node:sqlite').DatabaseSync)(':memory:')
 db.exec(`CREATE TABLE playerRef(id,owner,local);CREATE TABLE scouting(owner,chosen,country);
 CREATE TABLE offices(owner,country);CREATE TABLE auctions(id,seller,player,leader,closed);
 INSERT INTO offices VALUES('A','GB'),('B','FR'),('C','ES');
 INSERT INTO scouting VALUES('A',112,'BR');
 INSERT INTO auctions VALUES(1,'A',112,'B',1),(2,'B',100000001,'C',1);
 INSERT INTO playerRef VALUES(7,'C',100000002),(8,'A',1)`)
 nationality.setup(db)
 const market={ids:{1:8},visitor:{players:[{publicId:7}]},lots:[{player:{publicId:7}}]}
 nationality.attach(db,market)
 assert.equal(market.nations[1],'GB')
 assert.equal(market.visitor.players[0].nationality,'BR')
 db.exec("UPDATE playerRef SET owner='B',local=20 WHERE id=7")
 nationality.attach(db,market)
 assert.equal(market.lots[0].player.nationality,'BR')
 db.close()
})
