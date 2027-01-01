# 광안참이비인후과의원 홈페이지

- 라이브: https://cnddmlek-hash.github.io/GwanganCham_ENT/
- 관리자 페이지: https://cnddmlek-hash.github.io/GwanganCham_ENT/admin/

## 구성
- `index.html` · `style.css` · `main.js` · `model.js` · `content.js` · `space.js` — 환자용 홈페이지
- `spaces/` — 공간 안내(#space) 갤러리 이미지 (실제 완공 전 인테리어 3D 제안 이미지, WebP). 카드를 누르면 `#spaceView` 라이트박스로 크게 봅니다.
- `config.js` — 관리자 백엔드(Google Apps Script 웹 앱) 주소 `API_URL` 한 줄 설정
- `admin/` — 무료 관리자 페이지 (진료시간 · 의료진 · 병원 사진 · 공지사항 · 휴진 팝업 · 비급여 가격)
- `apps-script/Code.gs` · `apps-script/SETUP.md` — Google Sheets + Apps Script 백엔드와 5단계 연결 안내

## 관리자 백엔드
- 구글 시트 `광안참이비인후과_홈페이지_관리` > `config` 탭이 데이터 정본입니다.
- `config.js`의 `API_URL`이 비어 있으면 관리자 페이지는 **체험용 미리보기 모드**로만 동작합니다.
- 연결 방법은 [`apps-script/SETUP.md`](apps-script/SETUP.md) 참고.

## 5개 국어 지원
- `i18n.js` — 한국어(`ko`) · 일본어(`ja`) · 번체 중국어(`zh-TW`) · 간체 중국어(`zh-CN`) · 영어(`en`) 문구 사전과 언어 선택기.
- 주소 뒤에 `?lang=ko|ja|zh-TW|zh-CN|en`을 붙이면 해당 언어로 열립니다. 쿼리가 없으면 마지막 선택 언어(localStorage) → 기본 한국어 순으로 적용됩니다.
- 관리자 페이지에서 새로 입력한 공지·의료진 소개·비급여 항목 등은 자동 번역되지 않고 입력한 원문 그대로 표시됩니다(기본 요일·기본 사진 설명·기본 비급여 항목 등 사전에 있는 항목만 번역).
