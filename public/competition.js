// Calendar and public results must agree in the browser and in shared links.
const {pairings48,teams,results,seasons,currentRound26,leagueData,nationalSeeds,cupRounds29,neutralGame34}=competition37(
 typeof module==='undefined'?{randomFor,knockout,MatchEngine,Officials,matchCounts}:{
 randomFor:require('./progression').randomFor,knockout:require('./draw'),MatchEngine:require('./engine'),
 Officials:require('./officials'),matchCounts:require('./report').matchCounts})
function competition37({randomFor,knockout,MatchEngine,Officials,matchCounts}){
const teams=['Northbridge','Redchester','Kingsport','Westford','Eastvale','Blackwood','Oakfield','Brighton','Stonehill','Highbury','Windsor','Dover','Hartford','Millbrook','Riverside','Ashford']
const results=['3 : 1','2 : 0','1 : 1','0 : 1','4 : 2']
// Demo seasons, newest first. Cup stages index the translated stage labels.
const seasons=[
  [7,1,2,1,2],[6,1,1,1,1],[5,1,4,2,0],[4,2,1,1,3],
  [3,2,5,3,4],[2,3,1,1,4],[1,3,7,5,3]
]
const gameNow293=typeof module==='undefined'?()=>Date.now()+clockDelta22:require('../gameClock').now
function currentRound26(schedule=data.schedule){
 const count=schedule.rounds.filter(g=>g.at+7200000<=gameNow293()).length
 return Math.max(schedule.number===8&&!schedule.restart?12:0,count)
}
const seasonCache=new Map()
// Each club meets every other club twice, home and away.
function pairings48(r,seat=0){
  const order=[13,12,11,10,9,8,7,6,5,4,3,2,1,14,15]
    const local=n=>n===seat?0:n===0?seat:n
    const ring=[0,...order.slice(r%15+1),...order.slice(0,r%15+1)]
    const matches=[]
    for(let j=0;j<8;j++){
      let home=ring[j],away=ring[15-j]
      if(((j||r%15)%2===1)!==(r>=15))[home,away]=[away,home]
      matches.push({home:local(home),away:local(away),canonical:home})
    }
    const index=matches.findIndex(m=>!m.home||!m.away)
    matches.unshift(matches.splice(index,1)[0])
    return matches
}
function leagueData(year,schedule=data.schedule,scores=data.coach.scores){
  const cacheKey=year===8?schedule.number+'-'+schedule.start+'-'+schedule.zone+'-'+currentRound26(schedule)+'-'+JSON.stringify([scores,schedule.seat,schedule.shared,schedule.group]):year
  if(seasonCache.has(cacheKey))return seasonCache.get(cacheKey)
  const rng=randomFor(year*127)
  const table=teams.map((_,id)=>({id,won:0,drawn:0,lost:0,for:0,against:0,pts:0}))
  const rounds=[]

  const played=year===8?currentRound26(schedule):30
  function add(id,gf,ga){
    const team=table[id]
    team.for+=gf
    team.against+=ga
    if(gf>ga){team.won++;team.pts+=3}
    else if(gf===ga){team.drawn++;team.pts++}
    else team.lost++
  }
  for(let r=0;r<30;r++){
    const matches=[]
    for(const {home,away,canonical} of pairings48(r,schedule?.seat||0)){
      let a=null,b=null
      if(r<played){
        a=rng(4)
        b=rng(4)
        if(year===8&&schedule.shared){
          const seat=schedule.seat||0
          const original=n=>n===seat?0:n===0?seat:n
          const published=schedule.shared[r+'-'+canonical]
          const actual=(!home||!away)&&scores?.['league'+(r+1)]
          if(published)[a,b]=published
          else if(actual)[a,b]=home?actual.slice().reverse():actual
          else [a,b]=neutralGame34(original(home),original(away),schedule.rounds[r].at,schedule.group).score
        }else if(year===8&&(home===0||away===0)){
          const actual=scores?.['league'+(r+1)]
          const score=actual?actual.join(':'):schedule.number===8&&!schedule.restart?results[11-r]:null
          const goals=score?score.split(':').map(Number):[2+rng(3),rng(2)]
          a=goals[home===0?0:1]
          b=goals[home===0?1:0]
        }
        if(year===8&&!schedule.shared&&home&&away)[a,b]=neutralGame34(home,away,schedule.rounds[r].at).score
        add(home,a,b);add(away,b,a)
      }
      matches.push({home,away,a,b})
    }
    rounds.push(matches)
  }
  for(const team of table){
    team.diff=team.for-team.against
    team.rating=(team.pts*10+team.diff)/Math.max(1,played)
    team.played=played
  }
  table.sort((a,b)=>b.pts-a.pts||b.diff-a.diff||b.for-a.for||a.id-b.id)
  // Match the club's archived final place without changing any result.
  if(year<8){
    const place=seasons.find(s=>s[0]===year)[2]-1
    const other=table[place].id
    const swap=id=>id===0?other:id===other?0:id
    table.forEach(team=>team.id=swap(team.id))
    rounds.flat().forEach(game=>{
      game.home=swap(game.home)
      game.away=swap(game.away)
    })
  }
  const season={table,rounds}
  if(seasonCache.size>100)seasonCache.clear()
  seasonCache.set(cacheKey,season)
  return season
}
function nationalSeeds(){
 const clubs=leagueData(7,null,{}).table.map(c=>({...c,name:teams[c.id],tier:1}))
 const places='York Ely Bath Wells Oxford Carlisle Durham Derby Exeter Leeds Lincoln Preston Ripon Truro Chester Lancaster'.split(' ')
 const suffixes=['City','Athletic','Rovers','United','Town','Vale','Wanderers','Albion','Racing','Athletic Club','Royals','Stars','Lions','County','Sport']
 const rating=randomFor(822)
 suffixes.forEach((suffix,i)=>places.forEach(place=>clubs.push({tier:i+2,name:place+' '+suffix,rating:rating(1000)})))
 return clubs.sort((a,b)=>a.tier-b.tier||b.rating-a.rating)
}
function cupRounds29(seeds,premium,schedule=data.schedule,scores=data.coach.scores){
 const results26={},series={}
 let rounds=knockout(seeds,results26,premium?2:256)
 if(!premium)for(let r=0;r<8;r++){
   const at=schedule.tuesdays[6+r].at
   if(at+7200000>gameNow293())break

   for(const g of rounds[r]){
     if(!g.a||!g.b||g.a.pending||g.b.pending)continue
     const mine=scores['cup'+rounds[r].length]
     const own=mine&&(g.a.mine||g.b.mine)
     const sim=own?null:neutralGame34(g.a.id??128+g.a.seed,g.b.id??128+g.b.seed,at,0,rounds[r].length)
     const score=own?(g.a.mine?mine.slice():mine.slice().reverse()):sim.score.slice()
     const pens=own?scores['penscup'+rounds[r].length]:sim.penalties
     if(pens){
       series[g.key]=own&&g.b.mine?pens.slice().reverse():pens
       if(score[0]===score[1])score[series[g.key][0]>series[g.key][1]?0:1]++
     }
     results26[g.key]=score
   }
   rounds=knockout(seeds,results26,256)
 }
 for(const g of rounds.flat())if(series[g.key]){
   g.penalties=series[g.key]
   g.score=[Math.min(...g.score),Math.min(...g.score)]
 }
 return rounds
}
const simulated34=new Map()
function neutralGame34(home,away,at,group=0,cup=0){
 const key=[home,away,at,group,cup].join('/')
 if(!simulated34.has(key)){
   const sides=[home,away].map(MatchEngine.rival)
   sides[0].awayKit=false;sides[1].awayKit=true;sides[0].neutral=cup===1
   MatchEngine.setWeather(sides,at,MatchEngine.weatherAt(at,home))
   const crew=Officials.assignment('GB',1,8,at>>>0)
   const log=MatchEngine.simulate(sides,at+7200000+group,crew,{cup:!!cup})
   if(simulated34.size>1500)simulated34.clear()
   simulated34.set(key,{crew,penalties:log.at(-1).shootout?.score,stars:teamStars107(MatchEngine.atMinute(sides,log,log.at(-1).minute)),leaders:cupEvents107(sides,log),score:log.at(-1).score,saves:matchCounts(log).map(c=>c.saves),goals:log.filter(e=>e.goal).map(e=>[e.side,e.id])})
 }
 return simulated34.get(key)
}

 return {pairings48,teams,results,seasons,currentRound26,leagueData,nationalSeeds,cupRounds29,neutralGame34}
}
if(typeof module!=='undefined')module.exports={pairings48,teams,seasons,leagueData,nationalSeeds,cupRounds29,currentRound26}

// Match the one-decimal ratings shown at full time and at each departure.
function teamStars107(view){
 return view.stats.map((stats,i)=>{
  const team=view.sides[i],ratings=new Map()
  team.lineup.forEach((id,j)=>{
   if(id&&!team.dismissed?.includes(id))ratings.set(id,stats.stars[j])
  })
  for(const p of stats.departed||[])ratings.set(p.id,p.stars)
  return [...ratings.values()].reduce((sum,n)=>sum+Math.round(Number(n.toFixed(1))*10),0)/10
 })
}
function cupEvents107(sides,log){
 const lineups=sides.map(t=>t.lineup.slice()),dismissed=[new Set(),new Set()],out=[]
 const save=typeof module==='undefined'?GoalReplay.isSave:require('./goalReplay').isSave
 for(const e of log){
  if(e.type==='sub'||e.type==='injury')lineups[e.side][e.i]=e.id
  if(e.dismissed)dismissed[e.side].add(e.id)
  if(e.type!=='shot'||(!e.goal&&!save(e)))continue
  const side=e.goal?e.side:1-e.side
  const id=e.goal?e.id:lineups[side].find(n=>n&&!dismissed[side].has(n))
  if(id)out.push([side,id,e.goal?'goal':'save',sides[side].players[id]?.name])
 }
 return out
}
if(typeof module!=='undefined')Object.assign(module.exports,{teamStars107,cupEvents107})
