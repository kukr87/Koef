// Same skill order as the squad, plus pass and set pieces for the simulator.
const TransferValue328=(()=>{
 const minimum=50000
 const factors=Object.freeze([5,1,1,1.7,1.3,1/1.8,1/2])
 const weights=Object.freeze([1,1,1,1,.85,.85,.75])
 function primary({skills}){
  return skills.slice(0,4).reduce((best,x,i)=>x>skills[best]||(x===skills[best]&&factors[i]>factors[best])?i:best,0)
 }
 function contributions({age,skills}){
  const youth=age<=20?1+.05*(20-age):Math.max(.2,.94**(age-20))
  return skills.map((x,i)=>{
   if(!x)return 0
   const value=youth*(4000*x*x+100*x**4)
   return factors[i]*(i<4?40000+value:weights[i]*value)
  })
 }
 function estimate(player){
  return Math.max(minimum,Math.round(contributions(player).reduce((a,b)=>a+b,0)))
 }
 return {estimate,minimum,factors,weights,primary,contributions}
})()
if(typeof module!=='undefined')module.exports=TransferValue328
