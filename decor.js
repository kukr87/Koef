const limits={seats:3,lights:2,evening:1,lawn:2,statues:2,gate:2}
function valid(d){
 return d&&typeof d.banner==='string'&&d.banner.length<=32&&
 /^[a-zA-Zа-яА-ЯёЁІіЇїЄєЎў0-9 !?.,'’:+#-]*$/u.test(d.banner)&&
 Object.keys(d).length===7&&Object.entries(limits).every(([k,n])=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<=n)
}
module.exports={valid}
