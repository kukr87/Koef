const {randomFor,academySquad48}=require('./public/progression')
const first='Adrian Alan Albert Andrei Anton Artem Axel Ben Bruno Carlos Cesar Daniel Dario David Denis Diego Edgar Elias Emil Eric Felix Finn Gabriel Hugo Ian Iker Igor Ivan Jack Jan Jonas Jorge Julian Kai Kevin Kirill Leon Liam Luka Luis Marco Mario Mark Martin Mateo Max Milan Nathan Nico Noah Oliver Oscar Pablo Pavel Pedro Rafael Raul Roman Ruben Samuel Sasha Sergio Simon Stefan Theo Tomas Victor Vlad Yuri Andre Arthur Alex Boris Christian Damian Enzo Fabio George Hector James Joel Karim Leo Lorenzo Lucas Manuel Miguel Nicolas Omar Paul Pietro Robin Romain Ryan Sebastian Silas Tim Vincent Wesley Zinedine'.split(' ')
const last='Alves Andersson Baker Baranov Beck Bennett Berg Bernard Blanco Braun Brooks Campbell Carvalho Castro Costa Cruz Davies Diaz Dubois Duarte Eriksen Evans Fernandes Ferri Fischer Flores Ford Garcia Gomez Green Hansen Hart Hill Hoffmann Hughes Ivanov Jensen Jones Keller Kelly King Klein Kovacs Kuznetsov Laurent Lee Lewis Lopez Marin Martin Martins Meyer Miller Moretti Muller Navarro Nelson Novak Olsen Ortiz Park Pereira Perez Petrov Ramos Reyes Richter Rivera Rodriguez Rossi Santos Schmidt Scott Silva Smirnov Smith Stein Suzuki Taylor Torres Vega Volkov Walker Weber White Wilson Young Morozov Orlov Sokolov Kuzmin Mendez Bauer Romanov Nakamura Aoki Varga Kovalenko Shevchenko Almeida Petrescu Popov Romanelli Romano'.split(' ')
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS starterIdentity(owner TEXT,local INTEGER,name TEXT,face INTEGER UNIQUE,PRIMARY KEY(owner,local));
 CREATE TABLE IF NOT EXISTS starterProfiles(owner TEXT PRIMARY KEY, roster TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS starterNames ON starterIdentity(name)`)
}
// Persist base attributes once. Training, transfers and match progress remain separate.
function saveBase(db,owner,seed){
 db.prepare('INSERT INTO starterProfiles VALUES(?,?)').run(owner,JSON.stringify(academySquad48(seed)))
}
function assign(db,owner,seed){
 saveBase(db,owner,seed)
 const rand=randomFor(seed^0x516be173)
 const given=first.slice(),family=last.slice()
 const used=db.prepare('SELECT 1 FROM starterIdentity WHERE name=?')
 const insert=db.prepare('INSERT INTO starterIdentity VALUES(?,?,?,?)')
 const update=db.prepare('UPDATE playerRef SET name=? WHERE owner=? AND local=?')
 const available=a=>a.splice(rand(a.length),1)[0]
 const exists=db.prepare('SELECT 1 FROM starterIdentity WHERE face=?')
 for(let i=1;i<=36;i++){
  const id=i===36?900001:i
  const a=available(given)
  let b=available(family),name=a+' '+b
  for(let j=0;j<12&&used.get(name);j++)name=a+' '+last[rand(last.length)]+'-'+b
  let face
  do face=1000000000+rand(1000000000)
  while(exists.get(face))
  insert.run(owner,id,name,face)
  update.run(name,owner,id)
 }
}
function refresh(db){
 db.exec('SAVEPOINT refreshStarters')
 try{
  for(const {owner,seed} of db.prepare(`SELECT owner,seed FROM academyStarts a
   WHERE owner COLLATE NOCASE IN ('Igor','Sasha','Vital')
   AND NOT EXISTS(SELECT 1 FROM starterIdentity s WHERE s.owner=a.owner)`).all())assign(db,owner,seed)
  for(const {owner,seed} of db.prepare(`SELECT owner,seed FROM academyStarts
   WHERE owner NOT IN (SELECT owner FROM starterProfiles)`).all())saveBase(db,owner,seed)
  db.exec('RELEASE refreshStarters')
 }catch(e){db.exec('ROLLBACK TO refreshStarters; RELEASE refreshStarters');throw e}
}
module.exports={setup,assign,refresh}
