const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const menu=$('.toggle'), viewer=$('#viewer'), booking=$('#booking'), album=[...$('#album').content.querySelectorAll('.photo')]
const nav=$('#nav')
const originalPosition=nav.nextElementSibling
function toggle(force){
 if(force===menu.matches('[aria-expanded=true]'))return
 menu.setAttribute('aria-expanded',String(force))
 if(force)menu.after(nav)
 else originalPosition.before(nav)
}
document.addEventListener('focusin',e=>{
 if(!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)
})
window.addEventListener('resize',()=>{if(!menu.offsetWidth)toggle(false)})
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}})
all('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
booking.addEventListener('click',e=>{
 const rect=booking.getBoundingClientRect()
 if(e.target===booking&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)) booking.close()
})
function swipe(node,move){
 let x,y
 node.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 node.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1)},{passive:true})
}
const banners=[$('.current'),...['hearth','aerial','lake'].map(key=>{
 const img=album.find(b=>b.dataset.img===key).firstElementChild.cloneNode()
 img.loading='lazy';img.fetchPriority='low';$('.landscapes').append(img);return img
})]
let cover=0,item=0
banners.forEach((img,i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label',img.alt)
 b.onclick=()=>slide(i)
 $('.dots').append(b)
})
function slide(i){
 cover=(i+banners.length)%banners.length
 banners.forEach((img,n)=>{
   img.classList.toggle('current',n===cover)
   img.setAttribute('aria-hidden',n!==cover)
   $('.dots').children[n].setAttribute('aria-current',n===cover)
 })
}
slide(0)
all('.slider [data-move]').forEach(b=>b.onclick=()=>slide(cover+Number(b.dataset.move)))
swipe($('.hero'),n=>slide(cover+n))
let visiblePhotos=album
function showImage(i){
 item=(i+visiblePhotos.length)%visiblePhotos.length
 const img=visiblePhotos[item].firstElementChild
 $('#large').src=img.src
 $('#large').alt=img.alt
 $('.caption').textContent=img.alt
 $('.counter').textContent=(item+1)+' / '+visiblePhotos.length
 visiblePhotos.forEach((b,j)=>b.setAttribute('aria-current',item===j))
 const row=$('.thumbs')
 row.scrollLeft=visiblePhotos[item].offsetLeft-row.offsetLeft-row.clientWidth/2+visiblePhotos[item].clientWidth/2
}
function openViewer(selected){
 const group=selected?.dataset.group
 visiblePhotos=group?album.filter(photo=>photo.dataset.group===group):album
 $('.galleryTitle').textContent=group||'Все фото'
 $('.thumbs').replaceChildren(...visiblePhotos)
 viewer.showModal()
 showImage(selected?visiblePhotos.indexOf(selected):0)
}
all('[data-open]').forEach(b=>b.onclick=()=>openViewer())
all('[data-img]').forEach(b=>b.onclick=()=>openViewer(album.find(t=>t.dataset.img===b.dataset.img)))
album.forEach(b=>{
 b.onclick=()=>showImage(visiblePhotos.indexOf(b))
 b.setAttribute('aria-label',b.firstElementChild.alt)
})
all('#viewer [data-move]').forEach(b=>b.onclick=()=>showImage(item+Number(b.dataset.move)))
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight')showImage(item+1)
 if(e.key==='ArrowLeft')showImage(item-1)
})
swipe($('.frame'),n=>showImage(item+n))
const start=$('#start'),end=$('#end'),adults=$('#adults'),kids=$('#kids'),msg=$('#message'),statusLine=$('#status'),hint=$('#feedback'),sms=$('#sms'),copy=$('#copy')
const moscow=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const earliestCheckout=d=>new Date(Date.parse(d)+2*86400000).toISOString().slice(0,10)
const ru=d=>d.split('-').reverse().join('.')
const ages=[]
let invalid=''
start.min=start.value=moscow()
end.min=end.value=earliestCheckout(start.value)
function children(){
 $('#ages').replaceChildren()
 for(let i=0;i<Number(kids.value);i++){
  const label=document.createElement('label')
  label.textContent='Возраст ребёнка '+(i+1)
  const sel=document.createElement('select')
  sel.add(new Option('Укажите возраст',''))
  for(let n=0;n<18;n++)sel.add(new Option(n===0?'До года':n+' '+(n===1?'год':n>1&&n<5?'года':'лет'),String(n)))
  sel.value=ages[i]??''
  sel.onchange=()=>{ages[i]=sel.value;update()}
  label.append(sel);$('#ages').append(label)
 }
}
function check(){
 start.min=moscow()
 end.min=start.value&&start.validity.valid?earliestCheckout(start.value):earliestCheckout(start.min)
 if(!start.value||!end.value||start.validity.badInput||end.validity.badInput)return 'Выберите обе даты.'
 if(start.value<start.min)return 'Дата заезда уже прошла.'
 if(end.value<end.min)return 'Минимальный срок проживания — 2 ночи.'
 if(Number(adults.value)+Number(kids.value)>8)return 'Если вас больше восьми, позвоните нам, чтобы обсудить размещение.'
 if(currentTopic==='family'&&!Number(kids.value))return 'Укажите, сколько детей приедет с вами.'
 if(all('#ages select').some(el=>!el.value))return 'Укажите возраст каждого ребёнка.'
 return ''
}
function links(){
 $('#manualCopy').hidden=true
 const pending=!invalid&&!$('#review').hidden
 const stale=!invalid&&!pending&&dateConflict()
 const allowed=!!msg.value.trim()&&!invalid&&!stale
 if(!invalid&&!pending&&!msg.value.trim())statusLine.textContent='Введите текст вопроса.'
 if(stale)statusLine.textContent='В вопросе остались прежние даты. Исправьте или уберите их. Даты поездки уже указаны выше.'
 copy.disabled=!allowed
 sms.setAttribute('aria-disabled',!allowed)
 if(allowed)sms.href='sms:+79031807889'+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(fullText())
 else sms.removeAttribute('href')
}
const providers=all('.booklinks a').map(a=>({a,url:new URL(a.href)}))
function refreshProviders(){
 const direct=Number(adults.value)+Number(kids.value)>6
 $('#booking .platforms').hidden=direct
 $('#stay .online-title').hidden=direct
 $('#stay .booklinks').hidden=direct
 $('#directNote').hidden=!direct
 const ci=start.value,co=end.value,num=adults.value
 const child=all('#ages select').map(s=>s.value)
 $('#ozTip').hidden=!!invalid
 $('#trip').textContent=invalid||ru(ci)+' — '+ru(co)+' · Взрослых — '+num+(child.length?', детей — '+child.length:'')
 for(const {a,url} of providers){
  a.setAttribute('aria-disabled',String(direct||Boolean(invalid)))
  if(direct||invalid){a.removeAttribute('href');continue}
  const out=new URL(url)
  const params={
   'hotel.tutu.ru':{check_in:ci,check_out:co,'room[0]':num+'.'+child.join('-')},
   'ostrovok.ru':{dates:ru(ci)+'-'+ru(co),guests:num+(child.length?'and'+child.join('.'):'')},
   'travel.yandex.ru':{checkinDate:ci,checkoutDate:co,adults:num,roomCount:1,childrenAges:child.join(',')},
   'www.ozon.ru':{checkIn:ci,checkOut:co,Dlts:num,adults:num,...(child.length?{children:child.join(',')}:{})}
  }[out.hostname]
  out.search=new URLSearchParams(params).toString()
  a.href=out.href
 }
}
let editedTrip=false
for(const {a} of providers){
 a.addEventListener('click',e=>{
  if(!editedTrip&&a.closest('#stay')){
   switchTopic('stay')
   e.preventDefault();booking.showModal();booking.scrollTop=0;start.focus();return
  }
  update()
  if(invalid||!a.hasAttribute('href')){e.preventDefault();if(!booking.open)booking.showModal();hint.scrollIntoView({block:'center'})}
 })
}
$('#request').addEventListener('input',e=>{
 if(e.target.matches('input[type=date],select:not(#topic)'))editedTrip=true
 if(e.target.type==='date')update()
})
function update(){
 invalid=check()
 refreshProviders()
 statusLine.textContent=''
 hint.dataset.error=!!invalid
 $('#letter').hidden=!!invalid;if(invalid){hint.textContent=invalid;links();return}
 const n=(Date.parse(end.value)-Date.parse(start.value))/86400000
 const ageText=all('#ages select').map(s=>s.selectedOptions[0].text.toLowerCase()).join(', ')
 const total=Number(adults.value)+Number(kids.value)
 const details='С '+ru(start.value)+' по '+ru(end.value)+'. Взрослых — '+adults.value+(ageText?', детей — '+kids.value+' ('+ageText+')':'')+'.'
 hint.textContent='Ночей — '+n+'. '+(total>6?'Для 7–8 гостей согласуйте размещение напрямую с хозяевами.':'')
 syncQuestion()
 const dates=[ru(start.value),ru(end.value)]
 dates.forEach(date=>previousDates.add(date))
 $('#tripText').textContent='Здравствуйте! Хотим приехать в «Караси на Волго». '+details
 $('#extraSteam').hidden=!steamChoice.checked
 links()
}
const monthNames=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
function withoutServiceDates(question){
 // A date inside the stay can be the day of any activity. Keep travel
 // boundaries and ranges for the stricter check below.
 return question.toLowerCase().split(/[!?;\n]|\.(?=\s+[а-яё])/).map(part=>{
  if(/заезд|выезд|приед|уед|прие[хз]|отъезд|прибыт|отбыти|прожива|засел|высел|останови|будем\s+(?:с\s+)?\d|(?:^|\s)(?:с|по|до)\s+\d|\d\s*[-–—]\s*\d/.test(part))return part
  if(!/[а-яё]{2,}/.test(part.replace(/\d+\s*[а-яё]+/g,'')))return part
  return part.replace(/\b(\d{1,2})(?:\s+([а-яё]+)|[./](\d{1,2}))(?:[./ ](\d{4}))?(?!\d|[./]\d)/g,(match,day,word,num,year)=>{
   const month=num?Number(num):monthNames.indexOf(word)+1
   if(!month)return match
   for(const y of year?[year]:[start.value.slice(0,4),end.value.slice(0,4)]){
    const date=y+'-'+String(month).padStart(2,'0')+'-'+day.padStart(2,'0')
    if(date>=start.value&&date<=end.value)return ' '
   }
   return match
  })
 }).join(' ')
}
function dateConflict(){
 const current=[ru(start.value),ru(end.value)]
 const text=withoutServiceDates(msg.value)
  .replace(/(\d{4})-(\d{2})-(\d{2})/g,'$3.$2.$1')
  .replace(/(^|[^\d./])(\d{1,2})\s*[-–—]\s*(\d{1,2})([./]\d{1,2}|\s+[а-яё]+)/g,'$1$2$4 — $3$4')
  .replace(/(\d{1,2})\s*[-‑–]?(?:го|е)(?![а-яё])/g,'$1-го')
  .replace(/(\d{1,2})(?:-го)?\s+(?:по|до)\s+(\d{1,2})(?:-го)?([./]\d{1,2}|\s+(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря))/g,'$1$3 — $2$3')
 function stale(day,month,year){
  const prefix=String(day).padStart(2,'0')+'.'+String(month).padStart(2,'0')+'.'
  const matches=d=>d.startsWith(prefix)&&(!year||d.endsWith(year))
  return !current.some(matches)&&[...previousDates].some(matches)
 }
 const dayChanged=day=>{
  const same=d=>Number(d.slice(0,2))===Number(day)
  return !current.some(same)&&[...previousDates].some(same)
 }
 for(const m of text.matchAll(/(?:^|[^\d])([0-3]?\d)-го(?![а-яё])/g))if(dayChanged(m[1]))return true
 for(const m of text.matchAll(/(?:^|[^а-яё])с\s+(\d{1,2})(?:-го)?\s+(?:по|до)\s+(\d{1,2})(?!\d)/g)){
  if(dayChanged(m[1])||dayChanged(m[2]))return true
 }
 for(const m of text.matchAll(/(?:^|[^\d./])(\d{1,2})\s*[-–—]\s*(\d{1,2})(?![\d./]|\s*(?:час|лет|человек|гост|ноч|дн|минут))/g)){
  if(dayChanged(m[1])||dayChanged(m[2]))return true
 }
 for(const m of text.matchAll(/(?:^|\D)(\d{1,2})\s+числа/g))if(dayChanged(m[1]))return true
 const numeric=/(?:^|[^\d])(\d{1,2})([./-])(0?[1-9]|1[0-2])(?:\2(\d{4}|\d{2})(?![./]\d))?(?!\d)/g
 for(const m of text.matchAll(numeric)){
  if(stale(m[1],m[3],m[4]))return true
 }
 const words=/(?:^|[^\d])(\d{1,2})\s*(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)(?![а-яё])(?:\s+(\d{4}))?/g
 for(const m of text.matchAll(words)){
  if(stale(m[1],monthNames.indexOf(m[2])+1,m[3]))return true
 }
 return false
}
function fullText(){
 return [$('#tripText').textContent,msg.value.trim(),steamChoice.checked?steamNote:''].filter(Boolean).join('\n')
}
let suggestedChild=false
kids.onchange=()=>{suggestedChild=false;children();update()}
function clearSuggestion(){
 if(!suggestedChild)return
 suggestedChild=false
 if(!$('#ages select')?.value){kids.value='0';children();update()}
}
booking.addEventListener('close',()=>{if(!booking.open&&currentTopic==='family')switchTopic('stay')})
adults.onchange=end.onchange=update
start.onchange=()=>{
 if(start.value&&start.validity.valid&&(!end.value||end.value<earliestCheckout(start.value)))end.value=earliestCheckout(start.value)
 update()
}
msg.oninput=()=>{rememberQuestion();syncQuestion();statusLine.textContent='';links()}
$('#request').onsubmit=e=>e.preventDefault()
copy.onclick=async()=>{
 update()
 if(copy.disabled)return
 const text=fullText()
 try{await navigator.clipboard.writeText(text);if(text!==fullText()||copy.disabled)return;statusLine.textContent='Сообщение скопировано.'}
 catch{
  if(text!==fullText()||copy.disabled)return
  const field=$('#manualCopy textarea')
  $('#manualCopy').hidden=false
  field.value=text;field.focus();field.select();statusLine.textContent='Текст выделен. Выберите «Копировать» на устройстве.'}
}
sms.onclick=e=>{update();if(!sms.hasAttribute('href'))e.preventDefault()}
const steamChoice=$('#steamChoice'),topic=$('#topic')
const previousDates=new Set()
// A draft belongs to one topic, travel period and guest list.
const notes=new Map(), latest=new Map()
const period=()=>start.value+'/'+end.value
const guestKey=()=>[adults.value,kids.value,...all('#ages select').map(el=>el.value)].join('/')
const noteKey=()=>currentTopic+':'+period()+':'+guestKey()
function rememberQuestion(){
 if(invalid)return
 notes.set(noteKey(),msg.value)
 latest.set(currentTopic,{period:period(),guests:guestKey(),text:msg.value})
}
function syncQuestion(){
 const last=latest.get(currentTopic)
 const saved=notes.get(noteKey())
 const review=$('#review')
 const changedGuests=last&&last.guests!==guestKey()
 const changedDates=last&&last.period!==period()
 const old=last&&(changedGuests||changedDates)&&last.text.trim()&&last.text!==questions[currentTopic]
 // Never infer party size from free text. Only a bare arrival/departure
 // date can be reused across guest lists when the dates are unchanged.
 const dateOnly=old&&!changedDates&&/^\s*(заезд|выезд)\s+\d{1,2}(?:-го| числа)\s*[.!]?\s*$/i.test(last.text)
 const service=old&&!changedGuests&&/\d/.test(last.text)&&!/\d/.test(withoutServiceDates(last.text))
 const carry=dateOnly||service
 const pending=saved===undefined&&old&&!carry
 if(pending){
  $('#review strong').textContent=changedGuests?(changedDates?'Изменились даты и состав гостей':'Изменился состав гостей'):'Даты поездки изменились'
  $('#review span').textContent='Прежний текст не войдёт в сообщение. Напишите новый вопрос или выберите готовый.'
 }
 review.hidden=!pending
 $('#oldQuestion').textContent=pending?'«'+last.text+'»':''
 const value=saved??(carry?last.text:pending?'':questions[currentTopic])
 if(msg.value!==value)msg.value=value
 if(saved!==undefined)latest.set(currentTopic,{period:period(),guests:guestKey(),text:saved})
}
$('#useDefault').onclick=()=>{
 msg.value=questions[currentTopic]
 msg.oninput()
 msg.focus()
}
const questions={
 bath:'Сколько стоит баня и на какое время её можно заказать?',
 family:'Мы будем с малышом. Есть ли в доме детская кроватка и стульчик для кормления? Что посоветуете взять с собой?',
 stay:'Подскажите, свободен ли дом и сколько будет стоить проживание?',
 farm:'Можно ли познакомиться с животными на вашей ферме? В какое время лучше прийти и нужно ли договариваться заранее?',
 food:'Подскажите, какие продукты с фермы и пасеки можно будет купить к нашему приезду? Можно ли заранее заказать сыр и мёд?',
 boat:'Сколько стоит аренда моторной лодки на эти даты? Можно ли забронировать её заранее?',
 winter:'Подскажите, можно ли взять напрокат мотосани в эти даты и сколько это стоит? Будет ли доступен тюбинг?',
 long:'Свободен ли дом на эти даты? Есть ли скидка за длительное проживание и сколько будет стоить весь отдых?',
 pet:'Хотим приехать с питомцем. Можно ли это согласовать на наши даты? Какие у вас условия размещения с животными?'
}
const drafts=new Map()
let currentTopic='stay'
const steamNote=questions.bath
$('#extraSteam').textContent=steamNote
msg.value=questions.stay
function switchTopic(key){
 if(key!=='family')clearSuggestion()
 if(key==='family'&&kids.value==='0'){
  suggestedChild=true
  kids.value='1'
  children()
  $('#ages select').value=''
 }
 if(key===currentTopic){update();return}
 drafts.set(currentTopic,{steam:steamChoice.checked})
 currentTopic=topic.value=key
 const draft=drafts.get(key)

 steamChoice.parentElement.hidden=key==='bath'
 steamChoice.checked=key!=='bath'&&!!draft?.steam
 update()
}
function focusAge(){
 if(currentTopic==='family')all('#ages select').find(el=>!el.value)?.focus()
}
topic.onchange=()=>{switchTopic(topic.value);focusAge()}
steamChoice.onchange=update
update()
all('[data-book]').forEach(b=>b.onclick=()=>{
 switchTopic(b.dataset.topic||'stay')
 update()
 booking.showModal()
 booking.scrollTop=0
 focusAge()
})
