/* 광안참이비인후과 홈페이지 다국어 지원: ko · ja · zh-TW · zh-CN · en
   - URL의 ?lang= 값을 우선 적용하고, 없으면 localStorage, 기본값은 ko.
   - 화면 전환 시 static HTML([data-i18n*])과 JS가 그리는 영역(content.js, main.js)을 함께 갱신. */
(function () {
  'use strict';

  const LANGS = ['ko', 'ja', 'zh-TW', 'zh-CN', 'en'];
  const NAMES = { ko: '한국어', ja: '日本語', 'zh-TW': '繁體中文', 'zh-CN': '简体中文', en: 'English' };
  const CODES = { ko: 'KO', ja: 'JA', 'zh-TW': '繁', 'zh-CN': '简', en: 'EN' };
  const STORAGE_KEY = 'cham_lang';
  const HTML_LANG = { ko: 'ko', ja: 'ja', 'zh-TW': 'zh-TW', 'zh-CN': 'zh-CN', en: 'en' };

  /* ───────────────────────── UI 문구 사전 ───────────────────────── */
  const DICT = {
    ko: {
      'meta.title': '광안참이비인후과',
      'meta.desc': '부산 수영구 광안역 3번 출구에서 도보 약 40m, MK메디컬빌딩 2층 광안참이비인후과. 2027년 1월 4일(월) 개원. 귀·코·목 진료, 진료시간 및 오시는 길 안내.',
      'brand.alt': '광안참이비인후과의원',
      'nav.menuAria': '전체 메뉴',
      'nav.hours': '진료시간',
      'nav.visit': '오시는 길',
      'nav.callAria': '051-937-6000 전화 문의',
      'nav.callShort': '전화 문의',
      'drawer.aria': '전체 메뉴',
      'drawer.home': '공간 둘러보기',
      'drawer.about': '병원 소개',
      'drawer.care': '진료 안내',
      'drawer.visit': '오시는 길',
      'drawer.space': '공간 안내',
      'hero.sceneAria': '병원 공간 둘러보기',
      'hero.photo1Alt': '건물 상하단을 참고해 재구성한 정면 이미지',
      'hero.photo2Alt': '접수 및 대기 공간 예시',
      'hero.photo3Alt': '1인 수액실 · 리클라이너형 예시',
      'hero.opening': '2027년 1월 4일 (월) 개원',
      'hero.today': '오늘 개원',
      'gallery.sub0': '귀 · 코 · 목 진료',
      'gallery.title1': 'The Lounge',
      'gallery.sub1': '접수 · 대기 공간',
      'gallery.title2': 'Private IV Suite',
      'gallery.sub2': '1인 수액실 · 리클라이너형',
      'gallery.spaceOther': 'Our Space',
      'controls.prevAria': '이전 사진',
      'controls.nextAria': '다음 사진',
      'about.title': '진료는 이야기를 듣는<br>시간에서 시작됩니다.',
      'about.body': '언제부터 불편하셨는지, 일상에서 어떤 점이 가장 신경 쓰이는지 들려주세요. 광안참이비인후과에서는 궁금한 점을 하나씩 짚어 가며 진료 방향을 함께 정합니다.',
      'about.link': '진료 항목 보기',
      'about.imgAlt': '채광이 드는 대기실 예시',
      'care.title': '진료 안내',
      'care.ear.title': '귀 진료',
      'care.ear.desc': '소리가 잘 들리지 않거나 귀가 먹먹할 때, 한쪽과 양쪽 중 어디가 불편한지, 언제부터 증상이 있었는지 들려주세요.',
      'care.nose.title': '코 진료',
      'care.nose.desc': '코막힘, 콧물, 재채기나 후각 변화가 있는지 살펴봅니다. 증상이 심해지는 계절이나 장소가 있다면 함께 알려주세요.',
      'care.throat.title': '목 진료',
      'care.throat.desc': '목이 아프거나 목소리가 변했을 때, 음식을 삼키거나 말을 할 때 어떤 점이 불편한지 말씀해 주세요.',
      'care.imgAlt': '1인 수액실 · 리클라이너형 예시',
      'visit.title': '오시는 길',
      'visit.address': '부산광역시 수영구 수영로 586<br><strong>MK메디컬빌딩 2층</strong>',
      'visit.exit': '<strong>광안역 3번 출구</strong>에서 도보 약 40m',
      'visit.hoursPending': '진료시간과 주차 안내는 확정 후 게시합니다.',
      'visit.hoursParking': '주차 문의는 대표번호로 연락해 주세요.',
      'visit.mapAria': '약도 확대',
      'visit.mapAlt': '부산 2호선 광안역 3번 출구에서 올리브영을 지나 신협 방향으로 약 40m',
      'visit.naver': '네이버 지도에서 보기',
      'visit.mapDialogAria': '병원 약도',
      'visit.mapDialogAlt': '광안역 3번 출구에서 신협 방향으로 약 40m, MK메디컬빌딩 2층',
      'booking.aria': '전화 문의',
      'booking.title': '전화 문의',
      'booking.map': '약도 보기',
      'footer.admin': '관리자 로그인',
      'footer.top': '맨 위로',
      'common.close': '닫기',
      'space.title': '공간 안내',
      'space.note': '실제 완공 전 인테리어 3D 제안 이미지입니다.',
      'space.dialogAria': '공간 안내 이미지 크게 보기',
      'space.loungeMain.title': '대기실 전경',
      'space.loungeMain.sub': '접수 데스크와 곡선 소파가 마주한 중앙 대기 공간',
      'space.elevator.title': '엘리베이터 홀',
      'space.elevator.sub': '2층 광안참이비인후과로 들어서는 입구',
      'space.loungeView.title': '대기 공간',
      'space.loungeView.sub': '창가 소파와 접수 데스크가 어우러진 라운지',
      'space.kids.title': '키즈룸',
      'space.kids.sub': '아이들이 기다리는 동안 머무는 놀이 공간',
      'space.hearing.title': '보청기 상담실',
      'space.hearing.sub': '보청기 상담을 위한 조용한 상담실',
      'space.ivHall.title': '수액실 입구',
      'space.ivHall.sub': '수액실로 이어지는 밝고 정돈된 복도',
      'space.ivBed.title': '1인 수액실 · 베드형',
      'space.ivBed.sub': '커튼 사이로 빛이 드는 독립 회복 공간',
      'space.ivRecliner.title': '1인 수액실 · 리클라이너형',
      'space.ivRecliner.sub': '편안한 리클라이너에서 쉬어 가는 1인 수액실',
      'sections.hours': '진료시간',
      'sections.staff': '의료진 소개',
      'sections.news': '공지사항',
      'sections.fees': '비급여 진료비',
      'closure.aria': '휴진 안내'
    },

    ja: {
      'meta.title': '広安チャム耳鼻咽喉科',
      'meta.desc': '釜山・広安駅3番出口から徒歩約40m、MKメディカルビル2階の広安チャム耳鼻咽喉科。2027年1月4日（月）開院。耳・鼻・のどの診療、診療時間、アクセスをご案内します。',
      'brand.alt': '広安チャム耳鼻咽喉科',
      'nav.menuAria': 'メニューを開く',
      'nav.hours': '診療時間',
      'nav.visit': 'アクセス',
      'nav.callAria': '051-937-6000 お電話でのお問い合わせ',
      'nav.callShort': '電話相談',
      'drawer.aria': 'メニュー',
      'drawer.home': '院内のご案内',
      'drawer.about': 'クリニックについて',
      'drawer.care': '診療案内',
      'drawer.visit': 'アクセス',
      'drawer.space': '院内スペース',
      'hero.sceneAria': '院内のご案内',
      'hero.photo1Alt': '建物の外観を参考に再構成した正面イメージ',
      'hero.photo2Alt': '受付・待合スペースのイメージ',
      'hero.photo3Alt': '個室点滴室・リクライナーのイメージ',
      'hero.opening': '2027年1月4日（月）開院',
      'hero.today': '本日開院',
      'gallery.sub0': '耳・鼻・のどの診療',
      'gallery.title1': '待合ラウンジ',
      'gallery.sub1': '受付・待合スペース',
      'gallery.title2': '個室点滴室',
      'gallery.sub2': '個室点滴室・リクライナー',
      'gallery.spaceOther': '院内スペース',
      'controls.prevAria': '前の写真',
      'controls.nextAria': '次の写真',
      'about.title': '診療は、お話を伺う<br>時間から始まります。',
      'about.body': 'いつ頃から不快な症状があったか、日常生活でどのような点が最も気になるかを教えてください。広安チャム耳鼻咽喉科では、気になることを一つずつ確認しながら、診療の方向性を一緒に決めていきます。',
      'about.link': '診療内容を見る',
      'about.imgAlt': '自然光の入る待合室のイメージ',
      'care.title': '診療案内',
      'care.ear.title': '耳の診療',
      'care.ear.desc': '聞こえにくい、耳が詰まった感じがするなど、片耳か両耳か、いつ頃から症状があるかを教えてください。',
      'care.nose.title': '鼻の診療',
      'care.nose.desc': '鼻づまり、鼻水、くしゃみ、においの変化がないかを確認します。症状が悪化する季節や場所があれば、あわせてお知らせください。',
      'care.throat.title': 'のどの診療',
      'care.throat.desc': '喉の痛みや声の変化があるときは、食べ物を飲み込むときや話すときにどのような不快感があるか教えてください。',
      'care.imgAlt': '個室点滴室・リクライナーのイメージ',
      'visit.title': 'アクセス',
      'visit.address': '釜山広域市 水営区 水営路 586<br><strong>MKメディカルビル 2階</strong>',
      'visit.exit': '<strong>広安駅3番出口</strong>から徒歩約40m',
      'visit.hoursPending': '診療時間と駐車場のご案内は、確定次第掲載いたします。',
      'visit.hoursParking': '駐車場のご案内は代表番号までお問い合わせください。',
      'visit.mapAria': '地図を拡大',
      'visit.mapAlt': '釜山2号線 広安駅3番出口からオリーブヤングを通り、信協方向へ約40m',
      'visit.naver': 'NAVERマップで見る',
      'visit.mapDialogAria': '院内案内図',
      'visit.mapDialogAlt': '広安駅3番出口から信協方向へ約40m、MKメディカルビル2階',
      'booking.aria': 'お電話でのお問い合わせ',
      'booking.title': 'お電話でのお問い合わせ',
      'booking.map': '地図を見る',
      'footer.admin': '管理者ログイン',
      'footer.top': 'ページの先頭へ',
      'common.close': '閉じる',
      'space.title': '院内スペース',
      'space.note': '実際の完成前のインテリア3D提案イメージです。',
      'space.dialogAria': '院内スペースの画像を拡大表示',
      'space.loungeMain.title': '待合室 全景',
      'space.loungeMain.sub': '受付カウンターと曲線ソファが向かい合う中央待合スペース',
      'space.elevator.title': 'エレベーターホール',
      'space.elevator.sub': '2階の広安チャム耳鼻咽喉科へ入るエントランス',
      'space.loungeView.title': '待合ラウンジ',
      'space.loungeView.sub': '窓辺のソファと受付カウンターが調和するラウンジ',
      'space.kids.title': 'キッズルーム',
      'space.kids.sub': 'お子さまが待ち時間を過ごす遊び場',
      'space.hearing.title': '補聴器相談室',
      'space.hearing.sub': '補聴器の相談のための静かなカウンセリングルーム',
      'space.ivHall.title': '点滴室入口',
      'space.ivHall.sub': '点滴室へと続く明るく整った廊下',
      'space.ivBed.title': '個室点滴室・ベッドタイプ',
      'space.ivBed.sub': 'カーテン越しに光が差し込む独立した回復空間',
      'space.ivRecliner.title': '個室点滴室・リクライナー',
      'space.ivRecliner.sub': '快適なリクライナーでくつろぐ個室点滴室',
      'sections.hours': '診療時間',
      'sections.staff': '医師紹介',
      'sections.news': 'お知らせ',
      'sections.fees': '自由診療（保険適用外）料金',
      'closure.aria': '休診のお知らせ'
    },

    'zh-TW': {
      'meta.title': '廣安參耳鼻喉科',
      'meta.desc': '位於釜山水營區、廣安站3號出口步行約40公尺的MK醫療大樓2樓，廣安參耳鼻喉科。2027年1月4日（週一）開院。提供耳、鼻、喉診療及門診時間、交通資訊。',
      'brand.alt': '廣安參耳鼻喉科',
      'nav.menuAria': '開啟選單',
      'nav.hours': '門診時間',
      'nav.visit': '交通方式',
      'nav.callAria': '051-937-6000 電話洽詢',
      'nav.callShort': '電話洽詢',
      'drawer.aria': '選單',
      'drawer.home': '空間導覽',
      'drawer.about': '關於診所',
      'drawer.care': '診療項目',
      'drawer.visit': '交通方式',
      'drawer.space': '院內空間',
      'hero.sceneAria': '院內空間導覽',
      'hero.photo1Alt': '參考建築外觀重構的正面示意圖',
      'hero.photo2Alt': '掛號及候診空間示意',
      'hero.photo3Alt': '單人點滴室・躺椅型示意',
      'hero.opening': '2027年1月4日（週一）開院',
      'hero.today': '今日開院',
      'gallery.sub0': '耳・鼻・喉診療',
      'gallery.title1': '候診大廳',
      'gallery.sub1': '掛號・候診空間',
      'gallery.title2': '單人點滴室',
      'gallery.sub2': '單人點滴室・躺椅型',
      'gallery.spaceOther': '院內空間',
      'controls.prevAria': '上一張照片',
      'controls.nextAria': '下一張照片',
      'about.title': '診療，從傾聽您的故事<br>開始。',
      'about.body': '請告訴我們不適是從什麼時候開始的、日常生活中最令您在意的是哪些地方。在廣安參耳鼻喉科，我們會逐一釐清您的疑問，與您一起決定診療方向。',
      'about.link': '查看診療項目',
      'about.imgAlt': '採光良好的候診室示意',
      'care.title': '診療項目',
      'care.ear.title': '耳部診療',
      'care.ear.desc': '若聽不清楚或耳朵有悶塞感，請告訴我們是單側或雙側、症狀從什麼時候開始。',
      'care.nose.title': '鼻部診療',
      'care.nose.desc': '檢查是否有鼻塞、流鼻水、打噴嚏或嗅覺變化。若症狀會因特定季節或場所而加重，也請一併告知。',
      'care.throat.title': '喉部診療',
      'care.throat.desc': '若喉嚨痛或聲音改變，請告訴我們在吞嚥食物或說話時有哪些不適。',
      'care.imgAlt': '單人點滴室・躺椅型示意',
      'visit.title': '交通方式',
      'visit.address': '釜山廣域市 水營區 水營路 586<br><strong>MK醫療大樓 2樓</strong>',
      'visit.exit': '自<strong>廣安站3號出口</strong>步行約40公尺',
      'visit.hoursPending': '門診時間與停車資訊將於確定後公告。',
      'visit.hoursParking': '停車相關問題請致電代表號碼洽詢。',
      'visit.mapAria': '放大位置圖',
      'visit.mapAlt': '從釜山地鐵2號線廣安站3號出口，經過Olive Young往信協方向約40公尺',
      'visit.naver': '在NAVER地圖查看',
      'visit.mapDialogAria': '院所位置圖',
      'visit.mapDialogAlt': '從廣安站3號出口往信協方向約40公尺，MK醫療大樓2樓',
      'booking.aria': '電話洽詢',
      'booking.title': '電話洽詢',
      'booking.map': '查看位置圖',
      'footer.admin': '管理員登入',
      'footer.top': '回到頂部',
      'common.close': '關閉',
      'space.title': '院內空間',
      'space.note': '為實際完工前的室內設計3D提案示意圖。',
      'space.dialogAria': '放大檢視院內空間圖片',
      'space.loungeMain.title': '候診室全景',
      'space.loungeMain.sub': '掛號櫃檯與弧形沙發相對的中央候診空間',
      'space.elevator.title': '電梯廳',
      'space.elevator.sub': '走進2樓廣安參耳鼻喉科的入口',
      'space.loungeView.title': '候診空間',
      'space.loungeView.sub': '窗邊沙發與掛號櫃檯相互映襯的休憩區',
      'space.kids.title': '兒童遊戲室',
      'space.kids.sub': '孩子們候診時停留的遊戲空間',
      'space.hearing.title': '助聽器諮詢室',
      'space.hearing.sub': '進行助聽器諮詢的安靜諮詢室',
      'space.ivHall.title': '點滴室入口',
      'space.ivHall.sub': '通往點滴室的明亮整潔走廊',
      'space.ivBed.title': '單人點滴室・病床型',
      'space.ivBed.sub': '光線透過窗簾灑入的獨立休養空間',
      'space.ivRecliner.title': '單人點滴室・躺椅型',
      'space.ivRecliner.sub': '在舒適躺椅上休息的單人點滴室',
      'sections.hours': '門診時間',
      'sections.staff': '醫師介紹',
      'sections.news': '公告事項',
      'sections.fees': '自費診療費用',
      'closure.aria': '休診公告'
    },

    'zh-CN': {
      'meta.title': '广安参耳鼻喉科',
      'meta.desc': '位于釜山水营区、广安站3号出口步行约40米的MK医疗大厦2层，广安参耳鼻喉科。2027年1月4日（周一）开院。提供耳、鼻、喉诊疗及门诊时间、交通信息。',
      'brand.alt': '广安参耳鼻喉科',
      'nav.menuAria': '打开菜单',
      'nav.hours': '门诊时间',
      'nav.visit': '交通方式',
      'nav.callAria': '051-937-6000 电话咨询',
      'nav.callShort': '电话咨询',
      'drawer.aria': '菜单',
      'drawer.home': '空间导览',
      'drawer.about': '关于诊所',
      'drawer.care': '诊疗项目',
      'drawer.visit': '交通方式',
      'drawer.space': '院内空间',
      'hero.sceneAria': '院内空间导览',
      'hero.photo1Alt': '参考建筑外观重构的正面示意图',
      'hero.photo2Alt': '挂号及候诊空间示意',
      'hero.photo3Alt': '单人输液室・躺椅型示意',
      'hero.opening': '2027年1月4日（周一）开院',
      'hero.today': '今日开院',
      'gallery.sub0': '耳・鼻・喉诊疗',
      'gallery.title1': '候诊大厅',
      'gallery.sub1': '挂号・候诊空间',
      'gallery.title2': '单人输液室',
      'gallery.sub2': '单人输液室・躺椅型',
      'gallery.spaceOther': '院内空间',
      'controls.prevAria': '上一张照片',
      'controls.nextAria': '下一张照片',
      'about.title': '诊疗，从倾听您的讲述<br>开始。',
      'about.body': '请告诉我们不适是从什么时候开始的、日常生活中最让您在意的是什么。在广安参耳鼻喉科，我们会逐一了解您的疑问，与您共同确定诊疗方向。',
      'about.link': '查看诊疗项目',
      'about.imgAlt': '采光良好的候诊室示意',
      'care.title': '诊疗项目',
      'care.ear.title': '耳部诊疗',
      'care.ear.desc': '若听不清楚或耳朵有闷堵感，请告诉我们是一侧还是两侧、症状从什么时候开始。',
      'care.nose.title': '鼻部诊疗',
      'care.nose.desc': '检查是否有鼻塞、流鼻涕、打喷嚏或嗅觉变化。若症状会因特定季节或场所而加重，也请一并告知。',
      'care.throat.title': '喉部诊疗',
      'care.throat.desc': '若喉咙痛或声音改变，请告诉我们在吞咽食物或说话时有哪些不适。',
      'care.imgAlt': '单人输液室・躺椅型示意',
      'visit.title': '交通方式',
      'visit.address': '釜山广域市 水营区 水营路 586<br><strong>MK医疗大厦 2层</strong>',
      'visit.exit': '自<strong>广安站3号出口</strong>步行约40米',
      'visit.hoursPending': '门诊时间与停车信息将于确定后公布。',
      'visit.hoursParking': '停车相关问题请致电总机咨询。',
      'visit.mapAria': '放大地图',
      'visit.mapAlt': '从釜山地铁2号线广安站3号出口，经过Olive Young往信协方向约40米',
      'visit.naver': '在NAVER地图查看',
      'visit.mapDialogAria': '院所位置图',
      'visit.mapDialogAlt': '从广安站3号出口往信协方向约40米，MK医疗大厦2层',
      'booking.aria': '电话咨询',
      'booking.title': '电话咨询',
      'booking.map': '查看地图',
      'footer.admin': '管理员登录',
      'footer.top': '回到顶部',
      'common.close': '关闭',
      'space.title': '院内空间',
      'space.note': '为实际完工前的室内设计3D提案示意图。',
      'space.dialogAria': '放大查看院内空间图片',
      'space.loungeMain.title': '候诊室全景',
      'space.loungeMain.sub': '挂号台与弧形沙发相对的中央候诊空间',
      'space.elevator.title': '电梯厅',
      'space.elevator.sub': '走进2楼广安参耳鼻喉科的入口',
      'space.loungeView.title': '候诊空间',
      'space.loungeView.sub': '窗边沙发与挂号台相互映衬的休息区',
      'space.kids.title': '儿童游戏室',
      'space.kids.sub': '孩子们候诊时停留的游戏空间',
      'space.hearing.title': '助听器咨询室',
      'space.hearing.sub': '进行助听器咨询的安静咨询室',
      'space.ivHall.title': '输液室入口',
      'space.ivHall.sub': '通往输液室的明亮整洁走廊',
      'space.ivBed.title': '单人输液室・病床型',
      'space.ivBed.sub': '光线透过窗帘洒入的独立休养空间',
      'space.ivRecliner.title': '单人输液室・躺椅型',
      'space.ivRecliner.sub': '在舒适躺椅上休息的单人输液室',
      'sections.hours': '门诊时间',
      'sections.staff': '医师介绍',
      'sections.news': '公告通知',
      'sections.fees': '自费诊疗费用',
      'closure.aria': '休诊公告'
    },

    en: {
      'meta.title': 'Gwangan Cham ENT Clinic',
      'meta.desc': 'Gwangan Cham ENT Clinic on the 2nd floor of MK Medical Building, about 40 m from Gwangan Station Exit 3 in Suyeong-gu, Busan. Opening Monday, January 4, 2027. Ear, nose and throat care, with clinic hours and directions.',
      'brand.alt': 'Gwangan Cham ENT Clinic',
      'nav.menuAria': 'Open menu',
      'nav.hours': 'Clinic hours',
      'nav.visit': 'Directions',
      'nav.callAria': 'Call 051-937-6000',
      'nav.callShort': 'Call us',
      'drawer.aria': 'Menu',
      'drawer.home': 'Tour the clinic',
      'drawer.about': 'About us',
      'drawer.care': 'Our care',
      'drawer.visit': 'Directions',
      'drawer.space': 'Our Space',
      'hero.sceneAria': 'Tour the clinic',
      'hero.photo1Alt': 'Reconstructed front view of the clinic building',
      'hero.photo2Alt': 'Reception and waiting area (illustration)',
      'hero.photo3Alt': 'Private IV Suite · Recliner (illustration)',
      'hero.opening': 'Opening January 4, 2027 (Mon)',
      'hero.today': 'Open today',
      'gallery.sub0': 'Ear, Nose & Throat Care',
      'gallery.title1': 'The Lounge',
      'gallery.sub1': 'Reception & Waiting Area',
      'gallery.title2': 'Private IV Suite',
      'gallery.sub2': 'Private IV Suite · Recliner',
      'gallery.spaceOther': 'Our Space',
      'controls.prevAria': 'Previous photo',
      'controls.nextAria': 'Next photo',
      'about.title': 'Care begins with listening<br>to your story.',
      'about.body': 'Tell us when the discomfort began and what bothers you most in daily life. At Gwangan Cham ENT Clinic, we go through your questions one by one and decide on the direction of care together with you.',
      'about.link': 'View our services',
      'about.imgAlt': 'Sunlit waiting lounge (illustration)',
      'care.title': 'Our Care',
      'care.ear.title': 'Ear Care',
      'care.ear.desc': 'If sounds seem muffled or your ear feels blocked, tell us whether it affects one ear or both and when the symptoms started.',
      'care.nose.title': 'Nose Care',
      'care.nose.desc': 'We check for nasal congestion, runny nose, sneezing and changes in your sense of smell. If certain seasons or places make symptoms worse, please let us know.',
      'care.throat.title': 'Throat Care',
      'care.throat.desc': 'If you have a sore throat or a change in your voice, tell us what feels uncomfortable when you swallow or speak.',
      'care.imgAlt': 'Private IV Suite · Recliner (illustration)',
      'visit.title': 'Directions',
      'visit.address': '586 Suyeong-ro, Suyeong-gu, Busan<br><strong>2F, MK Medical Building</strong>',
      'visit.exit': 'About 40 m on foot from <strong>Gwangan Station Exit 3</strong>',
      'visit.hoursPending': 'Clinic hours and parking information will be posted once confirmed.',
      'visit.hoursParking': 'For parking information, please call our main number.',
      'visit.mapAria': 'Enlarge map',
      'visit.mapAlt': 'About 40 m from Gwangan Station Exit 3 (Busan Metro Line 2), past Olive Young toward the Shinhyup credit union',
      'visit.naver': 'View on NAVER Map',
      'visit.mapDialogAria': 'Clinic map',
      'visit.mapDialogAlt': 'About 40 m from Gwangan Station Exit 3 toward Shinhyup credit union, 2F MK Medical Building',
      'booking.aria': 'Contact by phone',
      'booking.title': 'Contact by Phone',
      'booking.map': 'View map',
      'footer.admin': 'Admin login',
      'footer.top': 'Back to top',
      'common.close': 'Close',
      'space.title': 'Our Space',
      'space.note': 'Interior design 3D proposal images shown before completion.',
      'space.dialogAria': 'View larger image',
      'space.loungeMain.title': 'Main Lounge',
      'space.loungeMain.sub': 'Central waiting area facing the reception desk and curved sofa',
      'space.elevator.title': 'Elevator Hall',
      'space.elevator.sub': 'Entrance to Gwangan Cham ENT on the second floor',
      'space.loungeView.title': 'Waiting Lounge',
      'space.loungeView.sub': 'Lounge with window-side sofas and the reception desk',
      'space.kids.title': 'Kids Room',
      'space.kids.sub': 'Play space for children during their wait',
      'space.hearing.title': 'Hearing Aid Room',
      'space.hearing.sub': 'Quiet room for hearing aid consultations',
      'space.ivHall.title': 'IV Room Hallway',
      'space.ivHall.sub': 'Bright, tidy corridor leading to the IV rooms',
      'space.ivBed.title': 'Private IV Room · Bed',
      'space.ivBed.sub': 'Private recovery room with soft light through the curtains',
      'space.ivRecliner.title': 'Private IV Room · Recliner',
      'space.ivRecliner.sub': 'Private IV room with a comfortable recliner',
      'sections.hours': 'Clinic Hours',
      'sections.staff': 'Our Doctors',
      'sections.news': 'Notices',
      'sections.fees': 'Non-covered Fees',
      'closure.aria': 'Clinic Closure Notice'
    }
  };

  /* ─────────────────── 원격 CMS(한국어) 데이터 번역 사전 ───────────────────
     사전에 있는 기본 항목만 번역하고, 관리자가 새로 입력한 항목은 원문 그대로 보여 준다. */
  const row = (ja, tw, cn, en) => ({ ja, 'zh-TW': tw, 'zh-CN': cn, en });

  const DATA = {
    days: {
      '월요일': row('月曜日', '週一', '周一', 'Monday'),
      '화요일': row('火曜日', '週二', '周二', 'Tuesday'),
      '수요일': row('水曜日', '週三', '周三', 'Wednesday'),
      '목요일': row('木曜日', '週四', '周四', 'Thursday'),
      '금요일': row('金曜日', '週五', '周五', 'Friday'),
      '토요일': row('土曜日', '週六', '周六', 'Saturday'),
      '일요일 · 공휴일': row('日曜日・祝日', '週日・國定假日', '周日・法定节假日', 'Sunday & Public Holidays'),
      '점심시간': row('昼休み', '午休時間', '午休时间', 'Lunch Break')
    },
    times: {
      '휴진': row('休診', '休診', '休诊', 'Closed'),
      '공휴일': row('祝日', '國定假日', '法定节假日', 'Public holiday'),
      '정상진료': row('通常診療', '正常看診', '正常门诊', 'Open as usual')
    },
    photos: {
      '1인 수액실 · 리클라이너형': row('個室点滴室・リクライナー', '單人點滴室・躺椅型', '单人输液室・躺椅型', 'Private IV Suite · Recliner'),
      '귀 · 코 · 목 진료': row('耳・鼻・のどの診療', '耳・鼻・喉診療', '耳・鼻・喉诊疗', 'Ear, Nose & Throat Care'),
      '접수 · 대기 공간': row('受付・待合スペース', '掛號・候診空間', '挂号・候诊空间', 'Reception & Waiting Area'),
      '진료실': row('診察室', '診療室', '诊室', 'Consultation Room'),
      '진료실 앞 대기 공간': row('診察室前の待合スペース', '診間前候診空間', '诊室前候诊空间', 'Waiting Area Outside Exam Rooms'),
      '수액실 · 검사실 앞 대기 공간': row('点滴室・検査室前の待合スペース', '點滴室・檢查室前候診空間', '输液室・检查室前候诊空间', 'Waiting Area Outside IV & Exam Rooms'),
      '병원 공간': row('院内スペース', '院內空間', '院内空间', 'Clinic Space'),
      '건물 외관': row('建物外観', '建築外觀', '建筑外观', 'Building Exterior'),
      '대기 공간': row('待合スペース', '候診空間', '候诊空间', 'Waiting Area')
    },
    roles: {
      '대표원장': row('院長', '院長', '院长', 'Medical Director'),
      '원장': row('院長', '院長', '院长', 'Physician'),
      '이비인후과 전문의': row('耳鼻咽喉科専門医', '耳鼻喉科專科醫師', '耳鼻喉科专科医师', 'ENT Specialist'),
      '소아청소년과 전문의': row('小児科専門医', '兒科專科醫師', '儿科专科医师', 'Pediatric Specialist'),
      '전문의': row('専門医', '專科醫師', '专科医师', 'Specialist'),
      '간호사': row('看護師', '護理師', '护士', 'Nurse'),
      '청능사': row('オーディオロジスト', '聽力師', '听力师', 'Audiologist')
    },
    notes: {
      '1회': row('1回', '每次', '每次', 'per session'),
      '1회당': row('1回', '每次', '每次', 'per session'),
      '회당': row('1回', '每次', '每次', 'per session'),
      '1개': row('1個', '每個', '每个', 'each'),
      '1개월': row('1か月', '每月', '每月', 'per month'),
      '월': row('1か月', '每月', '每月', 'per month'),
      '검사': row('検査', '檢查', '检查', 'test'),
      '시술': row('施術', '療程', '疗程', 'procedure'),
      '수술': row('手術', '手術', '手术', 'surgery'),
      '백신': row('ワクチン', '疫苗', '疫苗', 'vaccine'),
      '1인': row('1名', '每人', '每人', 'per person')
    },
    fees: {
      '알레르기 검사': row('アレルギー検査', '過敏原檢查', '过敏原检查', 'Allergy Test'),
      '알레르기 검사 (혈액)': row('アレルギー検査（血液）', '過敏原檢查（血液）', '过敏原检查（血液）', 'Allergy Test (Blood)'),
      '알레르기 항원 검사': row('アレルギー抗原検査', '過敏原檢測', '过敏原检测', 'Allergy Antigen Test'),
      'MAST 검사': row('MAST検査', 'MAST過敏原檢測', 'MAST过敏原检测', 'MAST Allergy Test'),
      '비염 수술': row('鼻炎手術', '鼻炎手術', '鼻炎手术', 'Rhinitis Surgery'),
      '하비갑개 축소술': row('下鼻甲介縮小手術', '下鼻甲縮小手術', '下鼻甲缩小手术', 'Inferior Turbinate Reduction'),
      '고주파 비염 수술': row('高周波鼻炎手術', '高頻鼻炎手術', '高频鼻炎手术', 'Radiofrequency Rhinitis Surgery'),
      '코 성형': row('鼻整形', '鼻整形', '鼻整形', 'Rhinoplasty'),
      '비수술 코 성형': row('非手術鼻整形', '非手術鼻整形', '非手术鼻整形', 'Non-surgical Rhinoplasty'),
      '코 필러': row('鼻ヒアルロン酸注入', '鼻部玻尿酸注射', '鼻部玻尿酸注射', 'Nose Filler'),
      '수면다원검사': row('睡眠ポリグラフ検査', '睡眠多項生理檢查', '多导睡眠监测', 'Sleep Study (Polysomnography)'),
      '코골이 검사': row('いびき検査', '打呼檢查', '打鼾检查', 'Snoring Test'),
      '수면무호흡 검사': row('睡眠時無呼吸検査', '睡眠呼吸中止檢查', '睡眠呼吸暂停检查', 'Sleep Apnea Test'),
      '순음청력검사': row('純音聴力検査', '純音聽力檢查', '纯音听力检查', 'Pure-tone Audiometry'),
      '청각검사': row('聴力検査', '聽力檢查', '听力检查', 'Hearing Test'),
      '고막운동성검사': row('ティンパノメトリー検査', '鼓室圖檢查', '鼓室图检查', 'Tympanometry'),
      '이명 검사': row('耳鳴り検査', '耳鳴檢查', '耳鸣检查', 'Tinnitus Evaluation'),
      '이명 치료': row('耳鳴り治療', '耳鳴治療', '耳鸣治疗', 'Tinnitus Treatment'),
      '이명재훈련치료': row('耳鳴り再訓練療法（TRT）', '耳鳴再訓練治療', '耳鸣再训练治疗', 'Tinnitus Retraining Therapy (TRT)'),
      '보청기': row('補聴器', '助聽器', '助听器', 'Hearing Aid'),
      '인유두종바이러스 백신': row('HPVワクチン', 'HPV疫苗', 'HPV疫苗', 'HPV Vaccine'),
      '가다실': row('ガーダシル', 'Gardasil（HPV疫苗）', '佳达修（HPV疫苗）', 'Gardasil (HPV Vaccine)'),
      '독감 백신': row('インフルエンザワクチン', '流感疫苗', '流感疫苗', 'Flu Vaccine'),
      '4가 독감 백신': row('4価インフルエンザワクチン', '四價流感疫苗', '四价流感疫苗', 'Quadrivalent Flu Vaccine'),
      '대상포진 백신': row('帯状疱疹ワクチン', '帶狀疱疹疫苗', '带状疱疹疫苗', 'Shingles Vaccine'),
      '싱그릭스': row('シングリックス', 'Shingrix（帶狀疱疹疫苗）', '欣安立适（带状疱疹疫苗）', 'Shingrix (Shingles Vaccine)'),
      '폐렴구균 백신': row('肺炎球菌ワクチン', '肺炎鏈球菌疫苗', '肺炎球菌疫苗', 'Pneumococcal Vaccine'),
      '비타민 주사': row('ビタミン注射', '維生素注射', '维生素注射', 'Vitamin Injection'),
      '신경주사': row('神経注射', '神經注射', '神经注射', 'Nerve Injection'),
      '수액 요법': row('点滴療法', '點滴療程', '输液疗程', 'IV Drip Therapy'),
      '비타민 수액': row('ビタミン点滴', '維生素點滴', '维生素输液', 'Vitamin IV Drip'),
      '비타민D 검사': row('ビタミンD検査', '維生素D檢測', '维生素D检测', 'Vitamin D Test'),
      'MTHFR 유전자 검사': row('MTHFR遺伝子検査', 'MTHFR基因檢測', 'MTHFR基因检测', 'MTHFR Genetic Test'),
      '보톡스': row('ボトックス注射', '肉毒桿菌注射', '肉毒杆菌注射', 'Botox Injection'),
      '턱 보톡스': row('顎ボトックス', '下巴肉毒桿菌', '下巴肉毒杆菌', 'Jaw Botox'),
      '설하면역요법': row('舌下免疫療法', '舌下免疫療法', '舌下免疫治疗', 'Sublingual Immunotherapy'),
      '알레르기 면역치료': row('アレルギー免疫療法', '過敏免疫治療', '过敏免疫治疗', 'Allergy Immunotherapy'),
      '고막 패치술': row('鼓膜パッチ術', '耳膜修補貼片', '鼓膜贴片修补术', 'Tympanic Membrane Patching'),
      '코 지혈술': row('鼻出血止血術', '鼻出血止血術', '鼻出血止血术', 'Epistaxis Control'),
      '비강 내시경': row('鼻内視鏡', '鼻內視鏡', '鼻内镜', 'Nasal Endoscopy')
    }
  };

  const norm = s => String(s).replace(/\s+/g, '');
  for (const kind of Object.keys(DATA)) {
    const table = {};
    for (const [k, v] of Object.entries(DATA[kind])) table[norm(k)] = v;
    DATA[kind] = table;
  }

  /* ───────────────────────── 상태·언어 판별 ───────────────────────── */
  function normalize(v) {
    if (!v) return null;
    const s = String(v).trim().toLowerCase().replace(/_/g, '-');
    if (s === 'ko' || s === 'kr' || s === 'ko-kr') return 'ko';
    if (s === 'ja' || s === 'jp' || s === 'ja-jp') return 'ja';
    if (s === 'zh-tw' || s === 'zh-hant' || s === 'zh-hant-tw' || s === 'tw' || s === 'cht') return 'zh-TW';
    if (s === 'zh-cn' || s === 'zh-hans' || s === 'zh-hans-cn' || s === 'zh' || s === 'cn' || s === 'chs') return 'zh-CN';
    if (s === 'en' || s === 'en-us' || s === 'en-gb') return 'en';
    return null;
  }

  function readSaved() {
    try { return normalize(localStorage.getItem(STORAGE_KEY)); } catch (e) { return null; }
  }
  function save(l) {
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) { /* 저장소가 막힌 환경은 무시 */ }
  }

  const listeners = [];
  const params = new URLSearchParams(location.search);
  const fromQuery = normalize(params.get('lang'));
  const isPreview = params.has('preview');

  // URL의 ?lang 우선 → (미리보기 프레임은 한국어 유지) → localStorage → ko
  let lang = fromQuery || (isPreview ? 'ko' : readSaved()) || 'ko';
  if (fromQuery) save(fromQuery);

  function safe(fn, fallback) {
    try { return fn(); } catch (e) { return fallback; }
  }

  function t(key, vars) {
    const d = DICT[lang] || DICT.ko;
    let v = d[key];
    if (v == null) v = DICT.ko[key];
    if (v == null) return key;
    if (vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? '' : vars[k]));
    return v;
  }

  function data(kind, value) {
    if (value == null) return value;
    if (lang === 'ko') return value;
    const table = DATA[kind];
    if (!table) return value;
    const hit = table[norm(value)] || table[String(value).trim()];
    return hit && hit[lang] ? hit[lang] : value;
  }

  function formatPrice(n) {
    const raw = String(n == null ? '' : n).trim();
    const num = Number(raw);
    if (!raw || !isFinite(num)) return String(n == null ? '' : n);
    const locale = { ko: 'ko-KR', ja: 'ja-JP', 'zh-TW': 'zh-TW', 'zh-CN': 'zh-CN', en: 'en-US' }[lang] || 'ko-KR';
    const s = num.toLocaleString(locale);
    if (lang === 'en') return '₩' + s;
    const unit = { ko: '원', ja: 'ウォン', 'zh-TW': '韓元', 'zh-CN': '韩元' }[lang] || '원';
    return s + unit;
  }

  function applyStatic() {
    const doc = document;
    doc.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
    doc.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    doc.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    doc.querySelectorAll('[data-i18n-alt]').forEach(el => { el.setAttribute('alt', t(el.getAttribute('data-i18n-alt'))); });
    doc.querySelectorAll('[data-i18n-title]').forEach(el => { el.setAttribute('title', t(el.getAttribute('data-i18n-title'))); });
    const desc = doc.getElementById('metaDesc');
    if (desc) desc.setAttribute('content', t('meta.desc'));
    doc.title = t('meta.title');
  }

  function syncUI() {
    document.querySelectorAll('[data-lang]').forEach(b => {
      const on = b.getAttribute('data-lang') === lang;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('on', on);
    });
    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;
    const code = document.getElementById('langCode');
    if (code) code.textContent = CODES[lang] || lang;
  }

  function updateUrl() {
    if (!window.history || !history.replaceState) return;
    try {
      const u = new URL(location.href);
      u.searchParams.set('lang', lang);
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) { /* file:// 등에서는 무시 */ }
  }

  function setLang(next, opts) {
    const l = normalize(next);
    if (!l) return;
    const changed = l !== lang;
    lang = l;
    document.documentElement.setAttribute('lang', HTML_LANG[l]);
    if (opts && opts.fromUser) {
      save(l);
      updateUrl();
    }
    syncUI();
    applyStatic();
    if (changed || (opts && opts.force)) {
      listeners.slice().forEach(fn => safe(() => fn(l), undefined));
    }
  }

  function bind() {
    document.querySelectorAll('[data-lang]').forEach(b => {
      b.addEventListener('click', () => setLang(b.getAttribute('data-lang'), { fromUser: true }));
    });
    const sel = document.getElementById('langSelect');
    if (sel) sel.addEventListener('change', () => setLang(sel.value, { fromUser: true }));
  }

  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }

  // 초기 적용
  document.documentElement.setAttribute('lang', HTML_LANG[lang]);
  bind();
  syncUI();
  applyStatic();

  window.CHAM_I18N = {
    languages: LANGS,
    names: NAMES,
    codes: CODES,
    get lang() { return lang; },
    getLang: () => lang,
    setLang: (l) => setLang(l, { fromUser: true }),
    t,
    data,
    formatPrice,
    applyStatic,
    onChange,
    normalize
  };
})();
