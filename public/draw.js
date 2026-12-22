// Opposite seeds meet first. Adjacent matches feed the next round.
function knockout(entrants,results={},minimum=2){
  let size=2,order=[1,2]
  while(size<Math.max(minimum,entrants.length)){
    size*=2
    order=order.flatMap(seed=>[seed,size+1-seed])
  }
  let slots=order.map(n=>entrants[n-1]||null)
  const rounds=[]
  while(slots.length>1){
    const games=[]
    for(let i=0;i<slots.length;i+=2){
      const a=slots[i],b=slots[i+1],key=rounds.length+'-'+i/2
      const score=results[key]
      let winner
      if(!a||!b)winner=a||b
      else if(!a.pending&&!b.pending&&score&&score[0]!==score[1])winner=score[0]>score[1]?a:b
      else winner={pending:true,source:i/2+1}
      games.push({a,b,key,winner,score})
    }
    rounds.push(games)
    slots=games.map(g=>g.winner)
  }
  return rounds
}
if(typeof module!=='undefined')module.exports=knockout
