// Female forms follow the family-name order in nationalNames.txt where inflection is irregular.
const forms={
 BY:'Kavalenka Ivanava Ramanava Sidarava Kazlova Baranava Hleb Savitskaya Marchuk Klimovich',
 CZ:'Novakova Svobodova Dvorakova Cerna Prochazkova Kralova',
 SK:'Horvathova Kovacova Vargova Tothova Nagyova Balazova',
 LT:'Kazlauskaite Petrauskaite Jankauskaite Stankeviciute Butkute Vaitkute',
 LV:'Berzina Kalnina Ozola Liepina Jansone Kruma',
 GR:'Pappa Nikolaou Georgiou Vasileiou Ioannidi Papadaki'
}
const given={
 RU:'Anna Elena Alina Daria Irina Marina Kira Olga',UA:'Olena Sofia Daria Kateryna Oksana Yana',BY:'Alina Hanna Vera Maryna Yana',
 ES:'Lucia Alba Sofia Carmen Elena Marta',FR:'Camille Lea Clara Manon Elise Ines',DE:'Lena Marie Greta Ida Hannah Emma',
 IT:'Giulia Alice Sara Sofia Emma Chiara',BR:'Ana Julia Beatriz Luiza Clara Lara',JP:'Yui Hana Aoi Mei Yuna Sakura',CN:'Li Mei Lin Xin Yan Jia',
 PL:'Zofia Maria Julia Anna Alicja Maja',CZ:'Tereza Eliska Anna Lucie Klara Jana',SK:'Zuzana Lucia Jana Katarina Petra Eva',
 BG:'Elena Maria Ivana Mila Gergana Kalina',MK:'Elena Marija Jana Ana Sara Biljana',GR:'Eleni Sofia Maria Katerina Anna Irene',
 LT:'Ieva Austeja Emilija Gabija Greta Ruta',LV:'Ilze Liga Laura Anna Mara Elina',IS:'Anna Katrin Sara Freyja Helga Embla',
 KZ:'Aigerim Amina Aliya Dana Aida Madina',KG:'Aigul Aida Aisuluu Mira Asel Altynai',UZ:'Dilnoza Malika Nigora Madina Lola Sevara',
 AZ:'Leyla Aysel Nigar Gunel Ayan Sevil',TJ:'Zarina Farzona Nilufar Madina Sitora Malika',MN:'Anu Nomin Bolor Tuya Saruul Sarnai'
}
function familyName(code,name){
 if(forms[code]){
  const index=require('./people').pools.get(code)[1].indexOf(name)
  return forms[code].split(' ')[index]||name
 }
 if(code==='IS')return name.replace(/son$/,'dottir')
 if(code==='PL'||code==='MK')return name.replace(/([sc]k)i$/,'$1a')
 if(['RU','UA','BG','AZ','KZ','KG','UZ','TJ','MN'].includes(code))return name.replace(/(ov|ev|in)$/,'$1a').replace(/skiy$/,'skaya')
 return name
}
function femaleName(country,last,rand){
 const names=(given[country]||'Emma Olivia Mia Sofia Maya Anna Eva Nora Lara Sara Amelia Ella').split(' ')
 return names[rand(names.length)]+' '+familyName(country,last)
}
function normalize(person,country){
 if(person?.look?.[11]==='female'){
  const parts=person.name.split(' ')
  parts.push(familyName(country,parts.pop()))
  person.name=parts.join(' ')
 }
 return person
}
module.exports={femaleName,normalize}
