const one = selector => document.querySelector(selector);
const I18N = window.CHAM_I18N;
const tr = (key, fallback) => I18N ? I18N.t(key) : (fallback == null ? key : fallback);
const slides = [...document.querySelectorAll('.photos img')];
// 갤러리 캡션: [공간 이름, 설명]. content.js가 원격 사진 데이터로 다시 채운다.
function defaultLabels() {
  return [
    ['', tr('gallery.sub0', '귀 · 코 · 목 진료')],
    [tr('gallery.title1', 'The Lounge'), tr('gallery.sub1', '접수 · 대기 공간')],
    [tr('gallery.title2', 'Treatment & Exam'), tr('gallery.sub2', '수액실 · 검사실 앞 대기 공간')]
  ];
}
const labels = defaultLabels();
let index = 0;
function turn(n) {
  index = (index+n+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
    slide.classList.toggle('on',i===index);
    slide.setAttribute('aria-hidden',i!==index);
  });
  one('#current').textContent=String(index+1).padStart(2,'0');
  one('.meter i').style.transform='translateX('+index*100+'%)';
  one('.hero-logo').hidden = index !== 0;
  one('#spaceTitle').textContent = index ? labels[index][0] : '';
  one('#sub').textContent = labels[index][1];
}
turn(0);
one('#prev').onclick=()=>turn(-1);
one('#next').onclick=()=>turn(1);
document.addEventListener('keydown',e=>{
  if(one('dialog[open]') || scrollY>innerHeight*1.5)return;
  if(e.key==='ArrowLeft')turn(-1);
  if(e.key==='ArrowRight')turn(1);
});
let start;
one('#home').ontouchstart=e=>start=e.touches[0];
one('#home').ontouchend=e=>{
  const end=e.changedTouches[0],dx=end.clientX-start.clientX;
  if(Math.abs(dx)>Math.max(48,Math.abs(end.clientY-start.clientY)))turn(dx<0?1:-1);
};
one('#menu').onclick=()=>one('#drawer').showModal();
document.querySelectorAll('.book').forEach(b=>b.onclick=()=>{
  one('#drawer').close();
  one('#booking').showModal();
});
document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{
  if(e.target.closest('a') || (e.target===d && !d.matches(':hover')))d.close();
});
const home=one('#home'), scene=one('.scene');
let inside=false;
function update(){
  const length=parseFloat(getComputedStyle(home,'::after').height);
  const progress=length ? Math.min(1,Math.max(0,-home.getBoundingClientRect().top/length)) : 0;
  const entered=progress>.62;
  if(entered!==inside){
    if(entered && index===0)turn(1);
    if(!entered && index===1)turn(-1);
    inside=entered;
  }
  scene.style.setProperty('--approach',1+1.45*progress*progress);
  one('header').classList.toggle('solid',scrollY>50)
}
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update);
update();

// Count down to the start of the opening date in Korea.
const openingDate = Date.parse('2027-01-04T00:00:00+09:00');
function openingState(now) {
  const remaining = openingDate - now;
  if (remaining <= -86400000) return null;
  if (remaining <= 0) return [tr('hero.today', '오늘 개원'), '']; 
  const seconds = Math.floor(remaining / 1000);
  const clock = [Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60]
    .map(value => String(value).padStart(2,'0')).join(':');
  return ['D-' + Math.ceil(remaining/86400000), clock];
}
let countdownTimeout;
function renderCountdown() {
  clearTimeout(countdownTimeout);
  const state = openingState(Date.now());
  one('.opening').hidden = !state;
  if (!state) return;
  one('#days').textContent = state[0];
  one('#clock').textContent = state[1];
  countdownTimeout = setTimeout(renderCountdown, 1000 - Date.now()%1000);
}
window.addEventListener('pageshow',renderCountdown);
document.addEventListener('visibilitychange',renderCountdown);
renderCountdown();

// 언어가 바뀌면 갤러리 캡션·카운트다운 문구를 새 언어로 다시 그린다.
// (원격 CMS 데이터가 이미 적용된 경우에는 content.js가 이어서 다시 그린다.)
if (I18N) {
  I18N.onChange(() => {
    if (!window.CHAM_HAS_LIVE) {
      labels.length = 0;
      labels.push(...defaultLabels());
    }
    turn(0);
    renderCountdown();
  });
}
