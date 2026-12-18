const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const menu=$('#menu'),nav=$('nav')
function toggle(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?'×':'☰'}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const pics={



'022':['Сервировка стола в гостиной',2,0,0,1,.92],
'027':['Кино под открытым небом у бассейна',1,0,0,1,.96],
'056':['Летняя кухня в беседке',1,-.022,-.093,1.08,.94],
'059':['Вид из подвесного кресла на беседку',1,-.024,-.065,1.075,.94],
'005':['Спальня с бирюзовым изголовьем',3,.023,-.117,1.175,1.035],
'006':['Спальня с розовым изголовьем',3,.037,-.047,1.11,.94],
'008':['Спальня с зелёным изголовьем',3,-.004,-.074,1.065,.84],
'042':['Спальня с серым изголовьем',3,.101,-.31,1.18,1.02],
'031':['Зона отдыха в гостиной',2,.015,-.115,1.05,.96],
'004':['Кухня и обеденная зона',2,.004,-.099,1.08,.99],
'045':['Варочная панель и духовка',2,-.032,-.24,1.09,.94],
'040':['Ванная комната',2,.103,-.266,1.04,.91],

'043':['Крытая терраса',1,.029,-.092,1.06,.94],
'028':['Качели у бассейна',1,.001,-.13,1.035,.94],

'055':['Мангал в беседке',1,-.016,-.05,1.10,.98],

'057':['Солнечные блики на воде',1,0,0,1,.92]}
const url=id=>'img/'+id+'.webp?v=12',light=$('#light')
// Display renderer. Resample smaller originals once, before perspective correction.
// Local contrast is limited to prevent halos along windows, tiles and furniture.
const enlarged=new Map()
const finished=new Set('005 006 008 042 045 040 031 028 055 056 004 043 059 027'.split(' '))
function detail(img,id){
 if(finished.has(id))return
 const pool=['028','043','059'].includes(id)
 if(['057','022','027'].includes(id)||!img.naturalWidth||img.src.startsWith('blob:'))return
 if(!enlarged.has(id)){
  const ratio=img.naturalWidth>=900?1:2,w=img.naturalWidth*ratio,h=img.naturalHeight*ratio
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d',{willReadFrequently:true})
  if(!ctx)return
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,0,0,w,h)
  const data=ctx.getImageData(0,0,w,h),a=data.data,gray=new Uint8Array(w*h)
  for(let j=0,i=0;j<gray.length;j++,i+=4)gray[j]=(a[i]*54+a[i+1]*183+a[i+2]*19)>>8
  // Keep the sunlit ripples and reflections. Match the blue-green midtones only.
  if(pool){
   const [top,bottom]=({'028':[.418,.609],'043':[.486,.612],'059':[.48,.77]})[id]
   for(let y=Math.floor(h*top);y<h*bottom;y++)for(let x=0;x<w;x++){
    const i=4*(y*w+x),r=a[i],g=a[i+1],b=a[i+2],chroma=Math.min(g,b)-r
    if((id==='043'&&x<w*.65)||(id==='028'&&x<w*.24)||chroma<14||b<g-42)continue
    const mix=Math.min(1,(chroma-14)/38,(y/h-top)*60,(bottom-y/h)*60)
    const lum=.21*r+.72*g+.07*b
    const L=lum*.83+({'028':-8,'043':-24,'059':-1})[id]
    const C=Math.min(162,chroma*.58+67,L*1.17,(254-L)*3)
    a[i]+=mix*(L-.8*C-r);a[i+1]+=mix*(L+.2*C-g);a[i+2]+=mix*(L+.279*C-b)
   }
  }
  // Keep the material colours distinct. Soften blue window casts,
  // pull bright turf towards olive and retain grain in the timber.
  const outdoor=pics[id][1]===1
  const windows=['008','042','006','031'].includes(id)
  for(let i=0;i<a.length;i+=4){
    const r=a[i],g=a[i+1],b=a[i+2],Y=gray[i>>2]
    if(windows&&b>r+12&&b>g){
      const mix=Math.min(.64,(b-r-12)/108)
      a[i]+=(Y+5-r)*mix;a[i+1]+=(Y-g)*mix;a[i+2]+=(Y-b)*mix
    }else if(outdoor&&g>r+7&&g>b+3){
      const mix=Math.min(1,(g-r-7)/40,(g-b-3)/26)
      a[i]+=mix*(.12*(g-r)-5);a[i+1]-=mix*g*.14;a[i+2]+=mix*(g-b)*.13
    }else if(r>g&&g>b&&outdoor){
      const mix=Math.min(1,(r-b)/44)
      a[i]+=(Y*1.18-r)*mix*.36;a[i+1]+=(Y*.97-g)*mix*.36;a[i+2]+=(Y*.71-b)*mix*.36
    }
  }
  const strength=ratio===1?.36:(id==='042'||id==='043'?.83:.65)
  for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){
   const j=y*w+x,i=j*4,l=gray[j]
   const avg=(gray[j-3]+gray[j+3]+gray[j-w*3]+gray[j+w*3]+gray[j-w*2-2]+gray[j-w*2+2]+gray[j+w*2-2]+gray[j+w*2+2])/8
   const d=l-avg
   const v=Math.max(-10,Math.min(10,d*strength))*Math.min(1,Math.abs(d)/4)
   a[i]+=v;a[i+1]+=v;a[i+2]+=v
  }
  ctx.putImageData(data,0,0)
  enlarged.set(id,new Promise(resolve=>c.toBlob(blob=>resolve(blob?URL.createObjectURL(blob):null),'image/webp',.96)))
 }
 enlarged.get(id).then(src=>{if(src&&img.dataset.id===id&&img.isConnected&&img.src!==src)img.src=src})
}
// Per-view white balance, shadow recovery and highlight roll-off.
const tones={

 '022':[.985,1,1.024,.98,1.015], '027':[1,1,1,1,1],
 '056':[.99,1,1.05,.82,1.045], '059':[1.01,1,.995,.91,1.035],
 '005':[1.01,1,.99,.81,1.04], '006':[.99,1,1.06,.89,1.04],
 '008':[1,1.005,1.02,.92,1.035], '042':[1.05,1.005,.95,.77,1.055],
 '031':[1,1,1.01,.98,1.06], '004':[.995,1,1.015,.95,1.04],
 '045':[1,1,1.01,.96,1.04], '040':[1.02,1,1,.98,1.045],
  '043':[1,1.01,1.02,.92,1.05],
 '028':[1.035,1,.98,.95,1.04],
 '055':[.99,1,1.045,.76,1.02],
 '057':[.99,1,1.024,1.01,1.005]
}
const defs=document.createElementNS('http://www.w3.org/2000/svg','defs')
document.querySelector('svg').append(defs)
for(const [id,[r,g,b,gamma,contrast]] of Object.entries(tones)){
 const hero=['057','022','027'].includes(id),yard=pics[id][1]===1
 const sat=pics[id][5]*(hero?1:yard?1.06:1.04),lift=pics[id][4]
 const f=document.createElementNS(defs.namespaceURI,'filter')
 f.id='tone'+id; f.setAttribute('color-interpolation-filters','sRGB')
 const channels=[r,g,b].map((gain,c)=>{
   const table=Array.from({length:33},(_,n)=>{
     const x=n/32
     const v=(Math.pow(x,gamma)-.45)*contrast+.45
     const norm=v+(gain-1)*Math.sin(x*Math.PI)*.72+(lift-1)*x*(1-x)*.76
     if(hero)return Math.min(1,Math.max(0,norm)).toFixed(4)
     // Warm highlights above cool deep shadows, with a soft shoulder.
     const t=Math.max(0,Math.min(1,norm))
     const curve=t+.24*t*(1-t)*(2*t-1)
     const high=[.044,.009,-.032][c]*(yard?1.2:1)
     const low=[-.012,.001,.012][c]
     const color=(high*t+low*(1-t))*4*t*(1-t)
     return Math.max(.009,Math.min(.997,.014+curve*.97+color)).toFixed(4)
   })
   return '<feFunc'+'RGB'[c]+' type="table" tableValues="'+table.join(' ')+'"/>'
 }).join('')
 f.innerHTML='<feComponentTransfer>'+channels+'</feComponentTransfer><feColorMatrix type="saturate" values="'+sat+'"/>'
 defs.append(f)
}

// Camera roll and convergence are applied to the layout, leaving file pixels untouched.
function align(img){
 const frame=img.parentElement, id=img.dataset.id
 if(!img.naturalWidth||!id||(!frame.clientWidth&&frame.id!=='full'))return
 const [,,m,k,lum,sat]=pics[id], h=img.naturalHeight/img.naturalWidth
 if(id==='057'){
   // Keep the sun and its reflection in frame on a phone.
   img.style.cssText='inset:0;width:100%;height:100%;transform:none;object-fit:cover;object-position:40% 50%;filter:url(#tone057)'
   return
 }
 img.style.objectFit='fill'
 img.style.right=img.style.bottom='auto'
 const full=frame.id==='full'
 if(full){
   const w=Math.min(innerWidth*.94,innerHeight*.80/h, img.naturalWidth*1.25)
   frame.style.width=w+'px';frame.style.height=w*h+'px'
 }
 if(finished.has(id)){img.style.cssText='inset:0;width:100%;height:100%;transform:none;filter:none;object-fit:cover;object-position:center';return}
 const W=frame.clientWidth,H=frame.clientHeight
 let scale=Math.max(W,H/h)
 // Fit all four frame corners inside the projected photograph.
 for(const x of [-W/2,W/2])for(const y of [-H/2,H/2]){
   scale=Math.max(scale,k*y+2*Math.max(Math.abs(x+m*y),Math.abs(y-m*x)/h)/(1+m*m))
 }
 img.style.left='50%'

 scale+=3
 img.style.width=scale+'px';img.style.height=scale*h+'px';img.style.top='50%'
 img.style.transform='translate(-50%,-50%) matrix3d(1,'+m+',0,'+k*m/scale+', '+(-m)+',1,0,'+k/scale+', 0,0,1,0, 0,0,0,1)'
 img.style.filter='url(#tone'+id+')'
}
const resize=new ResizeObserver(entries=>entries.forEach(e=>{const img=e.target.querySelector('img');if(img)align(img)}))
function mount(img,id){
 img.parentElement.classList.toggle('finished',finished.has(id))
 img.alt=pics[id][0];img.dataset.id=id
 img.onload=()=>{align(img);try{detail(img,id)}catch{ /* Local-file viewers may disable canvas readback. */ }}
 img.src=url(id);resize.observe(img.parentElement)
 if(img.complete)align(img)
}
window.addEventListener('resize',()=>{if(light.open)align($('#full img'))})
let group=[],pos=0,slide=0
function show(i){pos=(i+group.length)%group.length;let id=group[pos],img=$('#light img');mount(img,id);$('#caption').textContent=(pos+1)+' / '+group.length;light.classList.toggle('solo',group.length===1)}
function tile(b){let id=b.dataset.pic;b.innerHTML='<span class="frame"><img loading="lazy"></span>';mount(b.querySelector('img'),id);b.onclick=()=>{group=Array.from(b.parentElement.querySelectorAll('button[data-pic]'),el=>el.dataset.pic);show(group.indexOf(id));light.showModal();align($('#full img'))}}
all('[data-pic]').forEach(tile)
const slides=['057','022']
function cover(i){slide=(i+slides.length)%slides.length;mount($('#cover'),slides[slide]);all('#steps button').forEach((b,j)=>b.setAttribute('aria-pressed',j===slide))}
slides.forEach((id,i)=>{let b=document.createElement('button');b.textContent='0'+(i+1);b.ariaLabel=pics[id][0];b.onclick=()=>cover(i);$('#steps').append(b)})
cover(0)
for(let [selector,fn] of [['.controls',d=>cover(slide+d)],['#light',d=>show(pos+d)]]){
 $(selector+' .prev').onclick=()=>fn(-1);$(selector+' .next').onclick=()=>fn(1)
 let node=selector==='#light'?light:$('#panorama'),start
 node.ontouchstart=e=>start=e.touches[0].clientX
 node.ontouchend=e=>{let dx=start-e.changedTouches[0].clientX;if(Math.abs(dx)>65)fn(Math.sign(dx))}
}
light.onkeydown=e=>{if(e.key==='ArrowRight')show(pos+1);if(e.key==='ArrowLeft')show(pos-1)}
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d&&(!d.matches(':hover')||d===light))d.close()}})
const arrive=$('#arrival'),leave=$('#departure'),people=$('#people'),request=$('#request'),form=$('#book')
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date()),add=(s,n)=>new Date(Date.parse(s)+86400000*n).toISOString().slice(0,10), pretty=s=>s?new Date(s).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'}):'Выбрать дату'
function sync(){
 const now=today(),start=arrive.value||now,short=start<=add(now,1)
 arrive.min=now
 leave.min=add(start,short?1:2)
 if(leave.value&&leave.value<leave.min)leave.value=''
 $('#inText').textContent=pretty(arrive.value);$('#outText').textContent=pretty(leave.value)
 const hint=$('#stay')
 hint.hidden=!arrive.value
 hint.textContent=short?'На одну ночь можно приехать за доплату, если дом свободен.':'Минимальный срок на эти даты — две ночи.'
}
arrive.onchange=leave.onchange=sync;sync()
const counts=[2,0,0],ages=[[],[],[]]
function guests(){
 const total=counts.reduce((a,b)=>a+b,0)
 all('#people > .row').forEach((row,i)=>{
  row.querySelector('b').textContent=counts[i]
  row.querySelectorAll('button').forEach((b,j)=>{
   b.disabled=j?total>=12:counts[i]<=(i===0?1:0)
   b.onclick=()=>{counts[i]+=j?1:-1;ages[i].length=counts[i];guests()}
  })
 })
 $('#ages').replaceChildren()
 for(const k of [1,2])for(let i=0;i<counts[k];i++){
  const label=document.createElement('label'),sel=document.createElement('select')
  label.className='row';label.textContent=(k===1?'Ребёнок ':'Малыш ')+(i+1)
  sel.add(new Option('Возраст',''))
  for(let j=k===1?3:0;j<(k===1?18:3);j++)sel.add(new Option(j?j+' '+(j===1?'год':j<5?'года':'лет'):'До года',j))
  sel.value=ages[k][i]??'';sel.onchange=()=>ages[k][i]=sel.value
  label.append(sel);$('#ages').append(label)
 }
 $('#guestText').textContent=counts[1]+counts[2]?total+(total<5?' гостя':' гостей'):counts[0]+(counts[0]===1?' взрослый':' взрослых')
}
guests();$('#guests').onclick=()=>people.showModal();$('.closePeople').onclick=()=>people.close()
function message(){
 const dates=[arrive,leave].map(el=>el.value.split('-').reverse().join('.')).join(' — ')
 let info=dates+'. Взрослых: '+counts[0]+'.'
 for(const k of [1,2])if(counts[k]){
  const list=Array.from(ages[k],a=>a===''||a===undefined?'возраст не указан':a==='0'?'до года':a+' '+(+a===1?'год':+a<5?'года':'лет'))
  info+=(k===1?' Детей 3–17 лет: ':' Детей до 3 лет: ')+counts[k]+(ages[k].some(Boolean)?' ('+list.join(', ')+')':'')+'.'
 }
 const single=leave.value===add(arrive.value,1)
 $('#summary').textContent=info+(single?' На одну ночь принимаем заявки накануне или в день приезда за доплату.':'')
 const msg=[$('#note').value.trim(),info,single?'Какая доплата за одну ночь?':'',$('#steam').checked?'Сколько стоит баня на дровах?':'',$('#movie').checked?'Будет ли доступен проектор для кино у бассейна на эти даты?':'',$('#pet').checked?'Хотим приехать с питомцем. Можно ли это согласовать?':''].filter(Boolean).join('\n')
 $('#preview').textContent=msg;
 $('#whatsapp').href='https://wa.me/79628681223?text='+encodeURIComponent(msg);
 $('#sms').href='sms:+79628681223'+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(msg);$('#status').textContent=''
}
form.onsubmit=e=>{e.preventDefault();sync();if(!form.reportValidity())return;message();request.showModal();request.scrollTop=0}
$('#note').oninput=$('#steam').onchange=$('#movie').onchange=$('#pet').onchange=message;$('.edit').onclick=()=>{request.close();form.scrollIntoView({block:'center'});arrive.focus({preventScroll:true})}
function selectForCopy(el){
 const range=document.createRange()
 range.selectNodeContents(el)
 getSelection().removeAllRanges()
 getSelection().addRange(range)
}
async function copy(el,success='Сообщение скопировано'){
 const status=$('#status'),value=el.textContent
 try{
  await navigator.clipboard.writeText(value)
 }catch{
  selectForCopy(el)
  let ok=false
  try{ok=document.execCommand('copy')}catch{}
  if(!ok){status.textContent='Скопируйте выделенный текст вручную.';return false}
  getSelection().removeAllRanges()
 }
 status.textContent=success
 return true
}
$('#copy').onclick=()=>copy($('#preview'))
$('#copyNumber').onclick=()=>copy($('#request .line'),'Номер скопирован')
$('#maxApp').onclick=e=>{
 const preview=$('#preview')
 selectForCopy(preview)
 let copied=false
 try{copied=document.execCommand('copy')}catch{}
 const hint='Заявка скопирована. Если MAX не открылся, запустите приложение вручную.'
 if(copied){
  getSelection().removeAllRanges()
  $('#status').textContent=hint
 }else{
  copy(preview,hint)
 }
}
$('#footerMax').addEventListener('click',()=>{
 const hint=$('#footerHint')
 hint.textContent='Если MAX не открылся, запустите приложение и найдите нас по номеру выше.'
 navigator.clipboard?.writeText('+79628681223').then(()=>{
   hint.textContent='Номер скопирован. Вставьте его в поиск в приложении MAX.'
 }).catch(()=>{})
})
