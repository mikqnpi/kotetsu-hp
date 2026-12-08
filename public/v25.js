// v25 で足した部品の動き。最新の配信・動画・ショートのタブ（JS が無いときは 3 つの一覧を縦に並べて見せる）、サンプルボイスを同時に 1 本だけ鳴らすこと、動画をページの中で再生すること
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
      if (type === 'ended') { a.currentTime = 0; }
      paint(a);
    }, true);
  }
})();
(() => {
  // 動画のカード（PICK UP・新着・作品アーカイブ・実績）を押したら、ページの中の窓で再生する（youtube-nocookie）。
  // 修飾キー付き・中ボタンの押し方と、JS が無いときは、今までどおり YouTube を新しいタブで開く。窓を閉じたら iframe を消して音も止める
  if (!('HTMLDialogElement' in window)) return;
  const idOf = (href) => {
    try {
      const u = new URL(href, location.href);
      if (!/^(www\.)?youtube\.com$/.test(u.hostname)) return null;
      if (u.pathname === '/watch') { const v = u.searchParams.get('v'); return /^[\w-]{11}$/.test(v || '') ? { id: v, short: false } : null; }
      const m = /^\/shorts\/([\w-]{11})$/.exec(u.pathname);
      return m ? { id: m[1], short: true } : null;
    } catch { return null; }
  };
  let dlg = null;
  const make = () => {
    dlg = document.createElement('dialog');
    dlg.className = 'yt-th';
    dlg.setAttribute('aria-labelledby', 'yt-th-t');
    dlg.innerHTML = '<div class="yt-th-h"><p class="yt-th-t" id="yt-th-t"></p><button class="yt-th-x" type="button" aria-label="閉じる">×</button></div><div class="yt-th-f"></div><p class="yt-th-o"><a class="yt-th-a" target="_blank" rel="noopener noreferrer">YouTubeで開く<span class="sr-only">（新しいタブで開く）</span></a></p>';
    document.body.append(dlg);
    dlg.querySelector('.yt-th-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { dlg.querySelector('.yt-th-f').textContent = ''; });
  };
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a.op-card, a.oc-a, a.wcard-a');
    if (!a || a.closest('[data-hpid]')) return; // MiqEdit の編集画面（要素に data-hpid が付く）では、カードを選べるように窓を開かない
    const v = idOf(a.href);
    if (!v) return;
    e.preventDefault();
    if (!dlg) make();
    const t = (a.querySelector('[data-work-title], .op-t, .oc-t, .wcard-t')?.textContent || '').trim() || 'YouTube';
    dlg.classList.toggle('is-short', v.short);
    dlg.querySelector('.yt-th-t').textContent = t;
    dlg.querySelector('.yt-th-a').href = a.href;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`;
    f.title = t;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    const box = dlg.querySelector('.yt-th-f');
    box.textContent = '';
    box.append(f);
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.yt-th-x').focus();
  });
})();
(() => {
  // 依頼ページ：レシートの「DMに書いていただきたいこと」を、1 行ずつの文にしてクリップボードへ写す（項目は HTML にあるので、MiqEdit で直せる）
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const box = b.closest('section') || document, src = box.querySelector('[data-copy-src]'), st = box.querySelector('.rcpt-copy-st');
    if (!src) return;
    const text = [...src.querySelectorAll('li')].map((li) => li.textContent.trim()).join('\n') + '\n';
    const say = (m) => { if (st) st.textContent = m; };
    if (!navigator.clipboard?.writeText) { say('コピーできませんでした。お手数ですが、上の項目を書き写してください。'); return; }
    navigator.clipboard.writeText(text).then(() => say('コピーしました。XのDMに貼り付けてお使いください。'), () => say('コピーできませんでした。お手数ですが、上の項目を書き写してください。'));
  });
})();
