// Shared by the browser and server so the initial ratings and training times agree.
function randomFor(seed){
  let n=seed
  return max=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0
    return Math.floor(n/4294967296*max)
  }
}
const names=`Aaron Cole|Theo Banks|Milan Costa|Luca Ferri|Oscar Young|Jules Leroy|Ivan Torres|Ruben Cruz|Oliver Park|Leo Watson|Jack Green|Max Hill|Alex King|Dan Lake|Ivan White|Evan Ford|Adam Bell|Rico Silva|Phil Stone|Tomas Alves|Daniel Frost|Alan Scott|Ethan Clark|Ryan Hunt|Marc Vidal|Kevin Walsh|Sam Rivers|Lucas Grey|Noah James|Hugo Martin|Felix Wolf|John Hale|Luis Vega|Jonas Berg|James Reid`.split('|')
function playerName(id){
 if(id<=35)return names[id-1]
 if(id>=2000000)return junior(id).name
 if(id>1000000){
  const i=id-1000001
  const first=['Liam','Victor','Joe','Sandro','Phil','Toni','Ivan','Gabriel','Marc','Kyle']
  const last=['Kelly','Cruz','Reed','Davis','Morgan','Barros','King','Lopez','Doyle','Hall','Scott']
  return first[i%10]+' '+last[i%11]
 }
 const index=id-35
  const first=['Liam','Marco','Julian','Oliver','Sandro','Gabriel','Diego','Victor','Rafael','Alex','Mateo','Lucas']
  const last=['Costa','Vega','Hughes','Silva','Rossi','Navarro','Brooks','Torres','Walker','Moretti','Cruz','Santos','Duarte']
 return first[index%first.length]+' '+last[index%last.length]
}
const boostCap=16
const roles='01111222332411221342341122234100343'
function junior(id){
 const rnd=randomFor(id*11939),tier=(id-2000000)%3
 const role=rnd(5),age=15+rnd(4)
 const skills=Array.from({length:7},(_,i)=>i===role?7+tier+rnd(4-tier):1+tier+rnd(9-tier))
 const name=['Leo','Ivan','Mark','Niko','Alex','Chris','Oscar','Pavel','Adam','Max'][rnd(10)]+' '+['Hughes','Rossi','Doyle','Volkov','Silva','Lee','Cruz','Petrov','Reyes','Ward','Hill'][rnd(11)]
 return {id,name,academy:true,age,role,skills,days:rnd(102),temper:rnd(6),fitness:10,stamina:14+rnd(12),total:skills.reduce((a,b)=>a+b,0)}
}
function basePlayer(id){
  if(id>=2000000)return junior(id)
  const market=id>1000000
  const gift=id>roles.length&&!market
  const role=market?id%5:gift?1:Number(roles[id-1])
  const rand=randomFor(id*(gift?19237:26117))
  const skills=gift?[2+rand(4),20,10+rand(6),6+rand(5),9+rand(7),11+rand(6),7+rand(7)]:
    Array.from({length:7},(_,i)=>i===role?20+rand(6):i===0?1+rand(4):6+rand(14))
  const age=gift?18+rand(4):19+rand(6)
  const days=rand(102),temper=gift?rand(6):(id-1)%6
  return {id,role,age,days,temper,skills,total:skills.reduce((a,b)=>a+b,0),fitness:10,stamina:gift?18+rand(8):16+rand(10)}
}
function playerSalary({skills,xp=0}){
 const {factors,weights}=typeof module==='undefined'?TransferValue328:require('./transferValue328')
 const base=skills.reduce((sum,x,i)=>sum+1000*x*x*factors[i]*weights[i],50000)
 return Math.round(base*(100+3*Math.max(0,Math.min(25,xp)))/200)
}
function trainingHours(age,skill,intensity){
  return Math.ceil((48+skill*8+(age-18)*3)*100/intensity)
}
// Keep the introductory ten offers fixed. The remaining clubs price their
// players by skill total, position-specific ability and age.
function marketPrice(id){
  if(id<=10)return id*1000000
  const p=basePlayer(id+1000000)
  const rating=p.total+3*p.skills[p.role]-2*p.age
  return Math.max(20,(rating-85)*3+randomFor(id*9871)(8))*50000
}
// 23 out of 36 players with a trait is the nearest whole squad to 65%.
function specialtyFor(id,role){
 if(role===0)return null
 const n=randomFor(Math.imul(id,73856093))(100)
 return n<35?null:Math.floor((n-35)/13)
}
function academySquad48(seed){
 const rand=randomFor(seed),team={}
 const roles='011112222330111122223301111222233123'
 const outfield=[]
 for(let i=0;i<36;i++){
   const id=i===35?900001:i+1,role=Number(roles[i])
   const face=10000000+rand(900000000)
   const skills=Array.from({length:7},(_,k)=>k===role?8:rand(10)<8?rand(5):5+rand(3))
   team[id]={...basePlayer(i%35+1),id,face,role,num:i+1,name:names[i]||'Lewis Campbell',age:17+rand(11),skills,total:skills.reduce((a,b)=>a+b,0),specialty:null}
   if(role)outfield.push(id)
 }
 const shift=rand(5)
 for(let i=0;i<23;i++)team[outfield.splice(rand(outfield.length),1)[0]].specialty=(shift+i)%5
 return team
}
// The same face always resolves to the same shape and size, even after a transfer.
function noseVariant363(id){
 const seed=Math.imul(id,0x85ebca6b)
 const roll=randomFor(seed^(seed>>>16))
 return roll(5)*3+roll(3)
}
if(typeof module!=='undefined')module.exports={noseVariant363,faceBase,academySquad48,specialtyFor,playerName,playerSalary,basePlayer,trainingHours,boostCap,randomFor,marketPrice}
// Stable across transfers. Each bank has 46 regular and four receding hairlines.
function faceBase(id){
 const skin=randomFor(id*7331)(7)
 let x=id>>>0
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 const roll=randomFor(x^(x>>>16))
 const bank=[1,2,4].includes(skin)?2:[0,0,1,3][roll(4)]
 return bank*50+(roll(100)===0?46+roll(4):roll(46))
}
