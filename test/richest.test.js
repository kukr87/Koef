const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {richestClubs}=require('../world')

test('Top ten uses available funds and filters clubs before ranking',()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(`CREATE TABLE offices(owner,country,guest);
 CREATE TABLE users(name);
 CREATE TABLE clubPeople(owner,title);
 CREATE TABLE clubControl(owner,bot);
 CREATE TABLE ledger(owner,amount);
 CREATE TABLE grants(owner,amount);
 CREATE TABLE scouting(owner,cost);
 CREATE TABLE builds(owner,cost);
 CREATE TABLE purchases(owner,price);
 CREATE TABLE transferShares(lot,owner,amount); CREATE TABLE auctions(seller,leader,price,closed,id);`)
 for(let i=1;i<=15;i++){
  db.prepare('INSERT INTO offices VALUES(?,?,?)').run('c'+i,i<3?'FR':'GB',Number(i===15))
  db.prepare('INSERT INTO ledger VALUES(?,?)').run('c'+i,i*1000)
 }
 db.exec(`INSERT INTO users SELECT owner FROM offices;
 INSERT INTO clubControl VALUES('c14',1);
 INSERT INTO auctions(seller,leader,price,closed) VALUES('c1','c2',300,1),('c1','c2',100,NULL),('c2','c1',900,0);
 INSERT INTO grants VALUES('c1',80);
 INSERT INTO builds VALUES('c1',40);
 INSERT INTO scouting VALUES('c1',30);
 INSERT INTO purchases VALUES('c1',10);`)
 const top=richestClubs(db)
 assert.equal(top.length,10)
 assert.equal(top[0].owner,'c13')
 assert.deepEqual(richestClubs(db,'FR').map(c=>c.balance),[10001600,10001300])
 assert.deepEqual(richestClubs(db,'DE'),[])
 db.close()
})
