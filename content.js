const preview=new URLSearchParams(location.search).has('preview')&&parent!==window;
const API_URL=((window.CHAM_CONFIG&&window.CHAM_CONFIG.API_URL)||'').trim();
const L10N_C=window.CHAM_I18N;
const trC=(key,fallback)=>L10N_C?L10N_C.t(key):(fallback==null?key:fallback);
const trDataC=(kind,value)=>L10N_C?L10N_C.data(kind,value):value;
const formatPrice=n=>L10N_C?L10N_C.formatPrice(n):Number(n).toLocaleString('ko-KR')+'원';
const sections=['hours','staff','news','fees'];
const sectionTitles={hours:'진료시간',staff:'의료진 소개',news:'공지사항',fees:'비급여 진료비'};
let currentData,showInPreview=false,lastFocus,popupDismissed=false,popupDay='';
function renderPublic(data,focus){
 currentData=data;showInPreview=focus==="popups";window.CHAM_HAS_LIVE=true;
 if(preview)lastFocus=focus;
 const gallery=one('.photos');
 slides.length=labels.length=0;
 gallery.replaceChildren();
 data.photos.forEach(({title,photo},i)=>{
  const shown=trDataC('photos',title)||'';
  const img=make('img');img.alt=shown;img.src=photo||"lobby.webp";gallery.append(img);slides.push(img);
  const space=i===1?trC('gallery.title1','The Lounge'):i===2?trC('gallery.title2','Consultation'):i===0?'':trC('gallery.spaceOther','Our Space');
  labels.push([space,shown]);
  if(i===1||i===2){const target=one(i===1?'#about img':'#care img');target.src=photo;target.alt=shown}
 });
 gallery.style.backgroundImage='none';
 one('#total').textContent=String(slides.length).padStart(2,'0');
 one('.meter i').style.width=100/slides.length+'%';
 index=focus==='photos'?0:Math.min(index,slides.length-1);turn(0);
 one('#extra').replaceChildren();one('#more').replaceChildren();
 one('#quickHours').hidden=!data.hours.some(r=>r.time);
 one('.hours').textContent=data.hours.some(r=>r.time)
  ?trC('visit.hoursParking','주차 문의는 대표번호로 연락해 주세요.')
  :trC('visit.hoursPending','진료시간과 주차 안내는 확정 후 게시합니다.');
 for(const key of sections){
  const title=trC('sections.'+key,sectionTitles[key]);
  const rows=data[key].filter(r=>key==='hours'?r.time.trim():true);
  if(!rows.length)continue;
  const section=make('section','','info');section.id=key;section.append(make('h2',title));
  const a=make('a',title);a.href='#'+key;one('#more').append(a);
  const list=make('div','','infoList');section.append(list);one('#extra').append(section);
  if(key==='news')rows.sort((a,b)=>b.date.localeCompare(a.date));
  for(const r of rows){
   const row=make(key==='news'?'details':'article');list.append(row);
   if(key==='hours')row.append(make('strong',trDataC('days',r.day)),make('span',trDataC('times',r.time)));
   if(key==='staff'){
    if(r.photo){const img=make('img');img.src=r.photo;img.alt=r.name;row.append(img)}
    const bio=make('div');bio.append(make('small',trDataC('roles',r.role)),make('h3',r.name),make('p',r.bio));row.append(bio)
   }
   if(key==='news'){const summary=make('summary',r.title);summary.prepend(make('small',r.date+'  '));row.append(summary,make('p',r.body))}
   if(key==='fees'){const item=make('div',trDataC('fees',r.item));item.append(make('small',trDataC('notes',r.note)));row.append(item,make('strong',formatPrice(r.price)))}
  }
 }
 if(focus){
  const target=document.getElementById(focus);
  const y=target?target.getBoundingClientRect().top+scrollY-75:0;
  window.scrollTo({top:y,behavior:'instant'});
 }
 showPopup();
}
function showPopup(){
 one('#closure')?.remove();
 const day=today();
 if(popupDay!==day){popupDay=day;popupDismissed=false}
 if(popupDismissed)return;
 const active=currentData.popups.filter(r=>r.active&&(preview||r.start<=day&&day<=r.end));
 if(!active.length||preview&&!showInPreview)return;
 const dialog=make('dialog');dialog.id='closure';dialog.setAttribute('aria-label',trC('closure.aria','휴진 안내'));
 dialog.append(make('small',trC('brand.alt','광안참이비인후과의원')));
 for(const r of active)dialog.append(make("h2",r.title),make("p",r.body));
 const close=make('button',trC('common.close','닫기'),'book');close.onclick=()=>{popupDismissed=true;dialog.close()};dialog.append(close);document.body.append(dialog);dialog.showModal();
}
if(L10N_C)L10N_C.onChange(()=>{if(currentData)renderPublic(currentData,preview?lastFocus:undefined)});
if(preview){
 one('#manageLink').hidden=true;
 window.addEventListener('message',e=>{
  if(e.source===parent&&e.origin===location.origin&&e.data?.type==='photo')turn(e.data.photo-index);
  if(e.source===parent&&e.origin===location.origin&&e.data?.type==='draft')renderPublic(e.data.value,e.data.focus)
 });
 parent.postMessage({type:'ready'},'*')
}else{
 let day=today();
 if(API_URL){
  fetch(API_URL+(API_URL.includes('?')?'&':'?')+'action=live',{cache:'no-store',redirect:'follow'})
   .then(r=>r.ok?r.json():null)
   .then(v=>{if(v&&!v.error&&Array.isArray(v.hours)&&Array.isArray(v.photos)&&v.photos.length)renderPublic(v)})
   .catch(()=>{});
 }
 setInterval(()=>{if(currentData&&today()!==day){day=today();popupDismissed=false;showPopup()}},15000)
}
