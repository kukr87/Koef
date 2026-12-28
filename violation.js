// Local administration only. Usage: node violation.js Manager "Reason"
const {DatabaseSync}=require('node:sqlite')
const people=require('./people')
const [name,...words]=process.argv.slice(2)
const reason=words.join(' ').trim()
if(!name||!reason||reason.length>500)throw Error('Укажите ник и причину (до 500 символов)')
const file=process.env.DB||require('node:path').join(process.env.DATA_DIR||'.','game.sqlite')
if(!require('node:fs').existsSync(file))throw Error('База игры не найдена')
const db=new DatabaseSync(file)
const owner=db.prepare('SELECT name FROM users WHERE name=?').get(name)?.name
if(!owner)throw Error('Менеджер не найден')
people.setup(db)
db.prepare('INSERT INTO managerViolations(owner,stamp,reason) VALUES(?,?,?)').run(owner,Date.now(),reason)
db.close()
