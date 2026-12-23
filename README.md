# 광안참이비인후과의원 홈페이지

- 라이브: https://cnddmlek-hash.github.io/GwanganCham_ENT/
- 관리자 페이지: https://cnddmlek-hash.github.io/GwanganCham_ENT/admin/

## 구성
- `index.html` · `style.css` · `main.js` · `model.js` · `content.js` — 환자용 홈페이지
- `config.js` — 관리자 백엔드(Google Apps Script 웹 앱) 주소 `API_URL` 한 줄 설정
- `admin/` — 무료 관리자 페이지 (진료시간 · 의료진 · 병원 사진 · 공지사항 · 휴진 팝업 · 비급여 가격)
- `apps-script/Code.gs` · `apps-script/SETUP.md` — Google Sheets + Apps Script 백엔드와 5단계 연결 안내

## 관리자 백엔드
- 구글 시트 `광안참이비인후과_홈페이지_관리` > `config` 탭이 데이터 정본입니다.
- `config.js`의 `API_URL`이 비어 있으면 관리자 페이지는 **체험용 미리보기 모드**로만 동작합니다.
- 연결 방법은 [`apps-script/SETUP.md`](apps-script/SETUP.md) 참고.
