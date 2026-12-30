function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS transferMail(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,kind TEXT,deal INTEGER,stamp INTEGER,photo TEXT,loss REAL,opened INTEGER DEFAULT 0,UNIQUE(owner,kind,deal));
 CREATE INDEX IF NOT EXISTS transferInbox ON transferMail(owner,opened,stamp)`)
}
function create(db,owner,kind,deal,stamp,price,p,num){
 const has=table=>db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(table)
 const profile=has("offices")&&db.prepare("SELECT * FROM offices WHERE owner=?").get(owner)
 const brand=profile?.division?require("./office").contract(profile).brand:undefined
 const design=has("crests")?JSON.parse(db.prepare("SELECT design FROM crests WHERE owner=?").get(owner)?.design||"null"):null
 const kit=has('identity')&&db.prepare('SELECT * FROM identity WHERE owner=?').get(owner)
 const uniform=kit?.premiumUntil>stamp&&has('uniforms')&&JSON.parse(db.prepare('SELECT colors FROM uniforms WHERE owner=?').get(owner)?.colors||'null')
 const title=has('clubPeople')&&db.prepare('SELECT title FROM clubPeople WHERE owner=?').get(owner)?.title
 const photo={price,num,name:p.name,face:p.face||p.id,role:p.role,crest:{design,brand,shield:kit?.shield,letter:kit?.letter},title:title||'Northbridge FC',
  color:(Array.isArray(uniform)?uniform:uniform?.colors)?.[0]||kit?.kit||'#135fee',pattern:uniform?.patterns?.[0]||0,
  style:has('seasonStyle')?require('./clubLife').styles(db,owner)[p.id]:undefined}
 db.prepare('INSERT OR IGNORE INTO transferMail(owner,kind,deal,stamp,photo) VALUES(?,?,?,?,?)').run(owner,kind,deal,stamp,JSON.stringify(photo))
}
// Settle unread purchases in chronological order, respecting the morale floor.
function apply(db,owner,clock,at,before,delta){
 const rows=db.prepare(`SELECT m.id,d.loss FROM transferMail m JOIN spiritDeals d USING(owner,kind,deal)
 WHERE m.owner=? AND m.loss IS NULL AND m.stamp BETWEEN ? AND ? ORDER BY m.stamp,m.id`).all(owner,clock.start,at)
 if(!rows.length)return
 let available=Math.max(0,before-1-Math.max(0,delta-rows.reduce((n,r)=>n+r.loss,0)))
 const save=db.prepare('UPDATE transferMail SET loss=? WHERE id=?')
 for(const r of rows){
  const amount=Math.min(r.loss,available)
  save.run(amount,r.id)
  available-=amount
 }
}
function inbox(db,user,request,social){
 social.officeUnread=db.prepare('SELECT count(*) n FROM transferMail WHERE owner=? AND opened=0').get(user).n
 social.unread+=social.officeUnread
 if(request.mailPage){
  const limit=Number.isSafeInteger(request.transferLimit)?Math.max(10,Math.min(5000,request.transferLimit)):10
  const rows=db.prepare('SELECT id,stamp,photo,opened,loss FROM transferMail WHERE owner=? ORDER BY stamp DESC,id DESC LIMIT ?').all(user,limit+1)
  social.moreTransfers=rows.length>limit
  social.transfers=rows.slice(0,limit).map(({photo,...r})=>({...r,...JSON.parse(photo)}))
 }
}
module.exports={setup,create,apply,inbox}
