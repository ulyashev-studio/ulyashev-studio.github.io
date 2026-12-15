const $ = (s, root=document) => root.querySelector(s)
const $$ = (s, root=document) => [...root.querySelectorAll(s)]
const menu = $('#menu'), burger = $('#burger')
function toggleMenu(show) {
  burger.setAttribute('aria-expanded',String(show))
  menu.classList.toggle('open',show)
}
burger.onclick = () => toggleMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{ if (!burger.contains(e.target)) toggleMenu(false) })
document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.classList.contains('open')){toggleMenu(false);burger.focus()}})
function swipe(node, move) {
  let x,y
  node.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
  node.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.5)move(dx>0?-1:1)
  },{passive:true})
}
let en=false
const tr=(a,b)=>en?b:a
const langActions=[]
for(const [attr,src] of [['data-en',null],['data-en-label','aria-label'],['data-en-alt','alt'],['data-en-placeholder','placeholder']]){
  for(const node of $$('['+attr+']')){
    const ru=src?node.getAttribute(src):node.textContent
    const english=node.getAttribute(attr)
    langActions.push(()=>{if(src)node.setAttribute(src,tr(ru,english));else node.textContent=tr(ru,english)})
  }
}
function carousel(node,items,render,ru,english) {
  let current=0
  const dots=node.id==="reviews"?[]:items.map((_,i)=>{
    const b=document.createElement('button')
    b.onclick=()=>show(i)
    $('.dots',node).append(b)
    return b
  })
  function show(n){
    current=(n+items.length)%items.length
    dots.forEach((b,i)=>{
      b.classList.toggle('active',i===current)
      b.setAttribute('aria-pressed',String(i===current))
      b.setAttribute('aria-label',tr(ru,english)+' '+(i+1))
    })
    if(node.id==="reviews")$("#reviewCount").textContent=(current+1)+" / "+items.length
    render(items[current])
  }
  $('.prev',node).onclick=()=>show(current-1)
  $('.next',node).onclick=()=>show(current+1)
  swipe(node,step=>show(current+step))
  langActions.push(()=>show(current))
}
const frames=$$('.landscape img')
carousel($('.hero'),frames,active=>frames.forEach(pic=>{
  pic.classList.toggle('show',pic===active)
  pic.setAttribute('aria-hidden',String(pic!==active))
}),'Показать кадр','Show slide')
const quotes=[
 ['Илья Константинов','Ilya Konstantinov','Приветливые хозяева, атмосферные номера, потрясающие виды и вкуснейший завтрак на фоне гор!','Welcoming hosts, rooms full of character, stunning views and a delicious breakfast against the backdrop of the mountains!'],
 ["Ольга Васильевна Оводова", "Olga Vasilyevna Ovodova", "Ольга советует вынести стулья на балкон. Прямо под ним видны террасы, а вдали — снежные вершины.", "Olga suggests taking chairs onto the balcony to see the terraces below and snowy peaks in the distance."],
 ["Анна Жукова", "Anna Zhukova", "После недели в горах с ночёвками в палатке Анна особенно оценила горячий душ и мягкую постель.", "After a week camping in the mountains, Anna was especially grateful for a hot shower and a soft bed."],
 ["Александра", "Alexandra", "Александра вспоминает вид на террасы прямо из комнаты и советует попробовать кашу из кураги.", "Alexandra remembers seeing the terraces from her room and recommends the dried apricot porridge."],
 ["Михаил", "Mikhail", "Михаилу запомнилось, как Дарья нашла время рассказать гостям об истории и обычаях Чоха.", "Mikhail appreciated Darya taking the time to share the history and traditions of Chokh."],
 ["Наталья Латышева", "Natalia Latysheva", "Наталье понравилось, что в старинном доме есть современный санузел, горячая вода и белоснежное накрахмаленное бельё.", "Natalia appreciated the modern bathroom, hot water and crisp white linen in the historic house."],
 ["Александр Батраков", "Alexander Batrakov", "Александр выделил два блюда — чуду с творогом и фасолевый суп, к которому подали свежий хлеб.", "Alexander particularly enjoyed the cottage cheese chudu and the bean soup served with fresh bread."]
]
const reviewDates=["2026-07-28", "2026-05-29", "2025-04-28", "2026-06-09", "2025-09-08", "2024-08-29", "2025-07-01"]
function reviewText(entry){
 const i=quotes.indexOf(entry)
 const [name,nameEn,quote,quoteEn]=entry
 const message=i===0?tr('«'+quote+'»','“'+quoteEn+'”'):tr(quote,quoteEn)
 const credit=i===0?tr('Яндекс Карты','Yandex Maps'):tr('По отзыву на Яндекс Картах','Summary of a Yandex Maps review')
 return [tr(name,nameEn),message,credit+' · '+fullDate(reviewDates[i])]
}

carousel($('#reviews'),quotes,entry=>{
 const [author,message,source]=reviewText(entry)
 $('blockquote').textContent=message
 $('cite').textContent=author
 $('#reviewSource').textContent=source
},'Прочитать отзыв','Read review')
const pictures={
 balcony:['Открытая веранда','Open veranda'],tea:['Завтрак над долиной','Breakfast above the valley'],museum:['Старинные вещи в доме','Heirlooms inside the house'],street:['Улочка Чоха','Village lane'],dusk:['Сумерки в горах','The house at dusk'],
 cat:['За столом на веранде','A visitor on the veranda'],yard:['Внутренний двор','Courtyard'],valley:['Чохские террасы','Chokh terraces'],arches:['Вид из каменной галереи','The view through the stone arches'],beds:['Гостевая комната','Guest room'],tables:['Столы во дворе','Courtyard tables'],chokh:['Вечер в Чохе','Evening in Chokh'],aul:['Дома на склоне','Hillside homes'],door:['Вход в Этнодом','Entrance to Etnodom']
}
const keys=Object.keys(pictures), viewer=$('#viewer'), more=$('#more')
const url = key => 'photos/' + key + (['chokh','valleyTable'].includes(key) ? '.jpg' : '.webp')
const thumb = key => 'thumbs/' + key + '.webp'
const extraPhotos={
 doubleRoom:['Двухместный номер · Спальное место','Double room · Bed'],
 doubleWide:['Двухместный номер · Вид от входа','Double room · View from the door'],
 doubleDetail:['Двухместный номер · Интерьер','Double room · Interior'],
 tripleRoom:['Трёхместный номер · Спальные места','Triple room · Beds'],
 tripleAlt:['Трёхместный номер · Интерьер','Triple room · Interior'],
 weaving:['Двухместный номер · Домотканые узоры','Double room · Woven patterns'],
 hearth:['Двухместный номер · Очаг между окнами','Double room · Hearth between the windows'],
 heirlooms:['Музейная комната Этнодома','The Etnodom house museum'],
 carpet:['Трёхместный номер · Узорный ковёр','Triple room · Patterned rug'],
 timber:['Трёхместный номер · Балки и ковры','Triple room · Timber and textiles'],
 passage:['Галерея Этнодома · Каменные арки','Etnodom gallery · Stone arches'],
 breakfast:['Завтрак под арками','Breakfast under the arches'],
 porridge:['Абрикосовая каша','Apricot porridge'],
 coffee:['Кофе с видом на террасы','Coffee overlooking the terraces'],
 valleyTable:['Накрытый стол с видом на горы','A table set for breakfast overlooking the mountains'],
 cezve:['Кофе из турки','Freshly brewed coffee'],
 slope:['Аул Чох на склоне','Chokh on the hillside'],
 alley:['Каменная улочка Чоха','A stone lane in Chokh'],
 stone:['Старинная кладка','Traditional stonework'],
 roofs:['Крыши Чоха','The rooftops of Chokh'],
 lane:['Переулок в старом ауле','A lane in the old village'],
 cliff:['Дома у обрыва','Cliffside homes'],
 mountain:['Гамсутль с высоты · Sofi Kaveller','Gamsutl from above · Sofi Kaveller'],
 horse:['Конная прогулка в окрестностях Чоха','Riding near Chokh'],
 sunlit:['Солнечные склоны Гамсутля · linar.khalitov','Sunlit Gamsutl · linar.khalitov'],
 ruins:['Дома на горном склоне · Dinamik','Hillside houses · Dinamik'],
 wall:['Каменные стены аула · linar.khalitov','Village walls · linar.khalitov'],
 gamsutl:['Панорама Гамсутля · Slavyanochka','Gamsutl panorama · Slavyanochka']
}
const roomSets={
 double:['weaving','doubleRoom','hearth','doubleWide','doubleDetail','heirlooms'],
 triple:['beds','carpet','timber','tripleRoom','tripleAlt','passage']
}
const storySets={
 breakfast:['tea','breakfast','cezve','porridge','valleyTable','coffee'],
 walk:['slope','alley','stone','roofs','lane','cliff'],
 ride:['mountain','horse','sunlit','ruins','wall','gamsutl']
}
// Fetch off the critical path. Keep a small decoded working set, even on long swipes.
const pending=new Map(), ready=new Map(), backlog=new Set(), visited=new Set()
const saveData=navigator.connection?.saveData
let running=0, started=false
function loadPhoto(key,priority='low'){
 if(ready.has(key)){
  const img=ready.get(key)
  ready.delete(key);ready.set(key,img)
  return Promise.resolve(img)
 }
 if(pending.has(key))return pending.get(key)
 const img=new Image()
 img.decoding='async'
 img.fetchPriority=priority
 const job=new Promise((resolve,reject)=>{
  img.onload=resolve
  img.onerror=reject
  img.src=url(key)
 }).then(async()=>{
  if(img.decode)await img.decode().catch(()=>{})
  ready.set(key,img)
  visited.add(key)
  if(ready.size>(saveData?4:9))ready.delete(ready.keys().next().value)
  return img
 }).finally(()=>pending.delete(key))
 pending.set(key,job)
 return job
}
function pump(){
 if(!started||document.hidden)return
 while(backlog.size && running<2){
  const key=backlog.values().next().value
  backlog.delete(key)
  if(visited.has(key)||pending.has(key))continue
  running++
  loadPhoto(key).catch(()=>{}).finally(()=>{running--;pump()})
 }
}
function warm(items){
 if(saveData)return
 for(const key of items)if(!visited.has(key))backlog.add(key)
 pump()
}
function neighbours(items,i){
 const n=items.length
 for(const d of saveData?[1]:[1,-1]){
  const key=items[(i+d+n)%n]
  backlog.delete(key)
  loadPhoto(key).catch(()=>{})
 }
}
function startPreload(){
 started=true
 if(saveData)return
 for(const image of frames.slice(1)){
  image.fetchPriority='low'
  image.loading='eager'
  image.decode?.().catch(()=>{})
 }
 const groups=[[$('.grid'),keys],...Object.entries(stories)]
 if('IntersectionObserver' in window){
  const registry=new Map(groups.map(([target,items])=>[typeof target==='string'?$('#'+target):target,items]))
  const preload=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    const items=registry.get(e.target)
    warm([items[1],items.at(-1),...items])
    preload.unobserve(e.target)
   }
  },{rootMargin:'700px 0px'})
  for(const node of registry.keys())preload.observe(node)
 }else warm(groups.flatMap(([,items])=>items))
 pump()
}
function schedule(){
 if(window.requestIdleCallback)window.requestIdleCallback(startPreload,{timeout:850})
 else window.setTimeout(startPreload,0)
}
document.addEventListener('visibilitychange',pump)
const versions=new WeakMap()
function setPhoto(img,key,caption,suffix='',immediate=false){
 const info=extraPhotos[key]||pictures[key]
 const ticket=(versions.get(img)||0)+1
 versions.set(img,ticket)
 const label=tr(...info)
 function paint(){
  if(versions.get(img)!==ticket)return
  img.alt=label
  img.dataset.frame=key
  if(img.getAttribute('src')!==url(key))img.src=url(key)
  if(caption)caption.textContent=label+suffix
  img.removeAttribute('aria-busy')
 }
 img.decoding='async'
 if(immediate||ready.has(key)||img.dataset.frame===key){paint();return}
 img.setAttribute('aria-busy','true')
 loadPhoto(key,'high').then(paint,()=>{
  if(versions.get(img)!==ticket)return
  img.removeAttribute('aria-busy')
  if(caption)caption.textContent=tr('Фото не загрузилось. Выберите другой кадр.','This photo did not load. Try another one.')
  else img.alt=label
 })
}
const stories={}
for(const [type,items] of Object.entries(roomSets))stories['room-'+type]=items
for(const [type,items] of Object.entries(storySets))stories['story-'+type]=items
if(document.readyState==='complete')schedule()
else window.addEventListener('load',schedule,{once:true})
for(const key of keys){
  const button=document.createElement('button'),img=new Image()
  img.loading='lazy'
  img.decoding='async'
  img.src=url(key)
  button.onpointerenter=()=>neighbours(keys,keys.indexOf(key))
  button.dataset.pic=key
  button.append(img)
  $('.grid').append(button)
  langActions.push(()=>img.alt=tr(...pictures[key]))
}
function moreLabel(){more.textContent=$('.grid').classList.contains('full')?tr('Свернуть галерею','Show fewer photos'):tr('Все фотографии','All photos')}
langActions.push(moreLabel)
more.onclick=()=>{
  const all=$('.grid').classList.toggle('full')
  moreLabel()
  more.setAttribute('aria-expanded',String(all))
  if(all)warm(keys)
  else $('#gallery').scrollIntoView()
}
let index=0,album=keys
function photo(i){
  index=(i+album.length)%album.length
  const image=$('img',viewer)
  if(!viewer.open)image.removeAttribute('src')
  setPhoto(image,album[index],$('figcaption',viewer),' · '+(index+1)+' / '+album.length,!viewer.open)
  neighbours(album,index)
}
function view(list,i){album=list;photo(i);viewer.showModal()}
$$('[data-pic]').forEach(button=>button.onclick=()=>view(keys,keys.indexOf(button.dataset.pic)))
$('.next',viewer).onclick=()=>photo(index+1)
$('.prev',viewer).onclick=()=>photo(index-1)
viewer.onkeydown=e=>{
  if(e.key==='ArrowRight')photo(index+1)
  if(e.key==='ArrowLeft')photo(index-1)
}
swipe(viewer,step=>photo(index+step))
for(const [id,items] of Object.entries(stories)){
 const block=$('#'+id),strip=$('.thumbnails',block),main=$('.zoom img',block)
 let slide=0
 const buttons=strip?items.map((key,i)=>{
  const button=document.createElement('button'),img=new Image()
  button.type='button'
  img.loading='lazy'
  img.decoding='async'
  img.src=thumb(key)
  img.alt=''
  button.append(img)
  button.onclick=()=>display(i)
  button.onpointerenter=()=>warm([key])
  langActions.push(()=>button.setAttribute('aria-label',tr(...(extraPhotos[key]||pictures[key]))))
  strip.append(button)
  return button
 }):[]
 function display(n,init=false){
  slide=(n+items.length)%items.length
  setPhoto(main,items[slide],$('.photo-desc',block),'',init)
  $('.place',block).textContent=(slide+1)+' / '+items.length
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slide)))
  if(!init)neighbours(items,slide)
 }
 $('.prev',block).onclick=()=>display(slide-1)
 $('.next',block).onclick=()=>display(slide+1)
 $('.zoom',block).onclick=()=>view(items,slide)
 $('.slides',block).onpointerenter=()=>neighbours(items,slide)
 swipe($('.slides',block),step=>display(slide+step))
 langActions.push(()=>display(slide,true))
}
$('#creditsOpen').onclick=()=>$('#credits').showModal()
$$('dialog').forEach(dialog=>{
  $('.close',dialog).onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(dialog===viewer||e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
  })
})
const booking=$('#booking'),form=$('#request'),ride=$('#ride')
const field=(name,root=form)=>$('[name="'+name+'"]',root)
const start=field('start'),end=field('end'),kids=field('kids'),adults=field('adults'),room=field('room'),day=field('day',ride)
const today=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const nextDay=date=>new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10)
function fullDate(iso){return iso.split('-').reverse().join('.')}
const calendar=$('#calendar'), dates=[start,end,day]
let picking=null, month=''
function parseDate(value){
 if(!/^\d{2}\.\d{2}\.\d{4}$/.test(value))return ''
 const iso=value.split('.').reverse().join('-')
 const stamp=Date.parse(iso+'T00:00:00Z')
 return Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===iso?iso:''
}
function earliest(input){
 const arrival=parseDate(start.value)
 return input===end?nextDay(arrival>=today()?arrival:today()):today()
}
function checkDate(input){
 const iso=parseDate(input.value)
 let error=''
 if(!iso)error=tr('Введите дату в формате ДД.ММ.ГГГГ','Enter a valid date in DD.MM.YYYY format')
 else if(iso<earliest(input))error=input===end?tr('Дата выезда должна быть позже даты заезда','Choose a date after check-in'):tr('Выберите сегодня или более позднюю дату','Choose today or a later date')
 input.setCustomValidity(error)
 return !error
}
function syncDates(){
 dates.forEach(checkDate)
}
function updateDate(input){
 const valid=checkDate(input)
 if(input===start){
  if(valid && !end.value)end.value=fullDate(nextDay(parseDate(start.value)))
  checkDate(end)
 }
 if(picking)drawMonth()
}
function hideCalendar(){
 calendar.hidden=true
 if(picking)picking.nextElementSibling.setAttribute('aria-expanded','false')
 picking=null
}
function openCalendar(input){
 hideCalendar()
 picking=input
 const iso=parseDate(input.value), min=earliest(input)
 month=(iso>=min?iso:min).slice(0,7)
 input.closest('.dates').after(calendar)
 input.nextElementSibling.setAttribute('aria-expanded','true')
 calendar.hidden=false
 drawMonth()
 calendar.scrollIntoView?.({block:'nearest',behavior:'smooth'})
}
function drawMonth(){
 const first=new Date(month+'-01T00:00:00Z')
 const min=earliest(picking)
 const selected=parseDate(picking.value)
 $('#monthTitle').textContent=first.toLocaleDateString(en?'en-GB':'ru-RU',{year:'numeric',month:'long',timeZone:'UTC'})
 $('#picking').textContent=picking.closest('.dateField').querySelector('label').textContent
 $('#monthBack').disabled=month<=min.slice(0,7)
 $('#monthNext').disabled=month==='9999-12'
 const week=$('#week'),days=$('#days')
 week.replaceChildren()
 for(const title of tr('Пн Вт Ср Чт Пт Сб Вс','Mo Tu We Th Fr Sa Su').split(' ')){
  const label=document.createElement('span')
  label.textContent=title
  week.append(label)
 }
 days.replaceChildren()
 const last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate()
 for(let n=1;n<=last;n++){
  const iso=month+'-'+String(n).padStart(2,'0')
  const b=document.createElement('button')
  b.type='button'
  b.textContent=n
  if(n===1)b.style.gridColumnStart=(first.getUTCDay()+6)%7+1
  b.setAttribute('aria-label',fullDate(iso))
  b.setAttribute('aria-pressed',String(iso===selected))
  if(iso===today())b.setAttribute('aria-current','date')
  b.disabled=iso<min
  b.onclick=()=>{
   const input=picking
   input.value=fullDate(iso)
   hideCalendar()
   if(input===start && parseDate(end.value)<=iso)end.value=''
   updateDate(input)
   if(input===start)openCalendar(end)
   else input.nextElementSibling.focus({preventScroll:true})
  }
  days.append(b)
 }
}
function shiftMonth(delta){
 const d=new Date(month+'-01T00:00:00Z')
 d.setUTCMonth(d.getUTCMonth()+delta)
 month=d.toISOString().slice(0,7)
 drawMonth()
}
$('#monthBack').onclick=()=>shiftMonth(-1)
$('#monthNext').onclick=()=>shiftMonth(1)
$('#closeCal').onclick=hideCalendar
$('#manual').onclick=()=>{
 const input=picking
 hideCalendar()
 input.focus()
 input.select()
}
for(const input of dates){
 input.nextElementSibling.onclick=()=>picking===input?hideCalendar():openCalendar(input)
 input.onpointerdown=e=>{
  if(e.pointerType==='touch' && picking!==input){
   e.preventDefault()
   document.activeElement?.blur?.()
  }
 }
 input.onclick=()=>openCalendar(input)
 input.oninput=()=>{
  const raw=input.value
  const caret=input.selectionStart??raw.length
  const before=raw.slice(0,caret).replace(/\D/g,'').length
  const digits=raw.replace(/\D/g,'').slice(0,8)
  const formatted=[digits.slice(0,2),digits.slice(2,4),digits.slice(4)].filter(Boolean).join('.')
  if(formatted!==raw){
   input.value=formatted
   const pos=before+Number(before>2)+Number(before>4)
   input.setSelectionRange?.(pos,pos)
  }
  if(picking)hideCalendar()
  updateDate(input)
 }
 input.onchange=()=>checkDate(input)
}
booking.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&picking){e.preventDefault();hideCalendar()}
})
booking.addEventListener('click',e=>{
 if(picking&&!e.target.closest('.dateField,#calendar')&&!e.target.matches('#days button')&&e.target.isConnected)hideCalendar()
})
booking.addEventListener('close',hideCalendar)
let zoomLevel=0
function scaleMap(change){
 zoomLevel=Math.max(0,Math.min(3,zoomLevel+change))
 $('.mapLink img').style.transform='scale('+Math.pow(1.42,zoomLevel)+')'
 $('#closer').disabled=zoomLevel===3
 $('#farther').disabled=zoomLevel===0
}
$('#closer').onclick=()=>scaleMap(1)
$('#farther').onclick=()=>scaleMap(-1)
scaleMap(0)
function capacity(){
 const over=room.value && (+adults.value + +kids.value > (room.value==='triple'?3:2))
 $('#capacity').hidden=!over
 return !!over
}
const ageMemory=[]
function updateAges(){
 const root=$('#ages')
 $$('input',root).forEach((input,i)=>ageMemory[i]=input.value)
 root.replaceChildren()
 const n=Number(kids.value)
 if(Number.isInteger(n)&&n>=0&&n<=30){
  for(let i=0;i<n;i++){
   const label=document.createElement('label')
   label.textContent=tr('Ребёнок '+(i+1)+' · лет на дату заезда','Child '+(i+1)+' · age at check-in')
   const input=document.createElement('input')
   input.type='number'; input.name='age'+i; input.required=true; input.min='0'; input.max='17'; input.step='1';input.inputMode='numeric'
   input.placeholder=tr('До года — 0','Under one year — 0')
   input.value=ageMemory[i]||''
   label.append(input);root.append(label)
  }
 }
 capacity()
}
kids.oninput=updateAges
adults.oninput=room.onchange=capacity
langActions.push(updateAges)
const phone='79808880505'
const maxShare=msg=>'https://max.ru/:share?text='+encodeURIComponent(msg)
const waShare=msg=>'https://wa.me/'+phone+'?text='+encodeURIComponent(msg)
let mode='choose',previous='request'
function step(which){
 hideCalendar()
 $('.telephone').hidden=which==='choose'
 mode=which
 const titles={
  choose:['Бронирование','Book a stay'],request:['Ваша поездка','Your stay'],
  ride:['Трансфер в Чох','Transfer to Chokh'],summary:['Выберите мессенджер','Choose a messenger']
 }
 for(const id of Object.keys(titles))$('#'+id).hidden=id!==which
 $('#booktitle').textContent=tr(...titles[which])
 if(!booking.open)booking.showModal()
 booking.scrollTop=0
 $('#booktitle').focus({preventScroll:true})
}
function openStay(type,immediate=false){
 if(type)room.value=type
 syncDates()
 capacity()
 step(immediate?'request':'choose')
}
$$('[data-book]').forEach(b=>b.onclick=()=>openStay(b.dataset.book))
$$('[data-price]').forEach(b=>b.onclick=()=>openStay(b.dataset.price,true))
$('#direct').onclick=()=>step('request')
$('#back').onclick=()=>step('choose')
$('#transfer').onclick=()=>{
 syncDates()
 if(!day.value && parseDate(start.value)>=today())day.value=start.value
 checkDate(day)
 step('ride')
}
function prepare(message,source){
 previous=source
 $('#draft').value=message
 $('#whatsapp').setAttribute('href',waShare(message))
 $('#max').setAttribute('href',maxShare(message))
 $('#edit').hidden=source==='contact'
 $('#copied').textContent=''
 step('summary')
}
$('#contactMax').onclick=()=>prepare(tr('Здравствуйте! Подскажите, пожалуйста, условия проживания в Этнодоме.','Hello! Could you tell me about staying at Etnodom?'),'contact')
const requests={
 breakfast:['Подскажите, пожалуйста, что будет на завтрак и во сколько его подают?', 'What is on the breakfast menu and when is it served?'],
 walk:['Хотим прогуляться по Чоху с местным гидом. Подскажите, пожалуйста, время, продолжительность и стоимость экскурсии.', 'We would like a guided walk around Chokh. Could you tell us the times, duration and price?'],
 ride:['Хотим добраться до Гамсутля. Можно ли организовать конную прогулку, сколько это стоит и какую часть пути нужно пройти пешком?', 'We would like to visit Gamsutl. Could you arrange a horseback ride? What is the rate and how far would we need to walk?'],
 other:['Помогите подобрать программу отдыха в Этнодоме. Пришлите, пожалуйста, варианты туров, прогулок и мастер-классов с ценами и свободными датами.', 'Could you help us plan a stay at Etnodom? Please send the available tours, rides and workshops with dates and prices.']
}
for(const button of $$('[data-activity]'))button.onclick=()=>{
 const stay=parseDate(start.value)>=today()&&parseDate(end.value)>parseDate(start.value)
 prepare(tr('Здравствуйте! ','Hello! ')+tr(...requests[button.dataset.activity])+(stay?tr(' Даты поездки — ',' Travel dates — ')+start.value+' – '+end.value:''),'contact')
}
$('#edit').onclick=()=>step(previous)
function makeRequest(){
 const ages=$$('input',$('#ages')).map(el=>el.value)
 const category=room.value==='double'?tr('Двухместный','Double room'):tr('Трёхместный','Triple room')
 const lines=[
 tr('Здравствуйте! Хочу остановиться в Этнодоме.','Hello! I would like to stay at Etnodom.'),
 tr('Меня зовут ','My name is ')+field('guestName').value.trim()+'.',
 tr('Заезд — ','Check-in — ')+start.value,
 tr('Выезд — ','Check-out — ')+end.value,
 tr('Взрослых — ','Adults — ')+adults.value,
 tr('Детей — ','Children — ')+kids.value,
 ages.length?tr('Возраст детей на дату заезда (лет) — ','Ages at check-in (years) — ')+ages.join(', '):'',
 tr('Категория — ','Room type — ')+category,
 capacity()?tr('Уточните, пожалуйста, можно ли добавить места или забронировать несколько номеров.','Could you offer extra beds or several rooms for our party?'):'',
 field('pickup').checked?tr('Нужен трансфер. Подскажите, пожалуйста, условия и стоимость.','We need a transfer. Could you confirm the options and price?'):'',
 field('comment').value.trim()?tr('Пожелания — ','Special requests — ')+field('comment').value.trim():'',
 tr('Есть ли свободные номера на эти даты? Сколько будет стоить проживание за весь период?','Do you have availability for these dates? What is the total price for our stay?')]
 return lines.filter(Boolean).join('\n')
}
function makeRide(){
 return [tr('Здравствуйте! Подскажите, возможен ли трансфер до Этнодома в Чохе и сколько он стоит?','Hello! Is a transfer to Etnodom in Chokh available and how much would it cost?'),
 tr('Откуда — ','Pickup location — ')+field('origin',ride).value.trim(),
 tr('Дата встречи — ','Pickup date — ')+day.value,
 tr('Пассажиров — ','Passengers — ')+field('passengers',ride).value].join('\n')
}
form.onsubmit=e=>{
 e.preventDefault()
 syncDates()
 if(!form.reportValidity()||!room.value||!checkDate(start)||!checkDate(end)||!field('guestName').value.trim())return
 if($$('#ages input').length!==Number(kids.value)){updateAges();form.reportValidity();return}
 prepare(makeRequest(),'request')
}
ride.onsubmit=e=>{
 e.preventDefault()
 checkDate(day)
 if(!ride.reportValidity()||!checkDate(day)||!field('origin',ride).value.trim())return
 prepare(makeRide(),'ride')
}
async function copyText(value,isPhone=false){
 let ok=false
 try{await navigator.clipboard.writeText(value);ok=true}catch{
  const area=document.createElement('textarea')
  area.value=value;area.readOnly=true;area.style.cssText='position:fixed;top:10px;opacity:0'
  booking.append(area);area.select()
  try{ok=document.execCommand('copy')}catch{}
  area.remove()
 }
 const status=$('#copied')
 if(ok)status.textContent=isPhone?tr('Номер скопирован','Number copied'):tr('Текст скопирован','Message copied')
 else if(isPhone)status.textContent='+7 980 888-05-05'
 else{$('#draft').focus();$('#draft').select();status.textContent=tr('Скопируйте выделенный текст вручную.','Copy the selected text manually.')}
}
$('#copy').onclick=()=>copyText($('#draft').value)
$('#copyPhone').onclick=()=>copyText('+'+phone,true)
$('#max').onclick=()=>{void copyText($('#draft').value)}
function language(english){
 en=english
 document.documentElement.lang=en?'en':'ru'
 document.title=tr('Этнодом — гостевой дом в ауле Чох, Дагестан','Etnodom — a guesthouse in Chokh, Dagestan')
 const btn=$('#lang')
 btn.textContent=tr('EN','RU');btn.lang=tr('en','ru')
 btn.setAttribute('aria-label',tr('Switch to English','Переключить на русский'))
 langActions.forEach(fn=>fn())
}
$('#lang').onclick=()=>{
 language(!en)
 try{localStorage.setItem('etnodom-language',en?'en':'ru')}catch{}
}
let pref
try{pref=localStorage.getItem('etnodom-language')}catch{}
language(pref==='en')
const dock=$('.dock')
function dockVisibility(){
 dock.hidden=$('.hero-copy .cta').getBoundingClientRect().bottom>0 ||
  $('footer').getBoundingClientRect().bottom<window.innerHeight
}
window.addEventListener('scroll',dockVisibility,{passive:true})
window.addEventListener('resize',dockVisibility)
dockVisibility()
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const appear=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.remove('waiting');appear.unobserve(entry.target)}
 }),{rootMargin:'0px 0px 60px 0px'})
 $$('.pair,.story-list .slides,.room .slides,.grid button,.press-list img').forEach(node=>{
  node.classList.add('waiting');appear.observe(node)
 })
}
