// Codes 1–16 are historic tattoos, 17 is the headband.
// A sleeve packs side, upper motif, elbow and optional lower motif into one choice.
const sleeveCode=(()=>{
 const motifs=12,joins=4,lower=motifs+1
 const perArm=motifs*joins*lower
 function encode(side,top,join,bottom){
  if(!['left','right'].includes(side)||![top,join,bottom].every(Number.isInteger)||
     top<0||top>=motifs||join<0||join>=joins||bottom<0||bottom>=lower)return null
  return 18+(side==='right'?perArm:0)+(top*joins+join)*lower+bottom
 }
 function decode(code){
  if(!Number.isInteger(code)||code<18||code>=18+2*perArm)return null
  const n=code-18
  return {side:n>=perArm?'right':'left',top:Math.floor(n%perArm/joins/lower),join:Math.floor(n/lower)%joins,bottom:n%lower}
 }
 return {encode,decode}
})()
if(typeof module!=='undefined')module.exports=sleeveCode
