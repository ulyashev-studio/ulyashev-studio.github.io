(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],id=s=>document.getElementById(s);
const roomSources=JSON.parse(id('photoSizes')?.textContent||'null');
const toggleMenu=on=>{id('burger').setAttribute('aria-expanded',on);id('menu').classList.toggle('open',on)};
id('burger').onclick=()=>toggleMenu(!id('menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))toggleMenu(false);if(!e.target.closest('.guests')&&!id('ages').contains(document.activeElement))popover(false)});
const light=id('light'),dialog=id('contact');
for(const el of [light,dialog]){
 el.querySelector('.close').onclick=()=>el.close();
 el.addEventListener('click',e=>{if(e.target===el&&(el===light||e.clientX<el.getBoundingClientRect().left||e.clientX>el.getBoundingClientRect().right||e.clientY<el.getBoundingClientRect().top||e.clientY>el.getBoundingClientRect().bottom))el.close()})
}
for(const el of all('img[data-first],img[src*="./assets/"]'))el.dataset.photo=el.dataset.first||el.src.split('/').pop().split('.')[0];
const reviews=all('#reviews figure');
let index=0;
function review(delta){
 index=(index+delta+reviews.length)%reviews.length;
 reviews.forEach((f,i)=>f.hidden=i!==index);
 $('.review-nav span').textContent=(index+1)+' из '+reviews.length;
}
all('.review-nav button').forEach((el,i)=>el.onclick=()=>review(i?1:-1));
swipe(id('reviews'),review);
let active;
function swipe(el,move){
 let x,y;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1)},{passive:true})
}
for(const box of all('.gallery')){
 const pics=box.dataset.ids.split(','),titles=box.dataset.alt.split('|'),img=box.querySelector('img'),dots=(box.closest('.album')||box).querySelectorAll('.dots button,.thumbs button'),label=box.querySelector('small');
 let pos=0;
 const room=box.closest('article');
 const zoom=box.querySelector('.zoom'),tiles=[...box.querySelectorAll('[data-detail]')];
 const shade=room?new Image():null;
 if(room){shade.alt='';shade.className='soft-edge';shade.hidden=true;zoom.after(shade)}
 function frame(){
  const portrait=['153','149','19','140','81','59','27','29','35','49','72','77','78','79','18','17'].includes(pics[pos]);
  zoom.classList.toggle('portrait',portrait);shade.hidden=!portrait;
  zoom.setAttribute('aria-label','Увеличить — '+titles[pos]);
  if(portrait){shade.sizes=img.sizes; if(img.srcset)shade.srcset=img.srcset;shade.src=img.src}
 }
 if(room)frame();
 function move(delta){
  pos=(pos+delta+pics.length)%pics.length;
  const pic=pics[pos],desc=titles[pos]||titles[0],counter=(pos+1)+' / '+pics.length;
  const img=tiles.length?tiles[pos].querySelector('img'):box.querySelector('.zoom img');
  if(!tiles.length){
   if(roomSources)img.srcset=roomSources[pic];
   img.src=window.photos?.[pic]||'./assets/'+pic+'.webp';
  }
  img.dataset.photo=pic;img.alt=desc;

  if(room)frame();
  if(label)label.textContent=counter;
  dots.forEach((b,i)=>b.setAttribute('aria-pressed',i===pos));
  if(light.open&&active===move){
   const full=light.querySelector('img');full.src=img.src;full.dataset.photo=pic;full.alt=desc;
   light.querySelector('p').textContent=box.closest('#animals')?counter:pics.length===1?desc:desc+' · '+counter;
  }
 }
 if(label){box.querySelector('.prev').onclick=()=>move(-1);box.querySelector('.next').onclick=()=>move(1)}
 dots.forEach((b,i)=>b.onclick=()=>move(i-pos));
 const openAt=i=>{active=move;light.classList.toggle('single',pics.length===1);light.showModal();move(i-pos)};
 if(tiles.length){tiles.forEach((b,i)=>b.onclick=()=>openAt(i));continue}
 zoom.onclick=()=>openAt(pos);
 box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)});
 swipe(box,move);
}
light.querySelector('.prev').onclick=()=>active(-1);light.querySelector('.next').onclick=()=>active(1);
swipe(light,n=>active(n));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){popover(false);toggleMenu(false)}
 if(!light.open)return;
 if(e.key==='ArrowLeft')active(-1);if(e.key==='ArrowRight')active(1)
});
const cards=all('article'),filters=all('.filters button'),more=id('more');
function filter(group,expanded){
 filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===group));
 cards.forEach((card,i)=>card.hidden=group?+card.dataset.group!==group:!expanded&&i>2);
 more.hidden=!!group||expanded;
}
filters.forEach((b,i)=>b.onclick=()=>filter(i,true));
more.onclick=()=>{filter(0,true);cards[3].querySelector('.zoom').focus()};
const start=id('start'),end=id('end'),err=id('error'),counts=id('counts'),draft=id('draft');
const pad=n=>String(n).padStart(2,'0'),local=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const day=s=>Date.parse(s+'T00:00:00Z'),next=s=>new Date(day(s)+86400000).toISOString().slice(0,10),pretty=s=>s.split('-').reverse().join('.');
function plural(n,a,b,c){return n+' '+(n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c)}
let adults=2,children=0;const ages=[];
let key='booking',selection='';
const roomButtons=all('[data-room]');
const maxCapacity=Math.max(...roomButtons.map(b=>Number(b.dataset.cap)));
function groupMode(b=roomButtons.find(b=>b.dataset.room===selection)){
 const n=adults+children;
 return n>Number(b?.dataset.cap??maxCapacity)?'multi':'';
}
const services=all('a[data-platform]').map(a=>[a,a.href]);
function syncBooking(){
 const mode=groupMode();
 const count=adults+children;
 id('houseHint').hidden=count<=4||count>maxCapacity;
 for(const b of roomButtons)b.textContent=groupMode(b)?'Подобрать несколько номеров':'Узнать цену на мои даты';
 const note=count>maxCapacity?'В отдельном доме до 9 мест. Напишите хозяевам, чтобы подобрать несколько вариантов для вашей компании.':'В выбранном номере не хватит мест. Можно выбрать другой вариант или попросить хозяев подобрать несколько номеров.';
 id('footerServices').hidden=!!mode;
 id('groupFooter').hidden=!mode;
 id('groupFooter').textContent=id('groupNote').textContent=mode?note:'';
 const from=start.value,to=end.value,kids=ages.slice(0,children);
 const dates=from>=local()&&to>from;
 const valid=dates&&kids.filter(Boolean).length===children;
 const summary=valid?pretty(from)+' – '+pretty(to)+' · '+guests():dates?'Укажите возраст детей':'Укажите даты поездки';
 id('travelSummary').textContent=id('footerDates').textContent=summary;
 const params=[
  {checkinDate:from,checkoutDate:to,adults,roomCount:1,...(children?{childrenAges:kids.join(',')}:{})},
  {dates:pretty(from)+'-'+pretty(to),guests:adults+(children?'and'+kids.join('.'):'')},
  {checkIn:from,checkOut:to,Dlts:adults,cityOrRegionId:193744000,hotelId:6071248876000,...(children?{Children:kids.join(',')}:{})},
  {check_in:from,check_out:to,'room[0]':adults+'.'+kids.join('-')}
 ];
 for(const [a,base] of services){
  const u=new URL(base);
  u.search=new URLSearchParams(params[a.dataset.platform]).toString();
  if(mode)a.removeAttribute('href');else a.href=valid?u.href:'#dates';
 }
}
for(const [a] of services)a.onclick=e=>{if(!validate()){e.preventDefault();e.stopPropagation()}};
function guests(){
 const a=plural(adults,'взрослый','взрослых','взрослых');
 return children?a+', '+plural(children,'ребёнок','ребёнка','детей'):a
}
function popover(show){counts.hidden=!show;quick();id('people').setAttribute('aria-expanded',show)}
id('people').onclick=()=>popover(counts.hidden);
id('done').onclick=()=>{popover(false);id('people').focus()};
function updateGuests(){
 id('summary').textContent=guests();
 all('.counter output').forEach((el,i)=>el.textContent=i?children:adults);
 all('[data-step]').forEach(b=>{const kids=+b.dataset.kind,v=(kids?children:adults)+Number(b.dataset.step);b.disabled=v<(kids?0:1)||v>(kids?12:30)});
 const box=id('ages');box.replaceChildren();
 for(let i=0;i<children;i++){
 const l=document.createElement('label'),s=document.createElement('select');l.textContent='Ребёнок '+(i+1);
 s.add(new Option('Возраст',''));for(let a=0;a<18;a++)s.add(new Option(a?plural(a,'год','года','лет'):'До года',a));
 s.value=ages[i]??'';s.onchange=()=>{ages[i]=s.value;syncBooking();err.textContent=''};l.append(s);box.append(l)
 }
 syncBooking();
}
all('[data-step]').forEach(b=>b.onclick=()=>{if(+b.dataset.kind){children+=+b.dataset.step;ages.splice(children)}else adults+=+b.dataset.step;updateGuests();err.textContent=''});
function setDates(){
 syncBooking();start.min=local();end.min=start.value?next(start.value):next(start.min);
 const days=(day(end.value)-day(start.value))/86400000;
 id('nights').textContent=days>0?plural(days,'ночь','ночи','ночей'):'Выберите даты';
 err.textContent='';
}
start.value=local();end.value=next(start.value);setDates();updateGuests();
start.onchange=()=>{if(start.value&&end.value<=start.value)end.value=next(start.value);setDates()};
end.onchange=setDates;
function validate(){
 setDates();
 let bad=!start.value||start.value<local()?start:!end.value||end.value<=start.value?end:null;
 if(bad){err.textContent=bad===start?'Укажите дату заезда не раньше сегодняшнего дня.':'Выезд должен быть позже заезда.';bad.focus();id('dates').scrollIntoView({block:'center'});return false}
 const missing=all('#ages select').find(s=>!s.value);
 if(missing){err.textContent='Выберите возраст каждого ребёнка.';popover(true);missing.focus();return false}
 return true
}
const phone=id('tel').getAttribute('href').replace('tel:+',''),messages=new Map();

let defaultQuestion='',trip='',returnTopic='booking',baseTrip='',draftKey='',lastContext='',resumePet=false;
let bathTrip='';
const pet=id('pet'),species=id('petType'),bathDay=id('bathDay'),bathTime=id('bathTime');

function context(){
 return JSON.stringify([key,key==='booking'?selection:'',key==='booking'&&pet.checked]);
}
function snapshot(){
 return {from:start.value,to:end.value,group:JSON.stringify([adults,ages.slice(0,children)]),
 day:key==='баня'?bathDay.value:'',time:key==='баня'?bathTime.value:'',
 animal:key==='booking'&&pet.checked?species.value.trim():''};
}
function restoreDraft(){
 const nextKey=context();
 if(nextKey===draftKey)return;
 const saved=messages.get(nextKey);
 const previous=messages.get(lastContext);
 const switched=lastContext&&previous?.text.trim()&&previous.text!==defaultQuestion&&lastContext!==nextKey&&JSON.parse(lastContext)[0]===key;
 id('newTrip').hidden=!switched;
 draftKey=lastContext=nextKey;
 const entry=saved?.text.trim()?saved:{text:defaultQuestion,origin:snapshot()};
 messages.set(draftKey,entry);
 draft.value=entry.text;
}
const normalize=s=>s.toLowerCase().replaceAll('ё','е');
const months=['янв','фев','мар','апр','ма','июн','июл','авг','сен','окт','ноя','дек'];
function mentionsDate(text,date,current){
 if(!date)return false;
 const [,m,d]=date.split('-').map(Number);
 const month=m===5?'ма[яй]':months[m-1]+'[а-я]*';
 const changedDay=!current||Number(current.slice(-2))!==d;
 if(text.includes(date))return true;
 if(current&&date.slice(5)===current.slice(5))return text.includes(pretty(date));
 return new RegExp('(?:^|[^0-9])0?'+d+'(?:[./-]0?'+m+'(?![0-9])|\\s*'+month+')').test(text)
 ||changedDay&&new RegExp('(?:^|[^0-9])0?'+d+'(?:[- ]?(?:го|е)(?![а-я])|\\s*(?:по|до|[-–—])\\s*\\d)|(?:^|\\s)(?:заезд|выезд|приедем|с|по|на)\\s+0?'+d+'(?=$|[ ,.!?](?!\\d))(?!\\s*(?:янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек|час))').test(text);
}
function mentionsTime(text,time){
 if(!time)return false;
 const [h,m]=time.split(':').map(Number);
 return new RegExp('(?:^|[^0-9])0?'+h+'(?:[:.ч]\\s*'+pad(m)+'(?![0-9])|\\s*час)').test(text)
 ||new RegExp('(?:^|\\s)(?:в|к|на|после|до)\\s+0?'+h+'(?![0-9]|[:.]\\d)').test(text)
}
function conflict(){
 const before=messages.get(draftKey)?.origin,now=snapshot(),text=normalize(draft.value);
 if(!before||!text.trim()||draft.value===defaultQuestion)return '';
 const dates=['from','to','day'];
 if(dates.some(k=>before[k]!==now[k]&&mentionsDate(text,before[k],now[k])))
  return 'В вопросе осталась прежняя дата. Исправьте её или уберите из текста.';
 if(before.time!==now.time&&mentionsTime(text,before.time))
  return 'В вопросе осталось прежнее время бани. Исправьте его или уберите из текста.';
 if(before.group!==now.group&&/(?:нас|будем|едем|всего)\s+(?:\d|двое|трое|четверо|пятеро|шестеро|вдвоем|втроем)|\d+\s*(?:взросл|дет|реб|чел|гост|лет|год)/.test(text)){
  const [a,kids]=JSON.parse(before.group);
  const oldWords=['','один','двое|вдвоем','трое|втроем','четверо|вчетвером','пятеро','шестеро','семеро','восьмеро','девятеро','десятеро'];
  const total=a+kids.length;
  if((total!==adults+children&&new RegExp('(?:нас|будем|едем|всего)\\s+(?:'+total+'(?!\\d)|'+(oldWords[total]||'(?!)')+')|(?:^|\\D)'+total+'\\s*(?:чел|гост)').test(text))||
   (a!==adults&&new RegExp('(?:^|\\D)'+a+'\\s*взросл').test(text))||
   (kids.length!==children&&new RegExp('(?:^|\\D)'+kids.length+'\\s*(?:дет|реб)').test(text))||
   kids.some(age=>!ages.includes(age)&&new RegExp('(?:^|\\D)'+age+'\\s*(?:лет|год)').test(text)))
   return 'Состав гостей изменился. Уберите прежнее количество гостей или возраст из вопроса.';
 }
 if(before.animal&&normalize(before.animal)!==normalize(now.animal)){
  const words=s=>normalize(s).match(/[а-яa-z]{3,}|\d+/g)||[];
  const stem=w=>w.replace(/(?:ом|ем|ой|ами|ов|а|у|ы|и|е|я|ю)$/,'');
  const current=words(now.animal).map(stem),body=words(text).map(stem);
  if(words(before.animal).map(stem).some(w=>!current.includes(w)&&body.includes(w)))
   return 'В вопросе остались прежние данные питомца. Обновите текст или уберите повтор.';
 }
 return '';
}

function refresh(){
 const warning=conflict();
 id('reviewDraft').hidden=id('restoreQuestion').hidden=!warning;
 id('reviewDraft').textContent=warning;
 draft.setAttribute('aria-invalid',String(!!warning));
 trip=baseTrip;
 const withPet=key==='booking'&&pet.checked;
 id('removePet').hidden=id('petInfo').hidden=id('petNote').hidden=!withPet;
 if(withPet)trip+=' Приедем с питомцем'+(species.value.trim()?' ('+species.value.trim()+')':'')+'. Можно ли его разместить и сколько это стоит?';
 const invalid=key==='баня'&&(!bathDay.validity.valid||!bathTime.validity.valid);
 if(key==='баня'&&!invalid&&(bathDay.value||bathTime.value))trip+=' Удобно'+(bathDay.value?' '+pretty(bathDay.value):'')+(bathTime.value?' в '+bathTime.value:'')+'.';
 id('travelSummary').textContent=trip;
 links();
 if(invalid)id('status').textContent='Выберите день в пределах поездки и проверьте время.';
}
for(const input of [pet,species,bathDay,bathTime])input.oninput=()=>{
 if(input===pet&&pet.checked&&draft.value.trim()&&draft.value!==defaultQuestion&&(!messages.has(context())||messages.get(context()).origin.from!==start.value||messages.get(context()).origin.to!==end.value)){
  messages.set(context(),{text:draft.value,origin:{...messages.get(draftKey).origin,animal:species.value.trim()}});
 }
 restoreDraft();
 refresh()
};
for(const input of [species,bathDay,bathTime])input.onchange=()=>{
 const entry=messages.get(draftKey);
 if(entry&&!conflict())entry.origin=snapshot();
 refresh()
};
id('removePet').onclick=()=>{pet.checked=false;pet.oninput();pet.focus()};
id('askPet').onclick=()=>{openDraft('booking',undefined,true);if(dialog.open)species.focus()};
id('copyRoom').onclick=async()=>{
 try{await navigator.clipboard.writeText(id('matchRoom').textContent);id('copyRoom').textContent='Скопировано'}
 catch{const range=document.createRange(),sel=window.getSelection();range.selectNodeContents(id('matchRoom'));sel.removeAllRanges();sel.addRange(range);id('copyRoom').textContent='Выделено для копирования'}
};
const continueBtn=$('.bar > .btn');
const message=()=>!conflict()&&draft.value.trim()&&(key!=='баня'||(bathDay.validity.valid&&bathTime.validity.valid))?['Здравствуйте!',trip,draft.value.trim()].join('\n'):'';
function links(){
 id('manualMax').hidden=true;id('fullText').hidden=true;
 const text=message(),msg=encodeURIComponent(text);
 for(const [name,url] of [['wa','https://wa.me/'+phone+'?text='+msg],['tg','https://t.me/+'+phone+'?text='+msg],['max','https://web.max.ru/']]){
 const a=id(name);if(text)a.href=url;else a.removeAttribute('href');a.setAttribute('aria-disabled',!text)
 }
 id('copy').disabled=!text;id('status').textContent=text||conflict()?'':'Введите сообщение.'
}
function openDraft(topic='booking',room,includePet=false){
 popover(false);const booking=topic==='booking';
 key=topic;if(room!==undefined)selection=room;
 id('chosen').hidden=!selection;id('picked').textContent=selection;
 if(!validate()){resumePet=includePet;resume(topic);return}
 pet.checked=includePet;

 resumePet=false;
 resume('booking');
 const extra=children&&ages.slice(0,children).filter(Boolean).length===children?' ('+ages.slice(0,children).map(a=>a==='0'?'до года':plural(+a,'год','года','лет')).join(', ')+')':'';
 const mode=groupMode();
 let wish=selection?' Интересует вариант «'+selection+'».':'';
 if(mode==='multi')wish=(selection?' Нам понравился вариант «'+selection+'».':'')+(adults+children>maxCapacity?' Подберите, пожалуйста, несколько номеров для нашей компании.':' Подберите, пожалуйста, несколько номеров или отдельный дом для всей компании.');
 else if(!selection&&adults+children>4)wish+=' Интересует дом с двумя спальнями.';
 if(!mode&&(selection.startsWith('Дом с двумя')||adults+children>4))wish+=' Как распределены кровати по спальням и где находятся санузлы?';
 else if(selection&&!mode&&/Семейный|семейный|Четырёхместный/.test(selection))wish+=' Какие спальные места будут готовы для нашей компании? На каком этаже номер и есть ли свой санузел?'
 else if(selection&&!mode)wish+=' Подскажите, на каком этаже номер, какие будут кровати'+(selection.includes('с собственной ванной')?'?':' и есть ли свой санузел?');
 baseTrip='С '+pretty(start.value)+' по '+pretty(end.value)+', '+guests()+extra+'.'+(booking?wish:'');
 const requests={
 booking:'Есть ли свободные места на эти даты? Сколько стоит проживание за весь срок и входит ли завтрак?',
 'баня':'Хотим заказать русскую баню. Есть ли свободное время для нашей компании? Сколько человек помещается в парной, сколько стоит час и на сколько часов минимум можно забронировать баню?',
 'беседка':'Хотим провести вечер в беседке. Хватит ли мест для нашей компании? Как забронировать беседку и мангал, сколько это стоит и что взять с собой?',
 };
 id('pets').hidden=!booking;
 id('bathOptions').hidden=topic!=='баня';
 const visit=JSON.stringify([start.value,end.value,adults,ages.slice(0,children)]);
 if(bathTrip!==visit){bathDay.value='';bathTime.value='';bathTrip=visit}
 bathDay.min=start.value;bathDay.max=end.value;
 if(bathDay.value&&(bathDay.value<start.value||bathDay.value>end.value)){bathDay.value='';bathTime.value=''}
 id('roomReminder').hidden=!selection||!!mode;
 const target=roomButtons.find(b=>b.dataset.room===selection);
 id('matchRoom').textContent=target?.dataset.platformRoom||selection;
 id('copyRoom').textContent='Скопировать название';
 defaultQuestion=requests[topic];draftKey='';restoreDraft();
 refresh();
 id('dtitle').textContent=booking?'Узнать стоимость':topic==='баня'?'Спросить о бане':'Беседка и мангал';
 id('notice').hidden=!booking;
 id('alternatives').hidden=!booking||!!mode;
 id('groupNote').hidden=!booking||!mode;
 dialog.showModal();dialog.scrollTop=0
}
function resume(topic){
 returnTopic=topic;
 continueBtn.textContent=({баня:'К вопросу о бане',беседка:'К вопросу о беседке'})[topic]||'Узнать стоимость'
}
id('restoreQuestion').onclick=()=>{draft.value=defaultQuestion;draft.oninput();draft.focus()};
draft.oninput=()=>{const origin=conflict()?messages.get(draftKey).origin:snapshot();messages.set(draftKey,{text:draft.value,origin});id('newTrip').hidden=true;refresh()};
all('[data-book]').forEach(b=>b.onclick=()=>{openDraft('booking')});
all('[data-room]').forEach(b=>b.onclick=()=>openDraft('booking',b.dataset.room));
all('[data-topic]').forEach(b=>b.onclick=()=>openDraft(b.dataset.topic));
id('resetRoom').onclick=()=>{selection='';id('chosen').hidden=true;syncBooking()};
id('change').onclick=()=>{resumePet=key==='booking'&&pet.checked;resume(key);dialog.close();id('dates').scrollIntoView({block:'center'});start.focus({preventScroll:true})};
continueBtn.onclick=()=>openDraft(returnTopic,undefined,resumePet);
function selectFull(){
 const field=id('fullText');field.value=message();field.hidden=false;field.focus();field.select()
}
async function copy(number){
 const value=number?'+'+phone:message();if(!value)return;
 try{await navigator.clipboard.writeText(value);id('status').textContent=number?'Номер скопирован':'Сообщение скопировано'}
 catch{
 if(number){const r=document.createRange(),sel=window.getSelection();r.selectNodeContents(id('tel'));sel.removeAllRanges();sel.addRange(r)}else{selectFull()}
 id('manualMax').hidden=false;id('status').textContent='Текст выделен. Выберите «Копировать» на устройстве.'
 }
}
id('max').onclick=e=>{
 if(!message()){e.preventDefault();return}
 e.preventDefault();
 if(navigator.clipboard?.writeText){
 const original=message();copy(false).then(()=>{if(message()===original&&dialog.open){id('manualMax').hidden=false;if(id('fullText').hidden)id('manualMax').focus()}});return
 }
 selectFull();
 try{if(document.execCommand('copy')){id('status').textContent='Сообщение скопировано';id('manualMax').hidden=false;id('manualMax').focus();return}}catch{}
 e.preventDefault();id('status').textContent='Текст выделен. Скопируйте его и откройте MAX.';id('manualMax').hidden=false
};
id('showMap').onclick=()=>{
 const el=id('mapFrame');if(!el.hasAttribute('src'))el.src=el.dataset.url;
 el.hidden=!el.hidden;id('showMap').setAttribute('aria-expanded',String(!el.hidden));
 id('showMap').textContent=el.hidden?'Показать карту':'Скрыть карту'
};
function quick(){
 id('quick').hidden=window.scrollY<window.innerHeight*.8||id('contacts').getBoundingClientRect().top<window.innerHeight||!counts.hidden
}
window.addEventListener('scroll',quick,{passive:true});window.addEventListener('resize',quick);quick();
id('copy').onclick=()=>copy(false);id('copyPhone').onclick=()=>copy(true)
})();

