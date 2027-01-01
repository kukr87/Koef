// Decorative icons for text actions, including dialogs rendered after navigation.
(()=>{
 const paths={
  arrow:'M5 12h14m-6-6 6 6-6 6',
  save:'M4 3h13l4 4v14H3V3h1m3 0v7h9V3M7 21v-7h10v7',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  check:'M3 12l6 6L21 5',
  plus:'M12 3v18M3 12h18',
  mail:'M2 5h20v14H2zM2 5l10 8L22 5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  tactics:'M7 5H3v16h18V5h-4M8 3h8v4H8zM7 16l3-4 3 3 4-5m-4 0h4v4',
  money:'M3 6h18v13H3zM3 6l14-4v4m4 5h-6v4h6',
  remove:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  back:'M19 12H5m6-6-6 6 6 6',
  refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  stats:'M3 21h18M5 17v-6m7 6V3m7 14V7',
  play:'M6 3v18l15-9z',
  shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6z',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  copy:'M8 8h12v13H8zM4 16V3h12'
 }
 const rules=[
  [/указани|orders|instructions|tactic|lineup/,'tactics'],[/сохран|save|guardar|speichern|enregistrer/,'save'],
  [/редакт|измен|смен|edit|change|rename/,'edit'],[/подтверд|принять|подпис|выбрать|примен|confirm|accept|apply|resolve/,'check'],
  [/отказ|назад|отмен|вернут|back|cancel|return/,'back'],[/удал|увол|убрать|remove|delete|dismiss/,'remove'],
  [/отправ|письм|напис|ответ|send|reply|mail/,'mail'],[/созда|добав|новая|новый|create|add|register|регистра/,'plus'],
  [/ставк|купить|прода|цен[ау]|bid|buy|sell/,'money'],[/поиск|найти|search|filter/,'search'],
  [/трениров|статист|рейтинг|навык|training|stats/,'stats'],[/вратар|защит|правил|admin/,'shield'],
  [/менеджер|друз|игрок|гост|профил|guest|player|user/,'person'],[/обнов|refresh|reload/,'refresh'],
  [/календар|врем|истори|history|schedule/,'clock'],[/копир|copy/,'copy'],[/начать|играть|start|play/,'play'],
  [/все|вся|ещё|таблиц|список|more|table|list/,'list']
 ]
 function decorate(b){
  const old=b.querySelector(':scope > .actionGlyph')
  const label=b.textContent.trim().toLowerCase()
  if(!/[\p{L}]/u.test(label)||b.querySelector('svg:not(.actionGlyph),img,canvas,.icon')||
    b.matches('.profile35,.logo,.houseAd,.tile189,.token16,[data-place],[draggable],.award,.badge132,.roster button,.drillTabs button,.paper181 button,[style*="background"]')){
   old?.remove()
   return
  }
  const key=rules.find(([re])=>re.test(label))?.[1]||rules.find(([re])=>re.test((b.getAttribute('onclick')||b.value||'').toLowerCase()))?.[1]||'arrow'
  if(old?.dataset.key===key)return
  old?.remove()
  b.insertAdjacentHTML('afterbegin',`<svg class="actionGlyph" data-key="${key}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`)
 }
 document.querySelectorAll('button').forEach(decorate)
 new MutationObserver(records=>{
  const buttons=new Set()
  for(const record of records){
   const owner=record.target.parentElement?.closest('button')
   if(owner)buttons.add(owner)
   if(record.target.localName==='button')buttons.add(record.target)
   for(const node of record.addedNodes){
    if(node.nodeType!==1||node.namespaceURI!=='http://www.w3.org/1999/xhtml')continue
    if(node.localName==='button')buttons.add(node)
    else node.querySelectorAll('button').forEach(b=>buttons.add(b))
   }
  }
  buttons.forEach(decorate)
 }).observe(document.body,{childList:true,subtree:true,characterData:true})
})()
