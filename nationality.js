// A player's public ID survives transfers. Walk older sales back to the first club.
function setup(db){
 db.exec('CREATE TABLE IF NOT EXISTS playerNation(player INTEGER PRIMARY KEY,code TEXT NOT NULL); CREATE INDEX IF NOT EXISTS originScout ON scouting(owner,chosen)')
}
function attach(db,market){
 const known=db.prepare('SELECT code FROM playerNation WHERE player=?')
 const origin=db.prepare(`SELECT coalesce((SELECT country FROM scouting WHERE owner=offices.owner AND chosen=? LIMIT 1),country) code FROM offices WHERE owner=?`)
 const previous=db.prepare('SELECT seller,player FROM auctions WHERE id=? AND leader=? AND closed=1')
 const save=db.prepare('INSERT OR IGNORE INTO playerNation VALUES(?,?)')
 const ref=db.prepare('SELECT owner,local FROM playerRef WHERE id=?')
 function get(id){
  const found=known.get(id)
  if(found)return found.code
  let row=ref.get(id)
  while(row?.local>100000000){
   const old=previous.get(row.local-100000000,row.owner)
   if(!old||old.player>=row.local)break
   row={owner:old.seller,local:old.player}
  }
  if(!row)return
  const code=origin.get(row.local,row.owner)?.code
  if(code)save.run(id,code)
  return code
 }
 market.nations=Object.fromEntries(Object.entries(market.ids).map(([local,id])=>[local,get(id)]))
 for(const p of market.visitor?.players||[])p.nationality=get(p.publicId)
 for(const l of market.lots)l.player.nationality=get(l.player.publicId)
}
module.exports={setup,attach}

module.exports.matchNations=function(db,owner){
 if(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name IN ('playerRef','playerNation')").get().n!==2)return {}
 return Object.fromEntries(db.prepare('SELECT local,code FROM playerRef JOIN playerNation ON playerNation.player=playerRef.id WHERE owner=?').all(owner).map(r=>[r.local,r.code]))
}
