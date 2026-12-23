/**
 * 광안참이비인후과의원 홈페이지 관리자 API (Google Apps Script)
 *
 * - 데이터 정본: Google Sheet "광안참이비인후과_홈페이지_관리" > config 탭 (A열 key / B열 value)
 * - 관리자 비밀번호: Script Properties > ADMIN_PASSWORD (코드에 평문 비밀번호를 두지 않음)
 * - 사진: Google Drive 폴더 "광안참이비인후과_홈페이지_사진" (파일은 링크 공개 보기)
 * - 설정 방법: apps-script/SETUP.md 참고
 *
 * 응답 형식: ContentService 는 HTTP 상태 코드를 지정할 수 없으므로
 * 모든 응답은 HTTP 200 + JSON 으로 돌려주고, 결과 코드는 JSON 의 status 필드에 담는다.
 *   성공: { ok: true, ... }
 *   실패: { ok: false, status: 400|401|403|409|413|500|503, code: "...", error: "안내 문구" }
 */
const SHEET_ID = '1S2g8xjHZx_zN7DeayZ7dZgkfLsPEp4CcnRGfYsq6zQY';
const SHEET_NAME = 'config';
const PHOTO_FOLDER_NAME = '광안참이비인후과_홈페이지_사진';
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_JSON_CHARS = 300000;
const MAX_ROWS = 150;
const MAX_PHOTOS = 24;
const CELL_CHUNK = 45000; // Google Sheets 셀당 50,000자 제한에 대한 여유분
const CELL_SLOTS = 12;    // B열부터 이어서 저장하는 조각 수 (약 54만자까지)

function doGet(e) {
  try {
    const action = String((e && e.parameter && e.parameter.action) || '');
    const sheet = getConfigSheet_();
    if (action === 'live') {
      const live = readJson_(readConfig_(sheet).live);
      if (!live) return fail_(500, 'NO_LIVE', '게시된 홈페이지 데이터가 없습니다.');
      return json_(live);
    }
    if (action === 'health') {
      const cfg = readConfig_(sheet);
      return json_({ ok: true, rev: cfg.rev, updated: cfg.updated, published: cfg.published });
    }
    return fail_(400, 'BAD_REQUEST', '지원하지 않는 요청입니다.');
  } catch (err) {
    return fail_(500, 'SERVER_ERROR', '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
  }
}

function doPost(e) {
  try {
    const body = parseBody_(e);
    if (!body) return fail_(400, 'BAD_REQUEST', '요청 형식이 올바르지 않습니다.');

    const saved = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
    if (!saved) {
      return fail_(403, 'NO_PASSWORD', '관리자 비밀번호가 아직 설정되지 않았습니다. Apps Script 프로젝트 설정 > 스크립트 속성에 ADMIN_PASSWORD를 추가해 주세요.');
    }
    if (typeof body.pw !== 'string' || body.pw !== saved) {
      return fail_(401, 'AUTH', '비밀번호가 맞지 않습니다.');
    }

    const action = String(body.action || '');
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) return fail_(503, 'BUSY', '다른 저장이 진행 중입니다. 잠시 후 다시 시도해 주세요.');
    try {
      const sheet = getConfigSheet_();
      if (action === 'manage') return json_(manage_(sheet));
      if (action === 'save') return json_(save_(sheet, body));
      if (action === 'photo') return json_(photo_(body));
      return fail_(400, 'BAD_REQUEST', '지원하지 않는 요청입니다.');
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return fail_(500, 'SERVER_ERROR', '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
  }
}

/* ---------- 응답 ---------- */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function fail_(status, code, message) {
  return json_({ ok: false, status: status, code: code, error: message });
}

function parseBody_(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return null;
    const body = JSON.parse(e.postData.contents);
    return body && typeof body === 'object' ? body : null;
  } catch (err) {
    return null;
  }
}

/* ---------- 시트 읽기·쓰기 ---------- */

function getConfigSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() < 2) initConfig_(sheet);
  return sheet;
}

function readConfig_(sheet) {
  const last = sheet.getLastRow();
  if (!last) return { draft: null, live: null, rev: '', updated: '', published: '' };
  const width = Math.max(sheet.getLastColumn(), CELL_SLOTS + 1);
  const values = sheet.getRange(1, 1, last, width).getValues();
  const map = {};
  for (let r = 1; r < values.length; r++) {
    const key = String(values[r][0] || '').trim();
    if (!key) continue;
    const parts = [];
    for (let c = 1; c < width; c++) {
      const v = values[r][c];
      if (v === '' || v === null || v === undefined) continue;
      parts.push(typeof v === 'string' ? v : String(v));
    }
    map[key] = parts.join('');
  }
  return {
    draft: parseJson_(map['draft_json']),
    live: parseJson_(map['live_json']),
    rev: String(map['rev'] || ''),
    updated: String(map['updated'] || ''),
    published: String(map['published'] || '')
  };
}

function setValue_(sheet, key, value) {
  const last = sheet.getLastRow();
  let row = 0;
  if (last > 0) {
    const keys = sheet.getRange(1, 1, last, 1).getValues();
    for (let i = 0; i < keys.length; i++) {
      if (String(keys[i][0]).trim() === key) { row = i + 1; break; }
    }
  }
  if (!row) {
    row = Math.max(last, 1) + 1;
    sheet.getRange(row, 1).setValue(key);
  }
  const str = value === null || value === undefined ? '' : String(value);
  const chunks = [];
  for (let i = 0; i < str.length; i += CELL_CHUNK) chunks.push(str.slice(i, i + CELL_CHUNK));
  if (!chunks.length) chunks.push('');
  if (chunks.length > CELL_SLOTS) throw new Error('DATA_TOO_LONG');
  const blank = [];
  for (let i = 0; i < CELL_SLOTS; i++) blank.push('');
  sheet.getRange(row, 2, 1, CELL_SLOTS).setValues([blank]);
  sheet.getRange(row, 2, 1, chunks.length).setValues([chunks]);
}

function parseJson_(text) {
  if (!text) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' ? v : null;
  } catch (err) {
    return null;
  }
}

function initConfig_(sheet) {
  if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, 2).setValues([['key', 'value']]);
  const days = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일 · 공휴일', '점심시간'];
  const base = {
    hours: days.map(function (day) { return { day: day, time: '' }; }),
    staff: [],
    photos: [
      { title: '귀 · 코 · 목 진료', photo: 'front.webp' },
      { title: '접수 · 대기 공간', photo: 'lobby.webp' },
      { title: '진료실', photo: 'room.webp' }
    ],
    news: [],
    popups: [],
    fees: []
  };
  const text = JSON.stringify(base);
  setValue_(sheet, 'draft_json', text);
  setValue_(sheet, 'live_json', text);
  setValue_(sheet, 'rev', '1');
  setValue_(sheet, 'updated', '');
  setValue_(sheet, 'published', '');
  setValue_(sheet, 'admin_note', '이 시트는 광안참이비인후과 홈페이지 관리 데이터입니다. A열 key / B열 value. draft_json·live_json은 Apps Script(Code.gs)가 읽고 쓰는 정본이므로 직접 수정하지 마세요. 관리자 비밀번호는 Apps Script 프로젝트 설정 > 스크립트 속성의 ADMIN_PASSWORD에 넣습니다.');
}

/* ---------- API 동작 ---------- */

function manage_(sheet) {
  const cfg = readConfig_(sheet);
  return { ok: true, draft: cfg.draft, live: cfg.live, rev: cfg.rev, updated: cfg.updated, published: cfg.published };
}

function save_(sheet, body) {
  const data = body.data;
  const rev = typeof body.rev === 'string' ? body.rev : String(body.rev || '');
  const publish = body.publish === true;
  if (!validData_(data)) return fail_(400, 'INVALID', '입력 항목과 기간, 금액을 확인해 주세요.');
  const json = JSON.stringify(data);
  if (json.length > MAX_JSON_CHARS) return fail_(400, 'INVALID', '입력 내용이 너무 많습니다.');

  const cfg = readConfig_(sheet);
  if (cfg.rev !== rev) {
    return fail_(409, 'CONFLICT', '다른 창에서 수정했습니다. 입력 내용을 복사한 후 새로고침해 주세요.');
  }
  const now = new Date().toISOString();
  const nextRev = String(Date.now());
  setValue_(sheet, 'draft_json', json);
  if (publish) setValue_(sheet, 'live_json', json);
  setValue_(sheet, 'rev', nextRev);
  setValue_(sheet, 'updated', now);
  if (publish) setValue_(sheet, 'published', now);
  return {
    ok: true,
    draft: data,
    live: publish ? data : cfg.live,
    rev: nextRev,
    updated: now,
    published: publish ? now : cfg.published
  };
}

function photo_(body) {
  const raw = typeof body.image === 'string' ? body.image.replace(/^data:image\/jpeg;base64,/, '') : '';
  if (!raw) return fail_(400, 'BAD_PHOTO', '사진을 확인해 주세요.');
  if (raw.length > Math.ceil(MAX_PHOTO_BYTES / 3) * 4 + 16) return fail_(413, 'TOO_LARGE', '4MB 이하 사진을 선택해 주세요.');
  let bytes;
  try { bytes = Utilities.base64Decode(raw); } catch (err) { return fail_(400, 'BAD_PHOTO', '사진을 확인해 주세요.'); }
  if (bytes.length > MAX_PHOTO_BYTES) return fail_(413, 'TOO_LARGE', '4MB 이하 사진을 선택해 주세요.');
  if (bytes.length < 4 || (bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8 || (bytes[2] & 255) !== 0xFF) {
    return fail_(400, 'BAD_PHOTO', 'JPG 사진을 확인해 주세요.');
  }
  const folder = getPhotoFolder_();
  const file = folder.createFile(Utilities.newBlob(bytes, 'image/jpeg', 'cham-' + Date.now() + '.jpg'));
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {}
  const id = file.getId();
  return { ok: true, photo: 'https://lh3.googleusercontent.com/d/' + id, id: id };
}

function getPhotoFolder_() {
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFolder(PHOTO_FOLDER_NAME);
}

/* ---------- 검증 ---------- */

function validData_(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const schema = {
    hours: ['day', 'time'],
    staff: ['name', 'role', 'bio', 'photo'],
    photos: ['title', 'photo'],
    news: ['title', 'date', 'body'],
    popups: ['title', 'start', 'end', 'body', 'active'],
    fees: ['item', 'price', 'note']
  };
  const names = Object.keys(schema);
  if (Object.keys(data).length !== names.length) return false;
  for (let k = 0; k < names.length; k++) {
    const name = names[k];
    const rows = data[name];
    if (!Array.isArray(rows) || rows.length > MAX_ROWS) return false;
    if (name === 'photos' && (rows.length < 3 || rows.length > MAX_PHOTOS)) return false;
    const fields = schema[name];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row || typeof row !== 'object' || Array.isArray(row)) return false;
      if (Object.keys(row).length !== fields.length) return false;
      for (let f = 0; f < fields.length; f++) {
        const key = fields[f];
        const v = row[key];
        if (key === 'active') {
          if (typeof v !== 'boolean') return false;
          continue;
        }
        if (typeof v !== 'string' || v.length > 4000) return false;
        if (key === 'photo' && v && !validPhotoUrl_(v)) return false;
        if ((key === 'start' || key === 'end' || key === 'date') && v && !/^\d{4}-\d\d-\d\d$/.test(v)) return false;
      }
      if (name === 'photos' && !row.photo) return false;
      if (name === 'popups' && row.active && (!row.start || !row.end || row.start > row.end || !row.title.trim())) return false;
      if (name === 'fees' && !/^\d{1,12}$/.test(row.price)) return false;
    }
  }
  return true;
}

function validPhotoUrl_(v) {
  if (/^(front\.webp|room\.webp|lobby\.webp)$/.test(v)) return true;
  if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[A-Za-z0-9_-]{10,}$/.test(v)) return true;
  if (/^https:\/\/drive\.google\.com\/(file\/d\/[A-Za-z0-9_-]{10,}(\/view)?|uc\?[^\s"'<>]{1,200})$/.test(v)) return true;
  return false;
}
