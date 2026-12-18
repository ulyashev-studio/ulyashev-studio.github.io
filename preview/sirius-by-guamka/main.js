const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const icons={pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',phone:'M6 3H3Q1 19 20 22l1-5-5-3-3 3-6-6 3-3-3-5Z',cal:'M3 5H21V21H3ZM7 3v5m10-5v5M3 10H21M7 14h1m4 0h1m4 0h1M7 17h1m4 0h1',grid:'M2 2h8v8H2ZM14 2h8v8h-8ZM2 14h8v8H2ZM14 14h8v8h-8Z',house:'M1 11 12 2l11 9M4 9v12h16V9M9 21v-8h6v8M17 6V3h3v6',people:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 21a7 7 0 0 1 14 0M5 6q-5 3 0 6M1 19q0-4 4-5M19 6q5 3 0 6M23 19q0-4-4-5',bed:'M2 20v-7q0-2 2-2h16q2 0 2 2v7M2 17h20M4 11V5h16v6M6 11V8h5v3m2 0V8h5v3',pool:'M7 14V5a2 2 0 0 1 4 0m3 9V5a2 2 0 0 1 4 0M7 8h7m-7 3h7M1 15q3 3 6 0 3 3 6 0 3 3 6 0l4 2M1 19q3 3 6 0 3 3 6 0 3 3 6 0l4 2'}
all('i').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(i.closest('.facts')?1:1.6)+'" aria-hidden="true"><path d="'+icons[i.dataset.i]+'"/></svg>')
// Asset ID, caption and thumbnail focal point in percent.
const photos=[
 [
  101,
  "Бассейн после заката",
  46,
  50
 ],
 [
  306,
  "Две односпальные кровати в спальне",
  55,
  53
 ],
 [
  323,
  "Кресла на веранде",
  50,
  65
 ],
 [
  310,
  "Спальня с большой двуспальной кроватью",
  55,
  57
 ],
 [
  317,
  "Спальня у окна",
  52,
  52
 ],
 [
  128,
  "Угловой диван в кухне-гостиной",
  60,
  55
 ],
 [
  109,
  "Стол у окна на кухне",
  56,
  62
 ],
 [
  308,
  "Зелёный диван в гостиной",
  44,
  55
 ],
 [
  305,
  "Раковина и зеркало в ванной",
  55,
  51
 ],
 [
  304,
  "Душ в ванной комнате",
  52,
  55
 ],
 [
  309,
  "Беседка во дворе",
  47,
  61
 ],
 [
  324,
  "Длинный стол и мангал в беседке",
  49,
  56
 ],
 [
  351,
  "Качели и горка на площадке",
  50,
  58
 ],
 [
  312,
  "Шезлонги у воды",
  49,
  58
 ],
 [
  319,
  "Вид на дом от бассейна",
  39,
  55
 ],
 [
  31,
  "Зимний день в Гуамке",
  55,
  52
 ],
 [
  36,
  "Кофе с видом на горы",
  47,
  65
 ],
 [
  322,
  "Кухня и обеденный стол",
  48,
  60
 ],
 [
  332,
  "Душевая кабина в санузле",
  49,
  53
 ],
 [
  327,
  "Уголок у окна в гостиной",
  45,
  56
 ]
]
function fit(img){
 const frame=img.parentElement.parentElement, p=photos[img.dataset.photo]
 if(!frame||!p||!img.naturalWidth||!frame.clientWidth)return
 const [, , xf,yf]=p
 const ratio=img.naturalWidth/img.naturalHeight
 const w=frame.clientWidth,h=frame.clientHeight
 const unit=(img.id==="full"?Math.min:Math.max)(w/ratio,h)
 const bw=ratio*unit,bh=unit
 const x=(w-bw)*(img.id==="full" ? 0.5:xf/100)
 const y=(h-bh)*(img.id==="full" ? 0.5:yf/100)
 Object.assign(frame.firstElementChild.style,{width:bw+'px',height:bh+'px',left:x+'px',top:y+'px'})
}
const sizeWatch=new ResizeObserver(entries=>entries.forEach(({target})=>fit(target.querySelector('img'))))
function prepare(img){
 const frame=img.parentElement
 frame.classList.add('photo')
 const box=document.createElement('span')
 img.replaceWith(box);box.append(img)
 img.onload=()=>{fit(img);if(img.id==="full")frame.dataset.state=""}
 img.onerror=()=>{if(img.id==="full")frame.dataset.state="Не удалось загрузить фото"}
 sizeWatch.observe(frame)
}
function photoURL(num){const id=photos[num][0];return 'photos11/'+id+'.webp'+(id===323?'?v=19':[309,324,312,319,31].includes(id)?'?v=17':id===317?'?v=13':'')}
function show(img,num){
 if(!img.parentElement.parentElement?.classList.contains("photo"))prepare(img)
 img.dataset.photo=num;img.alt=photos[num][1]
 img.src=photoURL(num)
 if(img.complete)fit(img)
}
all('button[data-open] img,#scene').forEach(img=>show(img,+(img.closest('button').dataset.open||0)))

let slide=0,index=0,sequence=photos.map((_,i)=>i)
function step(n){view(sequence[(sequence.indexOf(index)+n+sequence.length)%sequence.length])}
const gallery=$('#gallery'),booking=$('#booking'),menu=$('#menu')

function view(n){index=(n+photos.length)%photos.length;show($('#full'),index);$('#caption').textContent=(sequence.indexOf(index)+1)+' / '+sequence.length+' · '+photos[index][1];if(!gallery.open)gallery.showModal();fit($('#full'));const preload=new Image();preload.src=photoURL(sequence[(sequence.indexOf(index)+1)%sequence.length])}
function swipe(el,cb){let x,y;el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};el.ontouchend=e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY))cb(Math.sign(dx))}}
swipe($('#stage'),step)
function toggle(v){if(!menu)return;$('nav').classList.toggle('show',v);menu.setAttribute('aria-expanded',v);menu.textContent=v?'×':'☰'}
if(menu)menu.onclick=()=>toggle(!$('nav').classList.contains('show'))
document.onclick=e=>{
 const b=e.target.closest('button')
 if(b!==menu)toggle(false)
 if(e.target.matches('dialog')&&e.target===gallery)gallery.close()
 if(!b)return
 const d=b.dataset
 if(b.matches('.close'))b.closest('dialog').close()
 if('open'in d){sequence='rooms'in d?[3,1,4,5,6,7,17,19,8,9,18]:b.closest('#tiles')?Array.from(all('#tiles button'),el=>+el.dataset.open):photos.map((_,i)=>i);view(+d.open)}
 if(d.p)move(+d.p)
 if(d.step)step(Number(d.step))
 if('book'in d)openRequest(d.book)
}
document.onkeydown=e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()};if(gallery.open&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)}
const groups={'Знакомство с домом':[13,1,12,2,16],'Спальни':[3,1,4],'Кухни и гостиные':[5,6,7,17,19],'Санузлы':[8,9,18],'Во дворе':[0,12,11,10,13,14,15],'Дом и горы':[16,2,15]}
if(menu){for(const [title,items] of Object.entries(groups)){
 let b=document.createElement('button');b.textContent=title;$('#filters').append(b)
 b.onclick=()=>{all('#filters button').forEach(f=>f.setAttribute('aria-pressed',f===b));all('#tiles button').forEach(t=>sizeWatch.unobserve(t));$('#tiles').replaceChildren();$('#tiles').dataset.count=items.length
 for(const n of items){let tile=document.createElement('button'),img=new Image();img.loading='lazy';tile.dataset.open=n;tile.append(img);$('#tiles').append(tile);show(img,n)}}
}
$('#filters button').click()}
const form=$('#request'),start=$('#start'),end=$('#end'),adults=$('#adults'),kids=$('#kids'),notes=$('#notes'),type=$('#type'),result=$('#result'),message=$('#message'),statusLine=$('#status'),drafts={}
function options(el,min,max,sel){el.replaceChildren();for(let i=min;i<=max;i++)el.add(new Option(i,i,false,i===sel))}
options(adults,1,12,2)
const ageMemory=[]
function ages(){const box=$('#ages');while(box.children.length>+kids.value){const k=box.children.length-1;ageMemory[k]=box.lastChild.querySelector('select').value;box.lastChild.remove()}
 while(box.children.length<+kids.value){let l=document.createElement('label'),s=document.createElement('select');l.textContent='Возраст ребёнка '+(box.children.length+1);options(s,0,17,-1);s.add(new Option('Лет','',true,true),0);s.required=true;s.value=ageMemory[box.children.length]??'';l.append(s);box.append(l)}}
options(kids,0,11,0)
const groupSize=()=>Number(adults.value)+Number(kids.value)
const needsConfirmation=()=>groupSize()>12
const requestLimit=14
function limit(){
 for(const opt of adults.options)opt.disabled=Number(opt.value)+Number(kids.value)>requestLimit
 for(const opt of kids.options)opt.disabled=Number(opt.value)+Number(adults.value)>requestLimit
 ages()
}
adults.onchange=kids.onchange=limit;limit()
let question='',poolDates=null,datesChosen=false
const from=$('#qfrom'),to=$('#qto'), stay=$('#stay'), quick=$('#quick'), custom={}
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date())
const next=d=>new Date(Date.parse(d+'T00:00:00Z')+86400000).toISOString().slice(0,10)
const fmt=v=>v.split('-').reverse().join('.')
start.value=today();end.value=next(start.value)
function dates(a,b){
 a.min=today()
 b.min=next(a.value||a.min)
 if(b.value<b.min)b.value=''
 b.setCustomValidity('')
 a.setCustomValidity('')
}
function floorFull(){return !question&&type.selectedIndex===1&&Number(adults.value)+Number(kids.value)>6}
function summary(){
 const overflow=floorFull()
 type.onchange()
 $('#guestHint').hidden=!!question||overflow||!needsConfirmation()
 const alert=$('#capacity')
 alert.hidden=!overflow
 type.setCustomValidity(overflow?'На этаже до 6 гостей. Выберите весь дом или измените число гостей.':'')
 $('#request button.btn').disabled=overflow
 const nights=(Date.parse(end.value)-Date.parse(start.value))/86400000
 $('#costHint').textContent=question?'Если пока не выбрали даты, оставьте оба поля пустыми.':(nights>0?'Ночей — '+nights+' · Гостей — '+(+adults.value + +kids.value):'Выберите даты поездки')
}
type.onchange=()=>$('#external').hidden=!!question||type.selectedIndex!==0||form.hidden||needsConfirmation()
form.addEventListener('change',summary)
$('#whole').onclick=()=>{type.selectedIndex=0;type.dispatchEvent(new Event('change',{bubbles:true}));type.focus()}
for(const el of [start,end])el.addEventListener('change',()=>{poolDates=null;datesChosen=true})
start.onchange=()=>{dates(start,end);summary()}
from.onchange=to.onchange=()=>dates(from,to)
function edit(){
 form.hidden=false;result.hidden=true;summary();updateChannels();booking.scrollTop=0
}
function openRequest(topic){
 question=topic;notes.setCustomValidity('');stay.hidden=stay.disabled=!!topic;quick.hidden=!topic;from.disabled=to.disabled=!topic
 if(topic){[from.value,to.value]=poolDates||(datesChosen&&start.value>=today()&&end.value>start.value?[start.value,end.value]:['','']);dates(from,to)}
 dates(start,end)
 $('#booking h3').textContent=topic?'Спросить о бассейне':'Бронирование'
 $('#notes').placeholder=topic?'Например, подогреваете ли вы бассейн зимой?':'Например, можно ли заехать в 13:00?'
 $('#topic').textContent=topic?'Ваш вопрос':'О чём ещё хотите спросить?'
 notes.value=drafts[topic]??topic
 notes.required=!!topic
 edit();booking.showModal();booking.scrollTop=0
}
quick.oninput=()=>{from.setCustomValidity('');to.setCustomValidity('');poolDates=[from.value,to.value]}
quick.onchange=()=>poolDates=[from.value,to.value]
notes.oninput=()=>{notes.setCustomValidity('');drafts[question]=notes.value}
$('#back').onclick=()=>{edit();(question?from:type).focus()}
const memo=()=>JSON.stringify([question,question?from.value:start.value,question?to.value:end.value,question?'':type.value,question?'':adults.value,question?'':Array.from(all('#ages select'),s=>s.value),notes.value])
const maxChat=$('.sendMax'),waChat=$('.sendWa'),maxUrl=maxChat.href,waUrl=waChat.href
function syncMessage(){
 $("#copy").hidden=true
 maxChat.querySelector('span').textContent='Скопировать и открыть MAX'
 maxChat.setAttribute('aria-label','Скопировать и открыть MAX')
 const valid=!!message.value.trim()
 $('#copy').disabled=!valid
 for(const link of [maxChat,waChat]){
  if(valid){
   link.href=link===maxChat?maxUrl:waUrl+'?text='+encodeURIComponent(message.value)
   link.removeAttribute('aria-disabled')
  }else{
   link.removeAttribute('href')
   link.setAttribute('aria-disabled','true')
  }
 }
 statusLine.textContent=valid?'В MAX вставьте скопированный текст в чат. В WhatsApp сообщение появится сразу.':'Введите сообщение.'
}
message.oninput=()=>{custom[memo()]=message.value;syncMessage()}
form.onsubmit=e=>{
 e.preventDefault()
 const a=question?from:start,b=question?to:end
 dates(a,b)
 if(question){
  if(!!a.value!==!!b.value)(a.value?b:a).setCustomValidity('Выберите заезд и выезд или оставьте оба поля пустыми.')
  if(!notes.value.trim())notes.setCustomValidity('Напишите, что хотите узнать о бассейне.')
  poolDates=[from.value,to.value]
 }
 summary();if(!form.reportValidity())return
 const values=Array.from(all('#ages select'),s=>s.value)
 if(!question&&e.submitter?.id==='ya'&&type.selectedIndex===0&&!needsConfirmation()){
  const url=new URL('https://travel.yandex.ru/hotels/krasnodar-krai/sirius-bai-guamka/')
  url.search=new URLSearchParams({adults:adults.value,checkinDate:a.value,checkoutDate:b.value,childrenAges:values.join(','),oneNightChecked:String(next(a.value)===b.value),roomCount:'1'})
  window.open(url.href,'_blank','noopener,noreferrer');return
 }
 const when=a.value?' Планируем поездку в Гуамку с '+fmt(a.value)+' по '+fmt(b.value)+'.':''
 const body=question?'':(' Хотим снять '+type.value.toLowerCase()+'. Взрослых — '+adults.value+(values.length?', детей — '+values.length+' ('+values.map(v=>v==='0'?'до года':v+' '+(v==='1'?'год':v>1&&v<5?'года':'лет')).join(', ')+')':'')+(needsConfirmation()?'. Подскажите, получится ли разместить нас всех на эти даты и сколько это будет стоить?':'. Подскажите, свободен ли '+(type.selectedIndex===0?'дом':'этаж')+' на эти даты и сколько будет стоить проживание?'))
 message.value=custom[memo()]||('Здравствуйте!'+when+body+' '+notes.value.trim()).trim()
 form.hidden=true;result.hidden=false;type.onchange();updateChannels();booking.scrollTop=0
 syncMessage();maxChat.focus({preventScroll:true})
}
async function copyDraft(){
 const text=message.value
 if(!text.trim())return false
 try{
  await navigator.clipboard.writeText(text)
  if(text!==message.value||!booking.open||result.hidden)return false
  statusLine.textContent='Текст скопирован. Вставьте его в чат в MAX.'
  return true
 }catch{
  $("#copy").hidden=false
  message.focus();message.select()
  statusLine.textContent='Скопируйте выделенный текст вручную, затем откройте MAX.'
  maxChat.querySelector('span').textContent='Открыть MAX'
  maxChat.setAttribute('aria-label','Открыть MAX')
  return false
 }
}
$('#copy').onclick=copyDraft
maxChat.onclick=async e=>{
 if(!message.value.trim()){e.preventDefault();return}
 if(maxChat.getAttribute('aria-label')==='Открыть MAX')return
 e.preventDefault()
 if(await copyDraft())window.location.assign(maxUrl)
}
booking.addEventListener('close',()=>{if(question)poolDates=[from.value,to.value]})

const channels=Array.from(all('#external .ways a'),a=>({a,base:a.href}))
function updateChannels(){
 const ci=start.value,co=end.value,n=adults.value
 const ages=Array.from(all('#ages select'),s=>s.value)
 const validDates=ci>=today()&&co>ci
 const complete=ages.length===Number(kids.value)&&ages.every(age=>age!=='')
 const large=Number(n)+Number(kids.value)>6
 $('#otherPlatforms').hidden=large
 $('#largeGroup').hidden=!large
 const ready=!large&&validDates&&complete&&!question&&type.selectedIndex===0&&!form.hidden
 $('#tripSummary').textContent=!validDates?'Укажите даты заезда и выезда.':!complete?'Выберите возраст каждого ребёнка.':
  fmt(ci)+' — '+fmt(co)+' · Взрослых — '+n+(ages.length?', детей — '+ages.length:'')
 for(const {a,base} of channels){
  if(!ready){a.removeAttribute('href');a.setAttribute('aria-disabled','true');continue}
  const url=new URL(base)
  url.search=new URLSearchParams(url.hostname==='ostrovok.ru'
   ?{dates:fmt(ci)+'-'+fmt(co),guests:n+(ages.length?'and'+ages.join('.'):'')}
   :{check_in:ci,check_out:co,'room[0]':n+'.'+ages.join('-')})
  a.href=url.href
  a.removeAttribute('aria-disabled')
 }
 return ready
}
for(const {a} of channels)a.addEventListener('click',e=>{
 if(!updateChannels()){e.preventDefault();form.reportValidity()}
})
form.addEventListener('input',updateChannels)
form.addEventListener('change',updateChannels)
booking.addEventListener('close',updateChannels)
updateChannels()

let chapter=0
function unfold(n){
 chapter=(n+4)%4
 all('.fold').forEach((f,i)=>{
 f.dataset.on=Number(chapter===i)
 f.querySelector('.tab7').setAttribute('aria-expanded',chapter===i)
 f.querySelector('.photo').inert=chapter!==i
 })
 $('.tracks span').textContent='0'+(chapter+1)
 $('.tracks b').style.transform='translateX('+chapter*100+'%)'
}
all('.tab7').forEach((el,k)=>el.onclick=()=>unfold(k))
all('.dial7 button').forEach((el,k)=>el.onclick=()=>unfold(chapter+(k?1:-1)))
swipe($('.folds'),d=>unfold(chapter+d))
unfold(0)
