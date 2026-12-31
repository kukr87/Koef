// Short names for the in-game region selector. Keep stored subdivision IDs stable.
const centers319={
 RU:{AD:'Maykop',AL:'Gorno-Altaysk',ALT:'Barnaul',AMU:'Blagoveshchensk',BA:'Ufa',BU:'Ulan-Ude',CE:'Grozny',CHU:'Anadyr',CU:'Cheboksary',DA:'Makhachkala',IN:'Magas',KAM:'Petropavlovsk-Kamchatsky',KB:'Nalchik',KC:'Cherkessk',KHM:'Khanty-Mansiysk',KK:'Abakan',KL:'Elista',KO:'Syktyvkar',KR:'Petrozavodsk',LEN:'Gatchina',ME:'Yoshkar-Ola',MO:'Saransk',MOS:'Krasnogorsk',NEN:'Naryan-Mar',NGR:'Veliky Novgorod',PRI:'Vladivostok',ROS:'Rostov-on-Don',SA:'Yakutsk',SAK:'Yuzhno-Sakhalinsk',SE:'Vladikavkaz',SVE:'Yekaterinburg',TA:'Kazan',TY:'Kyzyl',UD:'Izhevsk',YAN:'Salekhard',YEV:'Birobidzhan',ZAB:'Chita',XCR:'Simferopol'},
 BY:{HO:'Gomel',HR:'Grodno',MA:'Mogilev',MI:'Minsk'},
 UA:{'05':'Vinnytsia','07':'Lutsk','12':'Dnipro','18':'Zhytomyr','21':'Uzhhorod','23':'Zaporizhzhia','26':'Ivano-Frankivsk','32':'Kyiv','35':'Kropyvnytskyi','46':'Lviv','48':'Mykolaiv','51':'Odesa','53':'Poltava','56':'Rivne','59':'Sumy','61':'Ternopil','63':'Kharkiv','65':'Kherson','68':'Khmelnytskyi','71':'Cherkasy','74':'Chernihiv','77':'Chernivtsi'},
 KZ:{10:'Semey',11:'Kokshetau',15:'Aktobe',19:'Konaev',23:'Atyrau',27:'Oral',31:'Taraz',33:'Taldykorgan',35:'Karaganda',39:'Kostanay',43:'Kyzylorda',47:'Aktau',55:'Pavlodar',59:'Petropavl',61:'Turkistan',62:'Zhezkazgan',63:'Oskemen'}
}
function shortRegion319(iso,name){
 const [country,key]=iso.split('-')
 return centers319[country]?.[key]||name.replace(/^(?:Province|Region|District|County|Municipality|Governorate) of /i,'')
  .replace(/ (?:Oblast|Province|Region|District|County|Krai|Governorate|Municipality|Prefecture|Department|Voivodeship|Parish|Canton|State|Division|Okrug|oblastı|oblysy)$/i,'')
}
// GeoNames uses positive IDs. Encode ISO subdivision suffixes separately, preserving leading zeroes.
function regionRows292(regions){
 return Object.entries(regions).map(([iso,names])=>[-parseInt('1'+iso.slice(3),36),shortRegion319(iso,names[1]),"",names[0],null,null,"",iso])
}
if(typeof module!=='undefined')module.exports=regionRows292
