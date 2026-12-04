// v25 で足した部品の動き。最新の配信・動画・ショートのタブ（JS が無いときは 3 つの一覧を縦に並べて見せる）と、サンプルボイスを同時に 1 本だけ鳴らすこと
(() => {
  const root = document.getElementById('latest');
  if (!root) return;
  const list = root.querySelector('.lt-tabs');
  const tabs = [...root.querySelectorAll('.lt-tab')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  if (!list || !tabs.length || panels.some((p) => !p)) return;
  const pick = (i, focus) => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i, false));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length, k = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); pick(k, true);
    });
  });
  root.classList.add('lt-js');
  list.hidden = false;
  pick(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')), false);
})();
(() => {
  // サンプルボイス：自前の再生ボタン（JS が無いときはブラウザーの再生欄）。押した 1 本だけを鳴らし、ほかは止める。
  // 項目は MiqEdit で複製・並べ替えされるので、document で受けて、押された項目の audio を探す
  document.documentElement.classList.add('vs-js'); // 自前のボタンはこのスクリプトが読めたときだけ出す（読めなければブラウザーの再生欄）
  const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const itemOf = (a) => a.closest('.vs__item');
  const label = (li, playing) => {
    const b = li.querySelector('.vs__play'); if (!b) return;
    const t = (li.querySelector('.vs__t')?.textContent || '').trim();
    b.setAttribute('aria-label', `${t}を${playing ? '一時停止' : '再生'}`);
  };
  const paint = (a) => {
    const li = itemOf(a); if (!li) return;
    const f = li.querySelector('.vs__fill'), tm = li.querySelector('.vs__time');
    if (f) f.style.width = a.duration ? `${(a.currentTime / a.duration) * 100}%` : '0';
    if (tm) tm.textContent = fmt(a.currentTime);
  };
  for (const li of document.querySelectorAll('.vs__item')) label(li, false);
  // プレーヤーの盤のラベル：最初は 1 枚目のジャケットの絵（ジャケットは MiqEdit で差し替わるので、ページの絵から取る）
  const setLabel = (rc, li) => { const lab = rc?.querySelector('.rc-label'), img = li?.querySelector('.vs__img'); if (lab && img) lab.style.backgroundImage = `url("${img.currentSrc || img.src}")`; };
  for (const rc of document.querySelectorAll('.rc')) { const first = rc.querySelector('.vs__item'), img = first?.querySelector('.vs__img'); if (img?.complete) setLabel(rc, first); else img?.addEventListener('load', () => { if (!rc.classList.contains('is-on')) setLabel(rc, first); }, { once: true }); }
  // 盤の下の題：盤に映っているジャケットの題を出す（最初は 1 枚目。題は MiqEdit で変わるので、ページから取る）
  for (const rc of document.querySelectorAll('.rc')) { const now = rc.querySelector('.rc-now-t'), t = rc.querySelector('.vs__item .vs__t'); if (now && t) now.textContent = now.dataset.idle = t.textContent.trim(); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.vs__play'); if (!b) return;
    const li = b.closest('.vs__item'), a = li?.querySelector('audio.vs__a'); if (!a) return;
    if (li.classList.contains('is-error')) return;
    if (a.paused) a.play().catch(() => {}); else a.pause(); // 再生できないときは error のイベントで知らせる
  });
  // 音声のファイルが読めないとき：ボタンを止め、読み上げと時間の欄で知らせる
  document.addEventListener('error', (e) => {
    const a = e.target; if (!(a instanceof HTMLAudioElement) || !a.matches('.vs__a')) return;
    const li = itemOf(a); if (!li) return;
    li.classList.remove('is-playing'); li.classList.add('is-error');
    const b = li.querySelector('.vs__play'), tm = li.querySelector('.vs__time');
    if (b) { b.setAttribute('aria-label', `${(li.querySelector('.vs__t')?.textContent || '').trim()}は、いま再生できません`); b.setAttribute('aria-disabled', 'true'); }
    if (tm) tm.textContent = '再生不可';
    const rc = li.closest('.rc'); // プレーヤーも止める（読み込みの失敗では pause が来ない）
    if (rc) { rc.classList.toggle('is-on', !!rc.querySelector('.vs__item.is-playing')); const now = rc.querySelector('.rc-now-t'); if (now && !rc.classList.contains('is-on')) { now.textContent = now.dataset.idle || now.textContent; setLabel(rc, rc.querySelector('.vs__item')); } }
    const st = li.querySelector('.vs__st'); if (st) st.textContent = `${(li.querySelector('.vs__t')?.textContent || '').trim()}は、いま再生できません。`;
  }, true);
  for (const type of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata']) {
    document.addEventListener(type, (e) => {
      const a = e.target;
      if (!(a instanceof HTMLAudioElement) || !a.matches('.vs__a')) return;
      const li = itemOf(a);
      if (li?.classList.contains('is-error')) return; // 読めないと知らせた項目は、そのまま
      if (type === 'play') for (const o of document.querySelectorAll('audio.vs__a')) if (o !== a) o.pause();
      if (type === 'play' || type === 'pause' || type === 'ended') { li?.classList.toggle('is-playing', type === 'play'); if (li) label(li, type === 'play'); }
      // カウンターのプレーヤー：押されたジャケットの絵と題を映し、鳴っている間だけ針をのせて回す
      const rc = li?.closest('.rc');
      if (rc && type === 'play') {
        const now = rc.querySelector('.rc-now-t');
        setLabel(rc, li);
        if (now) now.textContent = (li.querySelector('.vs__t')?.textContent || '').trim();
      }
      if (rc && (type === 'play' || type === 'pause' || type === 'ended')) rc.classList.toggle('is-on', !!rc.querySelector('.vs__item.is-playing'));
      if (type === 'ended') { a.currentTime = 0; }
      paint(a);
    }, true);
  }
})();
