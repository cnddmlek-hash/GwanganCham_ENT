/* 공간 안내 갤러리 — 카드를 누르면 <dialog id="spaceView">로 원본을 크게 본다. */
(function () {
  'use strict';
  const view = document.getElementById('spaceView');
  if (!view) return;
  const I18N = window.CHAM_I18N;
  const T = (key, fallback) => (I18N ? I18N.t(key) : (fallback == null ? key : fallback));
  const img = document.getElementById('spaceViewImg');
  const title = document.getElementById('spaceViewTitle');
  const sub = document.getElementById('spaceViewSub');
  let current = null;

  function paint() {
    if (!current) return;
    const name = T(current.getAttribute('data-space-title'), '');
    img.src = current.getAttribute('data-space-img');
    img.alt = name;
    title.textContent = name;
    sub.textContent = T(current.getAttribute('data-space-sub'), '');
  }

  document.querySelectorAll('#space button[data-space-img]').forEach(btn => {
    btn.addEventListener('click', () => {
      current = btn;
      paint();
      if (!view.open) view.showModal();
    });
  });

  // 언어를 바꾸면 열려 있는 라이트박스의 이름·설명도 새 언어로 다시 그린다.
  if (I18N && I18N.onChange) I18N.onChange(paint);
})();
