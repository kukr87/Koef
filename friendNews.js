const {teams,leagueData,cupRounds29,nationalSeeds,pairings48}=require('./public/competition')
const {calendar,zoneOf,duration}=require('./fixtures')
const pyramid=require('./pyramid')

function news(db,owner,now){
 const seat=pyramid.seat(db,owner)
 if(!seat)return null
 const cal=calendar(db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff,now,zoneOf(db,owner))
 if(seat.season!==cal.number)return null
 pyramid.attach(db,seat,cal,now)
 const titles=new Map(db.prepare('SELECT slot,title FROM leagueSeats JOIN clubPeople USING(owner) WHERE country=? AND (slot>>4)=?').all(seat.country,cal.group).map(s=>[s.slot%16,s.title]))
 const team=id=>({id:id||16,name:titles.get(id===0?cal.seat:id===cal.seat?0:id)||teams[id]})
 const scores={}
 for(const g of [...cal.rounds,...cal.tuesdays.filter(g=>g.cup)]){
  if(g.at+duration>now)continue
  const key=g.cup?'cup'+g.cup:'league'+g.round
  const score=db.prepare('SELECT json_extract(state,?) score FROM coaching WHERE owner=?').get('$."appearances"."'+cal.number+'-'+key+'".score',owner)?.score
  if(score)scores[key]=JSON.parse(score)
 }
 const {rounds,table}=leagueData(8,cal,scores)
 const start=Math.min(13,Math.max(0,table.findIndex(c=>!c.id)-1))
 const standings=table.slice(start,start+3).map(({id,pts,played},i)=>({place:start+i+1,name:team(id).name,friend:id===0,pts,played}))
 const games=[]
 function add(date,pair,score){
  const {at,fixture,cup}=date
  const game={at,fixture,cup,pair,key:'friend-'+seat.country+'-'+seat.slot+'-'+fixture,friend:owner}
  if(at+duration<=now){
   if(score?.every(Number.isFinite))games.push({...game,score})
  }else games.push(game)
 }
 cal.rounds.forEach((date,i)=>{
  const {home,away,a,b}=rounds[i][0]
  add(date,[team(home),team(away)],[a,b])
 })
 const draw=cupRounds29(nationalSeeds().map((c,i)=>({...c,seed:i+1,mine:c.id===0})),false,cal,scores)
 let cup
 for(const round of draw){
  const g=round.find(m=>m.a?.mine||m.b?.mine)
  if(!g)break
  const date=cal.tuesdays.find(d=>d.cup===round.length)
  const rival=g.a.mine?g.b:g.a
  const other=rival&&!rival.pending?(rival.id!=null?team(rival.id):{name:rival.name,id:128+rival.seed}):null
  const finished=date.at+duration<=now&&g.score
  const lost=finished&&g.score[g.a.mine?0:1]<g.score[g.a.mine?1:0]
  cup={stage:round.length,status:lost?'out':finished&&round.length===1?'won':'in',opponent:other?.name}
  if(other)add(date,g.a.mine?[team(0),other]:[other,team(0)],g.score)
  if(!finished||lost)break
 }
 for(const g of db.prepare('SELECT * FROM friendlies WHERE status=1 AND (host=? OR guest=?) AND at>=? AND at<?').all(owner,owner,cal.start,cal.breakEnd)){
  const pair=[g.host,g.guest].map((n,i)=>({id:i+1,name:db.prepare('SELECT title FROM clubPeople WHERE owner=?').get(n)?.title||n}))
  add({at:g.at,fixture:'friendly-'+g.id},pair,JSON.parse(g.result||'[]')[0]?.score)
 }
 games.sort((a,b)=>a.at-b.at)
 return {title:team(0).name,standings,cup,last:games.findLast(g=>g.score),next:games.find(g=>!g.score)}
}
module.exports={news}

// Resolve only current fixtures of confirmed friends. Never accept a client-supplied kickoff.
function currentStream(db,owner,now){
 const seat=pyramid.seat(db,owner)
 if(!seat)return
 const cal=calendar(db.prepare('SELECT kickoff FROM calendar WHERE season=8').get().kickoff,now,zoneOf(db,owner))
 if(cal.number!==seat.season)return
 const date=[...cal.rounds,...cal.tuesdays].find(d=>d.at<=now&&d.at+duration>now)
 if(!date)return
 const at=date.at+duration
 let fixture=date.fixture,game
 if(date.round){
  const {canonical}=pairings48(date.round-1,seat.slot%16)[0]
  const row=db.prepare('SELECT snapshot FROM leagueGames WHERE country=? AND division=? AND season=? AND round=? AND home=?').get(seat.country,seat.slot>>4,cal.number,date.round,canonical)
  if(row?.snapshot)game=JSON.parse(row.snapshot)
 }else{
  const friendly=db.prepare('SELECT f.id,b.snapshot FROM friendlies f JOIN broadcasts b ON b.id=f.id WHERE f.status=1 AND f.at=? AND (f.host=? OR f.guest=?)').get(date.at,owner,owner)
  if(friendly){
   fixture='friendly-'+friendly.id
   game=JSON.parse(friendly.snapshot)
   game.events=require('./public/engine').simulate(game.sides,date.at+friendly.id,game.crew,{noInjuries:true})
  }else if(date.cup){
   const live=JSON.parse(db.prepare("SELECT json_extract(state,'$.live') live FROM coaching WHERE owner=?").get(owner)?.live||'null')
   if(live?.key===cal.number+'-cup'+date.cup&&live.at===at){
    const {sides,crew,weather,events}=live
    game={sides,crew,weather,events}
    const home=news(db,owner,now)?.next?.pair[0].id===16
    if(!home){
     game.events??=require('./public/engine').simulate(sides,at,crew)
     sides.reverse()
     for(const e of game.events){if(e.side!=null)e.side=1-e.side;e.score.reverse()}
    }
   }
  }
 }
 if(game)return {key:'friend-'+seat.country+'-'+seat.slot+'-'+fixture,stream:require('./reports').broadcast({...game,at})}
}
module.exports.currentStream=currentStream
