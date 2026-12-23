const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
const defaults=()=>({hours:['월요일','화요일','수요일','목요일','금요일','토요일','일요일 · 공휴일','점심시간'].map(day=>({day,time:''})),staff:[],photos:[{title:'귀 · 코 · 목 진료',photo:'front.webp'},{title:'접수 · 대기 공간',photo:'lobby.webp'},{title:'진료실',photo:'room.webp'}],news:[],popups:[],fees:[]});
const make=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.textContent=txt;el.className=cls;return el};
