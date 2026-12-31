function staffLabel305(role,language=0){
 return (role==='moderator'?['Модератор','Moderator','Modérateur','Moderador','Moderator','Moderador']:['Администратор','Administrator','Administrateur','Administrador','Administrator','Administrador'])[language]
}
function staffBadge305(person,language){
 if(!person)return ''
 const mod=person.role==='moderator',label=staffLabel305(person.role,language)
 return `<role-mark class="${mod?'mod':'admin'}" title="${label}" aria-label="${label}" role="img">${mod?'M':'A'}</role-mark>`
}
