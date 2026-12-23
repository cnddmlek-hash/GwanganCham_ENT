# 광안참이비인후과 무료 관리자 페이지 연결 (5단계)

구글 시트 **`광안참이비인후과_홈페이지_관리`** (`cnddmlek@gmail.com`)는 이미 만들어져 있습니다.
- 시트 ID: `1S2g8xjHZx_zN7DeayZ7dZgkfLsPEp4CcnRGfYsq6zQY`
- 시트 주소: https://docs.google.com/spreadsheets/d/1S2g8xjHZx_zN7DeayZ7dZgkfLsPEp4CcnRGfYsq6zQY/edit
- `config` 탭: A열 `key` / B열 `value` — `draft_json`, `live_json`, `rev`, `updated`, `published`, `admin_note`

> 이 시트의 `draft_json`·`live_json` 은 Apps Script가 읽고 쓰는 정본입니다. 시트에서 직접 고치지 마세요.

## 1. Apps Script 프로젝트 열기
구글 시트에서 **확장 프로그램 → Apps Script** 를 눌러 새 프로젝트를 엽니다(또는 https://script.google.com → 새 프로젝트). 프로젝트 이름을 `광안참이비인후과_홈페이지_API` 로 바꿉니다.

## 2. 코드 붙여넣기
편집기의 기본 `Code.gs` 내용을 모두 지우고, 이 저장소의 **`apps-script/Code.gs` 전체 내용**을 그대로 붙여넣은 뒤 저장(💾)합니다.

## 3. 관리자 비밀번호 설정 (스크립트 속성)
왼쪽 **프로젝트 설정(⚙️) → 스크립트 속성 → 속성 추가**:
- 속성: `ADMIN_PASSWORD`
- 값: 원하는 관리자 비밀번호 (앞뒤 공백 없이)

저장을 누릅니다. 비밀번호는 코드·저장소·시트 어디에도 적지 않습니다.

## 4. 웹 앱으로 배포
오른쪽 위 **배포 → 새 배포 → 유형 선택(⚙️) → 웹 앱**:
- 설명: `광안참 홈페이지 관리 API`
- 실행 계정: **나**
- 액세스 권한: **모든 사용자** (Anyone)

**배포** → 처음 한 번은 권한 검토/허용을 진행합니다. 완료되면 나오는 **웹 앱 URL**
(`https://script.google.com/macros/s/…/exec`)을 복사합니다.

확인: 브라우저 주소창에 `복사한URL?action=health` 를 열어 `{"ok":true,"rev":"1",…}` 가 보이면 정상입니다.

## 5. 홈페이지에 주소 연결
`projects/gwangan-cham-ent/config.js` 파일의 `API_URL` 에 복사한 `/exec` 주소를 넣고 커밋·푸시합니다.

```js
window.CHAM_CONFIG = { API_URL: 'https://script.google.com/macros/s/…/exec' };
```

이제 `https://cnddmlek-hash.github.io/GwanganCham_ENT/admin/` 에서 그 비밀번호로 로그인해
6개 메뉴를 편집 → **초안 저장 / 홈페이지 반영** 하면 홈페이지에 바로 적용됩니다.

- 사진은 내 드라이브의 **`광안참이비인후과_홈페이지_사진`** 폴더(없으면 자동 생성)에 저장되고 링크 공개 보기로 설정됩니다.
- 코드를 고친 뒤에는 **배포 → 배포 관리 → 새 버전** 으로 다시 배포해야 반영됩니다.
- `config.js` 의 `API_URL` 을 비워 두면 관리자 페이지는 **체험용 미리보기 모드**로만 동작합니다.
