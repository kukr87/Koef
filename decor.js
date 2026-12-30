const limits={seats:3,lights:2,evening:1,lawn:2,statues:2,gate:2}
function valid(d){
 if(!d||typeof d.banner!=='string'||d.banner.length>32||!/^[a-zA-Zа-яА-ЯёЁІіЇїЄєЎў0-9 !?.,'’:+#-]*$/u.test(d.banner))return false
 const fields={...limits,tifo:8,canopy:2,salute:3}
 return Object.keys(limits).every(k=>Object.hasOwn(d,k))&&Object.keys(d).every(k=>
  k==='banner'||Object.hasOwn(fields,k)&&Number.isInteger(d[k])&&d[k]>=0&&d[k]<=fields[k])
}
module.exports={valid}
