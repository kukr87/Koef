const {autoEleven,slotsFor}=require('./public/drills')

// Reuse the previous starting XI, replacing only players who are unavailable.
function selection(ids,resolve,state,type,order,at,friendly=[],excluded=[]){
 const blocked=new Set([...excluded,...(state.bans?.[type]||[])])
 for(const id of require('./public/engine').activeInjuries(state.appearances,at,state.live).keys())blocked.add(id)
 const available=ids.filter(id=>!blocked.has(id)&&!(resolve(id)?.injuryUntil>at))
 const last=[state.lastXI,...Object.values(state.appearances||{}),...friendly]
  .filter(g=>g?.lineup&&g.at<=at).sort((a,b)=>b.at-a.at)[0]
 const source=order||last
 const formation=source?.formation||'4-4-2'
 const lineup=source?.lineup?.slice()||autoEleven(available,formation,resolve)
 const slots=slotsFor(formation,source?.zones)
 const spare=available.filter(id=>!lineup.includes(id))
 lineup.forEach((id,i)=>{
  if(available.includes(id))return
  const match=spare.findIndex(n=>resolve(n).role===slots[i].line)
  lineup[i]=spare.splice(Math.max(match,0),1)[0]||null
 })
 const bench=source?.bench?.map(n=>available.includes(n)&&!lineup.includes(n)?n:null)||spare.slice(0,6)
 const subs=(order?.subs||[]).filter(s=>bench.includes(s.in)&&available.includes(s.out)).slice(0,require("./public/engine").maxSubs)
 const duties={}
 for(const key of ['captain','taker'])if(order?.[key]&&!lineup.includes(order[key]))duties[key]=null
 return {...order,...duties,tactic:order?.tactic===6?0:order?.tactic??0,formation,zones:source?.zones,lineup,bench,subs,noOrders:!order}
}
module.exports=selection
