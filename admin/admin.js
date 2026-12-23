const $=q=>document.querySelector(q), frame=$('iframe'), screenPanel=$('#screen');
const API=((window.CHAM_CONFIG&&window.CHAM_CONFIG.API_URL)||'').trim();
const demo=!API;
const PW_KEY='cham_admin_pw';
let pw=sessionStorage.getItem(PW_KEY)||'';
const config={
 hours:['진료시간','시간을 비워 두면 표시되지 않습니다. 휴진일은 ‘휴진’으로 입력하세요.',{day:'요일 · 구분',time:'진료시간'}],
 staff:['의료진','성함과 직책, 주요 경력을 등록하세요. 사진은 선택 사항입니다.',{name:'성함',role:'직책 · 진료 분야',bio:'주요 경력 및 소개',photo:'프로필 사진'}],
 photos:['병원 사진','첫 세 장은 외관, 대기실, 진료실에 사용됩니다. 추가한 사진은 첫 화면에서 순서대로 보입니다.',{title:'사진 설명',photo:'사진 선택'}],
 news:['공지사항','홈페이지에 반영하면 작성일이 최신인 순서로 표시됩니다.',{title:'공지 제목',date:'작성일',body:'공지 내용'}],
 popups:['휴진 팝업','한국 시간 기준으로 게시 시작일 0시부터 종료일 자정 직전까지 표시됩니다. 휴진 날짜는 본문에도 적어 주세요. 미리보기는 날짜와 관계없이 사용 중인 팝업을 보여 줍니다.',{active:'팝업 사용',title:'제목',start:'게시 시작일',end:'게시 종료일',body:'휴진 및 정상 진료 안내'}],
 fees:['비급여 가격','금액은 원 단위로 입력하세요. 횟수나 단위는 비고에 적을 수 있습니다.',{item:'항목명',price:'금액 (원)',note:'비고'}]
};
let data,rev='',key='hours',dirty=false,busy=false,ready=false,delay,focusKey='hours';
const statusText=t=>$('#status').textContent=t;
const message=t=>$('#err').textContent=t;
async function api(payload){
 let res;
 try{res=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),redirect:'follow'})}
 catch(e){throw Error('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.')}
 let result;
 try{result=await res.json()}catch(e){throw Error('서버 응답을 확인할 수 없습니다. 배포 주소(…/exec)를 확인해 주세요.')}
 if(!result.ok){const err=Error(result.error||'요청을 처리하지 못했습니다.');err.status=result.status;throw err}
 return result
}
function send(){
 if(ready&&data)frame.contentWindow.postMessage({type:'draft',value:data,focus:focusKey},location.origin)
}
window.addEventListener('message',e=>{
 if(e.source===frame.contentWindow&&e.data?.type==='ready'){ready=true;send()}
});
function changed(){
 dirty=true;statusText('저장하지 않은 변경 사항');message('');clearTimeout(delay);delay=setTimeout(send,300)
}
function button(text,action){
 const b=make('button',text);b.type='button';b.onclick=action;return b
}
function lock(v){
 busy=v;for(const q of ['main','aside'])$(q).inert=v;
}
function b64(blob){
 return new Promise((resolve,reject)=>{
  const f=new FileReader();
  f.onload=()=>{const s=String(f.result||'');resolve(s.slice(s.indexOf(',')+1))};
  f.onerror=()=>reject(Error('사진을 읽지 못했습니다.'));
  f.readAsDataURL(blob)
 })
}
async function upload(file,row){
 if(!file)return;
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20000000)return message('20MB 이하 JPG, PNG, WebP 파일을 선택하세요.');
 lock(true);statusText('사진 준비 중…');
 try{
  const img=await createImageBitmap(file);
  const c=make('canvas'),scale=Math.min(1,1920/Math.max(img.width,img.height));
  c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close();
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));
  if(!blob)throw Error('사진을 읽지 못했습니다.');
  if(demo)row.photo=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob)});
  else{
   if(blob.size>4000000)throw Error('4MB 이하 사진을 선택해 주세요.');
   row.photo=(await api({action:'photo',pw,image:await b64(blob)})).photo
  }
  render();changed()
 }catch(e){message(e.message);statusText('사진 등록 실패');if(e.status===401)requireLogin(e.message)}finally{lock(false)}
}
function render(){
 const [name,hint,fields]=config[key],rows=data[key],form=$('#editor');
 $('h1').textContent=name;$('#hint').textContent=hint;form.replaceChildren();
 $('#add').textContent=key==='photos'?'사진 추가':'항목 추가';
 $('#add').disabled=rows.length>=(key==='photos'?24:150);
 $('nav').replaceChildren();
 for(const [k,[title]] of Object.entries(config)){
  const b=button(title,()=>{key=focusKey=k;render();send();window.scrollTo(0,0)});
  if(k===key)b.className='active';$('nav').append(b)
 }
 if(!rows.length)form.append(make('div','등록된 항목이 없습니다. ‘항목 추가’를 눌러 작성하세요.','card'));
 rows.forEach((row,i)=>{
  const card=make('div','','card '+key),bar=make('div','','rowbar');
  bar.append(make('b',key==='photos'&&i<3?['건물 외관','대기 공간','진료실'][i]:name+' '+(i+1)));
  if(key==='photos')bar.append(button('보기',()=>{focusKey='photos';openPreview(i)}));
  if(i>0&&key!=='news'&&(key!=='photos'||i>3))bar.append(button('위로',()=>{[rows[i-1],rows[i]]=[row,rows[i-1]];render();changed()}));
  if(key!=='photos'||i>=3)bar.append(button('삭제',()=>{
   if(confirm('이 항목을 목록에서 삭제할까요? 홈페이지 반영 전까지 기존 내용은 유지됩니다.')){rows.splice(i,1);render();changed()}
  }));
  card.append(bar);
  for(const [field,label] of Object.entries(fields)){
   const l=make('label',label);
   if(field==='photo'){
    if(row.photo){const img=make('img','','thumb');img.src=/^(https?:|data:)/.test(row.photo)?row.photo:'../'+row.photo;img.alt=row.name||row.title||label;card.append(img)}
    const picker=make('input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';
    picker.onchange=()=>upload(picker.files[0],row);l.append(picker);card.append(l);
    if(key==='staff'&&row.photo)card.append(button('사진 제거',()=>{row.photo='';render();changed()}));
    continue
   }
   const input=make(['body','bio'].includes(field)?'textarea':'input');
   if(field==='active'){input.type='checkbox';input.checked=row.active;l.className='check'}
   else{
    if(['start','end','date'].includes(field))input.type='date';
    if(field==='price'){input.inputMode='numeric';input.pattern='[0-9]{1,12}';input.placeholder='예) 10000'}
    if(field==='time')input.placeholder='예) 09:00 – 18:00';
    input.maxLength=input.tagName==='TEXTAREA'?4000:field==='title'&&key==='photos'?30:120;
    input.value=row[field]
   }
   input.oninput=()=>{row[field]=field==='active'?input.checked:input.value;changed()};
   l.append(input);card.append(l)
  }
  form.append(card)
 })
}
$('#editor').onsubmit=e=>e.preventDefault();
$('#add').onclick=()=>{
 const row={};
 for(const f of Object.keys(config[key][2]))row[f]=f==='active'?false:['date','start','end'].includes(f)?today():'';
 if(key==="photos"){row.title="병원 공간"}
 data[key].push(row);render();changed();$('#editor').lastElementChild.scrollIntoView({block:'center'});$('#editor').lastElementChild.querySelector('input')?.focus()
};
function validate(){
 for(const k of Object.keys(config)){
  for(const [i,r] of data[k].entries()){
   const required={hours:['day'],staff:['name'],photos:['title','photo'],news:['title','date','body'],fees:['item','price'],popups:['title','body','start','end']}[k];
   let problem=required.find(f=>!r[f].trim());
   if(problem)problem=config[k][2][problem]+' 항목을 입력해 주세요.';
   else if(k==='fees'&&!/^[0-9]{1,12}$/.test(r.price))problem='금액을 숫자로 입력해 주세요.';
   else if(k==='popups'&&r.start>r.end)problem='게시 기간을 확인해 주세요.';
   if(problem){key=focusKey=k;render();message((i+1)+'번째 '+problem);$('#editor').children[i].scrollIntoView({block:'center'});send();return false}
  }
 }
 return true
}
async function save(publish){
 if(busy||!validate())return;
 lock(true);message('');statusText('저장 중…');
 try{
  const state=demo?{rev}:await api({action:'save',pw,data,rev,publish});
  rev=state.rev;dirty=false;
  statusText((demo?'체험 · ':'')+(publish?'홈페이지 반영 완료':'초안 저장 완료'));
 }catch(e){message(e.message);statusText('저장 실패');if(e.status===401)requireLogin(e.message)}finally{lock(false)}
}
$('#save').onclick=()=>save(false);
$('#publish').onclick=()=>{if(validate())$('#confirmDialog').showModal()};
$('#cancel').onclick=()=>$('#confirmDialog').close();
$('#confirm').onclick=()=>{$('#confirmDialog').close();save(true)};
function openPreview(photo){
 clearTimeout(delay);
 screenPanel.classList.add('full');$('#expand').textContent='편집으로';send();
 if(typeof photo==='number')frame.contentWindow.postMessage({type:'photo',photo},location.origin)
}
function closePreview(){screenPanel.classList.remove('full','wide');$('#expand').textContent='크게 보기';$('#device').textContent='PC 보기'}
$('#preview').onclick=()=>openPreview();
$('#expand').onclick=()=>screenPanel.classList.contains('full')?closePreview():openPreview();
$('#device').onclick=()=>{if(!screenPanel.classList.contains('full'))openPreview();$('#device').textContent=screenPanel.classList.toggle('wide')?'모바일 보기':'PC 보기'};
window.onkeydown=e=>{if(e.key==='Escape'&&!$('#login').open)closePreview()};
window.onbeforeunload=e=>{if(!demo&&pw&&(dirty||busy)){e.preventDefault();e.returnValue=''}};
function openLogin(msg){
 $('#loginErr').textContent=msg||'';
 if(!$('#login').open)$('#login').showModal();
 $('#pw').value='';$('#pw').focus()
}
function requireLogin(msg){
 sessionStorage.removeItem(PW_KEY);pw='';
 dirty=false;
 statusText('로그인이 필요합니다');
 openLogin(msg)
}
function applyState(state){
 rev=state.rev||'';data=state.draft||state.live||defaults();
 $('#identity').textContent=demo?'체험용':'관리자';
 render();
 statusText(state.updated?'마지막 저장 '+new Date(state.updated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}):(demo?'체험용 미리보기':'처음 설정'));
 send()
}
$('#loginForm').onsubmit=async e=>{
 e.preventDefault();
 const v=$('#pw').value;
 if(!v){$('#loginErr').textContent='비밀번호를 입력해 주세요.';return}
 $('#pw').disabled=true;$('#loginSubmit').disabled=true;$('#loginSubmit').textContent='확인 중…';$('#loginErr').textContent='';
 try{
  const state=await api({action:'manage',pw:v});
  pw=v;sessionStorage.setItem(PW_KEY,pw);
  $('#login').close();
  applyState(state)
 }catch(err){
  $('#loginErr').textContent=err.message||'로그인하지 못했습니다.'
 }finally{
  $('#pw').disabled=false;$('#loginSubmit').disabled=false;$('#loginSubmit').textContent='로그인'
 }
};
$('#login').addEventListener('cancel',e=>e.preventDefault());
$('#logout').onclick=()=>{sessionStorage.removeItem(PW_KEY);pw='';dirty=false;location.reload()};
async function init(){
 frame.src='../?preview=1';
 if(demo){
  $('#demo').hidden=false;$('#logout').hidden=true;
  data=defaults();
  render();statusText('체험용 미리보기');
  return
 }
 $('#identity').textContent='관리자';
 if(!pw){statusText('로그인이 필요합니다');openLogin();return}
 lock(true);
 try{
  const state=await api({action:'manage',pw});
  applyState(state);lock(false)
 }catch(e){
  lock(false);message('');
  if(e.status===401){requireLogin(e.message)}
  else{message(e.message);statusText('불러오기 실패')}
 }
}
init();
