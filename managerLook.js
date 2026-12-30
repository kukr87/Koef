// Old portraits contain eleven indices. Only hydrate a crest for an equipped hat.
module.exports=function managerLook(db,owner,raw){
 const look=JSON.parse(raw||'null')
 if(!look?.[11])return look
 const style=db.prepare(`SELECT i.kit,i.shield,i.letter,p.title,c.design FROM identity i
  LEFT JOIN clubPeople p USING(owner) LEFT JOIN crests c USING(owner)
  WHERE i.owner=? AND i.premiumUntil>?`).get(owner,require('./gameClock').now())
 if(!style)return look.slice(0,11)
 style.design=JSON.parse(style.design||'null')
 look[12]??=0
 look[13]=style
 return look
}
