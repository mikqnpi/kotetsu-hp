// F3 わんこのおみせ（副ラベルなし）。F2 の完成 HTML を受け取り、副ラベルを外して、同じことをレイアウトで伝える。文言は自然な日本語に直す。
// 見た目の規則（間隔の段、紙と箔）は F2 のまま。F2 の出力は変えない（CSS はすべて .f3 から始める）。
//
// 副ラベルの規則
//   名前   … 1 つの項目に付く名前は 1 つ（題）。種別・小カテゴリー・ハッシュタグ・札は付けない。
//   分類   … 見出しの下に並ぶこと自体が分類。見出しと同じ種別名を、行やリンクでくり返さない。
//   種類   … カテゴリーが混ざって並ぶ所（PICK UP）は、紙の色＋サムネイルの角のアイコンで伝える。色だけにしない。
//            アイコンは 1 カテゴリーに 1 つの絵（黒板・おしながき・面の見出し・メニュー・PICK UP で同じ絵）。
//   呼び名 … カテゴリーの名前は 1 つ（音楽・音声／配信アーカイブ／動画／イラスト／活動・案件実績）。
//   読み上げ … 見た目で外した副ラベルを aria-label でくり返さない。リンクの行き先が分からなくなる所だけ補う。
//   検索   … data-q は変えない。画面から外したタグ・小カテゴリー・前の呼び名でも、検索では出る。

// 置き換えた数が合わなければ止める（入れ子の span を取りこぼしたときに気づくため）
function swapN(html, re, to, n, what) {
  let k = 0;
  const out = html.replace(re, (...a) => { k++; return typeof to === 'function' ? to(...a) : to; });
  if (k !== n) throw new Error(`f3 ${what}: ${n} か所のはずが ${k} か所`);
  return out;
}
const must = (s, re, to, what) => { if (!re.test(s)) throw new Error('f3 not found: ' + what); return s.replace(re, to); };

// シールの位置と大きさ（-14・-12・-10、40、22）、メニューの行の高さ 52 と点線 2.5 は、間隔の段ではなく、物の大きさと既存の線に合わせた値。
const f3CSS = `
/* ===== PICK UP：分類の札の代わりに、カードの左上の角へカテゴリーのアイコンのシール（面の見出しと同じ丸・同じ絵）。サムネイルの字にかからないよう、角の外へ半分出す ===== */
.f3 .op-ic{position:absolute;left:-14px;top:-14px;z-index:4;display:grid;place-items:center;width:40px;height:40px;border:2px solid var(--cocoa);border-radius:50%;background:var(--chip-bg);color:var(--chip-fg);box-shadow:var(--shs-rest) rgba(0,0,0,.45);rotate:-8deg}
.f3 .op-ic .arc-ic{width:22px;height:22px}
@media (max-width:767px){.f3 .op-ic{left:-10px;top:-12px}}

/* ===== アーカイブ：今いる面は、見出し（アイコン＋名前）1 つで示す。行は 題＋説明 だけ ===== */
.f3 .arc-on:not(.is-search) .oc-ph{display:flex}
.f3 #archive .oc-ph{margin:var(--sp-24) 0 var(--sp-8);padding-bottom:var(--sp-12);border-bottom-width:2px}
.f3 .is-search .oc-panel+.oc-panel{margin-top:var(--sp-48)}
.f3 .oc-tx{gap:var(--sp-4)}
@media (max-width:1023px){.f3 .oc-cll{display:inline}}

/* ===== メニュー：作品アーカイブの 5 つは、字下げ・小さめの字・アイコンでまとめる ===== */
.f3 .m-sub{display:grid;margin-left:var(--sp-16);padding-left:var(--sp-8);border-left:2.5px dotted rgba(90,58,44,.45)}
.f3 .m-s{flex-direction:row;justify-content:flex-start;align-items:center;gap:var(--sp-12);min-height:52px}
.f3 .m-s .mi-l{font-size:20px}
.f3 .m-s .arc-ic{flex:none}
`;

export function f3Build(html, { swap, addCSS }) {
  // カテゴリーごとの絵と呼び名は、おしながきから取る（ここが 1 か所の元）
  const cats = {};
  for (const m of html.matchAll(/<a class="oc-cl" href="#(\w+)" data-go="\w+">(<svg class="arc-ic"[\s\S]*?<\/svg>)<span class="oc-cll">([^<]+)<\/span><span class="oc-cls">([^<]+)<\/span><\/a>/g)) cats[m[1]] = { svg: m[2], long: m[3], name: m[4] };
  const keys = Object.keys(cats);
  if (keys.length !== 5) throw new Error('f3: カテゴリーが 5 つ見つからない（' + keys.join(',') + '）');
  const byName = Object.fromEntries(keys.map((k) => [cats[k].name, k]));

  // ---------------------------------------------------------- TOP
  html = swap(html, /<nav class="rows" aria-label="本日のメニュー">/, '<nav class="rows" aria-label="作品とこてつの紹介">', 'board nav label');
  // 黒板のアイコンを、アーカイブと同じ絵にする（チョークの線で描く。枠は元の 56 のまま）
  html = swapN(html, /(<a class="row onsvg" data-entry="(\w+)"[^>]*>\s*)<svg class="d ri"[^>]*>[\s\S]*?<\/svg>/g, (m, head, k) => {
    if (k === 'profile') return m;
    if (!cats[k]) throw new Error('f3: 黒板の行 ' + k);
    const inner = cats[k].svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
    return `${head}<svg class="d ri" viewBox="0 0 56 56" data-decor data-name="chalk-${k}" aria-hidden="true" focusable="false" style="color:#f4f1ea"><g filter="url(#caf-chalk)" fill="none" stroke="#f4f1ea" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round" transform="translate(3 3) scale(2.1)">${inner}</g></svg>`;
  }, 6, 'board icons');
  // 表記は「子犬系」にそろえる（利用者の決定 2026-11-22。キャッチは元から子犬系）
  html = swap(html, /仔犬系/g, '子犬系', 'koinu');
  html = swap(html, /alt="窓から笑顔で迎える立ち絵"/, 'alt="窓から笑顔で迎えるこてつ"', 'hero alt');
  html = swap(html, /alt="立ち絵の胸から上"/, 'alt="こてつ（胸から上）"', 'profile alt');

  // ---------------------------------------------------------- PICK UP
  html = swap(html, / aria-label="PICK UP（おすすめ作品）"/, ' aria-label="PICK UP"', 'pick list label');
  html = swapN(html, /<li class="op-it"[\s\S]*?<\/li>/g, (li) => {
    const c = /<span class="op-cat"><svg[\s\S]*?<\/svg><span>([^<]+)<\/span><\/span>/.exec(li);
    const k = c && byName[c[1]];
    if (!k) throw new Error('f3: PICK UP のカテゴリー');
    li = must(li, /<span class="op-cats">[\s\S]*?<\/span>\s*(?=<span class="op-t )/, '', 'op-cats');
    li = must(li, /(<a class="op-card"[^>]*>)/, (m, a) => `${a}<span class="op-ic" aria-hidden="true">${cats[k].svg}</span>`, 'op-card');
    li = must(li, /aria-label="([^"]*)（YouTubeで開く）"/, (m, t) => `aria-label="${t}（${cats[k].name}、YouTubeで見る）"`, 'op-card label');
    return li.replace(/\s*<svg class="d op-stamp"[\s\S]*?<\/svg>/, ''); // 1 枚目だけの「おすすめ」の判。全部がおすすめの段なので外す
  }, 4, 'pick cards');
  if (/op-cats|op-sub|op-stamp/.test(html.slice(html.indexOf('<body')).replace(/<style[\s\S]*?<\/style>/g, ''))) throw new Error('f3: PICK UP の札が残っている');

  // ---------------------------------------------------------- アーカイブ
  html = swap(html, /\s*<p class="oc-bt" aria-hidden="true">おしながき<\/p>/, '', 'oshinagaki');
  html = swapN(html, /(<a class="oc-cl" href="#\w+" data-go="\w+"><svg class="arc-ic"[\s\S]*?<\/svg>)<span class="oc-cll">[^<]+<\/span><span class="oc-cls">([^<]+)<\/span>/g, (m, a, name) => `${a}<span class="oc-cll">${name}</span>`, 5, 'category names');
  html = swap(html, /\s*<div class="oc-status"><p class="oc-cur"><span data-cur>[^<]*<\/span><\/p><\/div>/, '', 'oc-status');
  html = swapN(html, /(<div class="oc-panel" id="(\w+)" data-panel="\w+" data-label=")[^"]*("[^>]*>\s*<h3 class="oc-ph">[\s\S]*?<span>)[^<]*(<\/span><\/h3>\s*<nav class="oc-mchips" aria-label=")[^"]*(">)/g,
    (m, a, k, b, c, d) => `${a}${cats[k].name}${b}${cats[k].name}${c}${cats[k].name}をしぼりこむ${d}`, 5, 'panel heads');
  // 行のチップ・小カテゴリー・ハッシュタグ。中に .kw の span が入るので、次の題（.oc-t）の直前までを 1 つとして外す
  const rows = (html.match(/<span class="oc-chips">/g) || []).length;
  html = swapN(html, /<span class="oc-chips">[\s\S]*?<\/span>(?=<span class="oc-t )/g, '', rows, 'row chips');
  if (!rows || /class="oc-(chips|chip|sub|tag)"/.test(html)) throw new Error('f3: 行の札が残っている');
  html = swap(html, /（YouTubeで開く）"/g, '（YouTubeで見る）"', 'row labels');
  // 「◯◯をすべて見る」：種別名は見出しにあるので、見た目は行き先だけ。読み上げには種別名を残す（同じ名前のリンクが並ぶため）
  const mores = (html.match(/data-sub-more>/g) || []).length;
  html = swapN(html, /(data-sub-more><svg class="arc-ic"[\s\S]*?<\/svg><span>)([\s\S]*?)をすべて見る<\/span>/g, (m, a, sub) => `${a}<span class="sr-only">${sub}を</span>YouTubeですべて見る</span>`, mores, 'sub more');
  html = swapN(html, /(<a class="amore"[^>]*><span>)((?:<span class="kw">)?[^<]+(?:<\/span>)?)でもっと見る<\/span>/g, (m, a, ch) => `${a}「${ch}」をYouTubeで見る</span>`, (html.match(/<a class="amore"/g) || []).length, 'channel more');
  // 読み上げ（検索の結果）
  html = swap(html, /live\.textContent=q\?label\+' '\+total\+'件':label/, () => "live.textContent=q?(total?label+'で'+total+'件見つかりました':label+'は、このページには見つかりませんでした'):label", 'live text');
  // 絞り込み中の読み上げ：呼び名が「音楽・音声」と短くなり、「・」でつなぐと区切りが分からないので「の」でつなぐ
  html = swap(html, /\(gl\?'・'\+gl\.dataset\.label:''\)/, () => "(gl?'の'+gl.dataset.label:'')", 'live label');
  html = swap(html, /'aria-label','イラストを大きく見る'/, () => "'aria-label','イラストの拡大表示'", 'lightbox label');

  // ---------------------------------------------------------- こてつについて：額の下の名札（見出しと同じ名前の 2 つ目の札）
  html = swap(html, /\s*<div class="brass onsvg">[\s\S]*?<\/div>/, '', 'brass plate');

  // ---------------------------------------------------------- メニュー：作品アーカイブの下に 5 つをまとめる
  html = swap(html, /<nav>(<a class="m-item" href="#pick">[\s\S]*?<\/a>)((?:<a class="m-item" href="#(?:music|stream|video|illust|career)">[\s\S]*?<\/a>){5})/, (m, pick, five) => {
    const sub = swapN(five, /<a class="m-item" href="#(\w+)"><span class="mi-l">[^<]*<\/span><\/a>/g, (x, k) => `<a class="m-item m-s" href="#${k}">${cats[k].svg}<span class="mi-l">${cats[k].name}</span></a>`, 5, 'menu items');
    return `<nav>${pick}<a class="m-item" href="#archive"><span class="mi-l">作品アーカイブ</span></a><div class="m-sub">${sub}</div>`;
  }, 'menu');

  return addCSS(html, f3CSS);
}
