import "./style.css";

const art = "/assets/kotetsu-concept.webp";
const icons = {
  paw: '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><ellipse cx="17" cy="21" rx="7" ry="10" transform="rotate(-25 17 21)"/><ellipse cx="31" cy="14" rx="7" ry="10"/><ellipse cx="46" cy="20" rx="7" ry="10" transform="rotate(25 46 20)"/><path d="M17 42c3-6 8-14 15-14s12 8 15 14c7 15-5 17-15 12-10 5-22 3-15-12Z"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m9 5 12 7-12 7z"/></svg>',
  ribbon:
    '<svg viewBox="0 0 220 145" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M103 66C61 5 10 2 20 40c8 28 52 24 83 26Zm9 1c34-58 89-64 87-33-2 25-55 38-87 33ZM98 69c-8 23-25 41-45 48l22 2 5 18c23-19 27-47 26-65m7-1c4 27 19 49 40 59l-2-22 23-1c-27-9-40-18-50-39"/><path d="M99 59q10-6 20 0l3 16q-13 7-24-1Z"/></svg>',
  star: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M32 2c0 24 6 30 30 30-24 0-30 6-30 30 0-24-6-30-30-30 24 0 30-6 30-30Z"/></svg>',
};
const designs = [
  ["ribbon", "Ribbon Atelier", "リボンのアトリエ"],
  ["editorial", "Editorial", "余白と、こてつ。"],
  ["streaming", "Streaming", "こてつ放送局"],
  ["scrapbook", "Scrapbook", "すきの切り抜き"],
  ["moonlight", "Moonlight", "月あかりの部屋"],
];
const navs = [
  ["stream", "配信"],
  ["sing", "歌"],
  ["voice", "ボイス"],
  ["profile", "プロフィール"],
  ["work", "お仕事"],
  ["videos", "動画"],
];
let current = "ribbon";
const image = (cls = "", position = "50% 40%") =>
  `<div class="art ${cls}" style="--crop:${position}"><span class="art-fallback">KOTETSU<br><small>illustration concept</small></span><img src="${art}" alt="こてつの世界観を表現した架空のコンセプトイラスト" loading="lazy" /></div>`;
const arrow = icons.arrow;
const heading = (en, jp, num = "") =>
  `<div class="section-heading"><p class="eyebrow">${num ? `${num} / ` : ""}${en}</p><h2>${jp}</h2><span>${icons.star}</span></div>`;
const playButton = (text = "動画をみる") =>
  `<button class="text-link" data-video="${text}">${icons.play}${text}${arrow}</button>`;
function header() {
  return `<div class="concept-bar"><span>FICTIONAL VTUBER · DESIGN EXPLORATION</span><span>きょうも、あなたのそばに。</span></div><header class="site-header"><a class="logo" href="#${current}" aria-label="こてつ ホーム">${icons.paw}<span>こてつ<small>KOTETSU</small></span></a><nav class="desktop-nav" aria-label="メインナビゲーション">${navs.map(([id, label]) => `<a href="#${current}/${id}">${label}</a>`).join("")}</nav><button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span><span class="sr-only">メニュー</span></button></header><nav id="mobile-nav" class="mobile-nav" aria-label="モバイルナビゲーション" hidden>${navs.map(([id, label]) => `<a href="#${current}/${id}">${label}${arrow}</a>`).join("")}</nav>`;
}
function hero() {
  if (current === "ribbon")
    return `<section class="hero ribbon-hero"><div class="hero-topnote"><span>VIRTUAL TALENT / KOTETSU</span><span>EST. IN YOUR IMAGINATION</span></div><div class="hero-copy"><p class="eyebrow">ちいさなご縁に、リボンをかけて。</p><h1>気まぐれと、<br><span>ときめき。</span></h1><p class="intro">笑ったり、歌ったり、ちょっと甘えたり。<br>あなたの日常に、ひとさじの「すき」を。</p><a class="button" href="#ribbon/profile">はじめまして、こてつです ${arrow}</a></div><div class="hero-art-wrap"><div class="hero-orbit"></div>${image("hero-art")}<span class="art-caption">a little sweet, a little whimsical.</span><div class="ribbon-drawing">${icons.ribbon}</div><span class="hero-seal">HELLO!<br>${icons.paw}<br>NEW FRIEND</span></div><span class="hero-spark">${icons.star}</span><div class="vertical-note">SCROLL TO FIND YOUR FAVORITE ───</div><div class="hero-bottom"><span>おしゃべりも、歌も、ぜんぶ私らしく。</span><a href="#ribbon/stream">SCROLL DOWN ↓</a></div></section>`;
  if (current === "editorial")
    return `<section class="hero editorial-hero"><div class="issue">KOTETSU JOURNAL <span>CONCEPT ISSUE / 01</span></div><h1>余白に、<br>きみの声。</h1>${image("editorial-cover")}<div class="editorial-deck"><span class="eyebrow">THE PORTRAIT OF KOTETSU</span><p>何気ない毎日が、<br>ちょっと愛おしくなるように。</p><a href="#editorial/profile" class="text-link">こてつを知る ${arrow}</a></div><span class="editorial-side">SING. TALK. BE YOURSELF.</span></section>`;
  if (current === "streaming")
    return `<section class="hero streaming-hero"><div class="stream-title"><span class="status-dot"></span> KOTETSU CHANNEL <span class="demo-pill">DEMO / OFFLINE</span></div><div class="stream-hero-grid"><div class="broadcast-art">${image("stream-cover")}<span class="screen-corner">KOTETSU CH.</span><button class="big-play" data-video="チャンネル紹介（サンプル）" aria-label="サンプルのチャンネル紹介を開く">${icons.play}</button><span class="screen-label">あなたの「ただいま」が、ここに。</span></div><div class="stream-intro"><p class="eyebrow">WELCOME TO MY CHANNEL</p><h1>今日もいっしょに、<br><em>たのしいほうへ。</em></h1><p>おしゃべり、歌、たまには寄り道。<br>こてつの配信部屋へようこそ。</p><a href="#streaming/stream" class="button">配信コンテンツを見る ${arrow}</a><div class="channel-tags"><span>#こてつとひとやすみ</span><span>#うたのじかん</span></div></div></div></section>`;
  if (current === "scrapbook")
    return `<section class="hero scrapbook-hero"><div class="scrap-title"><p class="eyebrow">MY LITTLE BOOK OF FAVORITES</p><h1>すき、を集めて。<br><span>こてつ日和。</span></h1><p>歌とおしゃべり、ときどき気まぐれ。<br>わたしの小さな宝箱、のぞいていく？</p><a class="text-link" href="#scrapbook/profile">まずは自己紹介から ${arrow}</a></div><div class="polaroid main-photo">${image()}<span>はじめましての、いちまい。</span></div><div class="scrap-sticker">${icons.paw}<span>made with<br>lots of love</span></div><div class="scrap-note">Dear you,<br>今日の「すき」が<br>見つかりますように。<br><span>こてつより</span></div><div class="scrap-ribbon">${icons.ribbon}</div></section>`;
  return `<section class="hero moonlight-hero"><div class="moon-orbit"></div><div class="moon-copy"><p class="eyebrow">WHEN THE WORLD FALLS QUIET</p><h1>眠るまえに、<br>少しだけ。</h1><p>月あかりと、やわらかな声。<br>きょうのあなたに、おつかれさま。</p><a href="#moonlight/voice" class="button">声に、会いにいく ${arrow}</a></div>${image("moon-portrait")}<span class="moon-star one">${icons.star}</span><span class="moon-star two">${icons.star}</span><span class="moon-bottom">A LITTLE LIGHT FOR YOUR NIGHT / KOTETSU</span></section>`;
}
function streamSection() {
  return `<section id="stream" class="section stream-section">${heading("LET’S SPEND TIME TOGETHER", "今日の「すき」を、ここで。", "01")}<div class="activity-grid"><article class="activity-card">${image("activity-image", "30% 45%")}<div class="card-body"><span class="tag">STREAMING / 配信</span><h3>おかえり、の時間。</h3><p>何でもないおしゃべりも、ゲームの大冒険も。<br>同じ時間をいっしょに楽しもう。</p>${playButton("配信の雰囲気を見る")}</div></article><article id="sing" class="activity-card">${image("activity-image sing-image", "70% 25%")}<div class="card-body"><span class="tag">SINGING / 歌</span><h3>この歌が、届くなら。</h3><p>大好きな一曲に、わたしの色をのせて。<br>あなたの心にそっと残る歌を。</p>${playButton("歌のサンプルを見る")}</div></article><article id="voice" class="activity-card">${image("activity-image voice-image", "48% 65%")}<div class="card-body"><span class="tag">VOICE / ボイス</span><h3>耳もとに、ひとやすみ。</h3><p>やさしい声と、小さな物語。<br>自分だけのくつろぎ時間にどうぞ。</p><button class="text-link" data-voice>ボイスの世界観を読む ${arrow}</button><p class="voice-description" hidden>「今日も一日、おつかれさま。あたたかい飲みものでも用意して、少しだけお話ししよう？」<br><small>※ 架空の台詞サンプルです。音声の販売・再生はありません。</small></p></div></article></div><p class="section-note">※ 配信・歌・ボイスはコンセプト紹介です。公開予定・販売情報ではありません。</p></section>`;
}
function profileSection() {
  return `<section id="profile" class="section profile-section"><div class="profile-art">${image("profile-image", "58% 45%")}<span class="profile-autograph">Kotetsu ${icons.ribbon}</span></div><div class="profile-copy">${heading("A LITTLE ABOUT ME", "はじめまして、こてつです。", "02")}<p class="profile-lead">きみの毎日に、<br>ちいさな、ときめきを。</p><p>おしゃべりすること、歌うこと。<br>そして、あなたといっしょに笑うことが大好き。<br>ちょっぴり気まぐれ、でも「すき」にはまっすぐ。<br>そんなこてつを、どうぞよろしくね。</p><dl><div><dt>NAME</dt><dd>こてつ / Kotetsu</dd></div><div><dt>FAVORITES</dt><dd>リボン・お昼寝・甘いもの</dd></div><div><dt>CHARM POINT</dt><dd>気まぐれと、やさしい声</dd></div></dl><span class="hand-note">仲よくしてくれるとうれしいな。</span></div></section>`;
}
function videosSection() {
  return `<section id="videos" class="section videos-section">${heading("A FEW LITTLE MOMENTS", "こてつの、ひとこま。", "03")}<div class="video-grid">${[
    ["TALK", "のんびりおしゃべり、しませんか。", "20% 30%"],
    ["COVER CONCEPT", "大切な歌を、わたしの声で。", "80% 50%"],
    ["SHORT STORY", "おやすみ前の、小さなお話。", "50% 80%"],
  ]
    .map(
      ([tag, title, crop], i) =>
        `<button class="video-card" data-video="${title}"><div class="video-thumb">${image("", crop)}<span class="thumb-type">${tag}</span><span class="thumb-title">${["ひとやすみ、<br>していこう。", "きみに贈る<br>うたの時間。", "月あかりの<br>おはなし。"][i]}</span><span class="thumb-play">${icons.play}</span><span class="sample-tag">SAMPLE</span></div><span class="video-meta">CONCEPT CLIP / 0${i + 1}</span><h3>${title}</h3><span class="video-link">サンプルプレイヤーを開く ${arrow}</span></button>`,
    )
    .join("")}</div></section>`;
}
function workSection() {
  return `<section id="work" class="section work-section"><div class="work-ribbon">${icons.ribbon}</div><p class="eyebrow">LET’S MAKE SOMETHING LOVELY</p><h2>いっしょに、ときめくものを。</h2><p>歌唱・ナレーション・コラボレーションなど。<br>こてつとの「こんなことできたら」を、お聞かせください。</p><div class="work-tags"><span>歌唱</span><span>ボイス</span><span>配信企画</span><span>コラボレーション</span></div><button class="button" data-contact>お問い合わせデモ ${arrow}</button><form class="contact-form" hidden><p class="form-notice">これは送信されないデモフォームです。個人情報は入力しないでください。</p><label>ご相談の種類<select name="type"><option>歌唱について</option><option>ボイスについて</option><option>配信・コラボについて</option><option>その他</option></select></label><label>メッセージ（架空の内容でお試しください）<textarea name="message" rows="3" maxlength="500" placeholder="こんな企画をいっしょに…" required></textarea></label><button class="button" type="submit">デモを確認する ${arrow}</button><p class="form-result" role="status"></p></form><small>※ お仕事の受付は行っていません。デザイン上のサンプルです。</small></section>`;
}
function switcher() {
  return `<aside class="design-switcher" aria-label="デザイン切り替え"><span class="switcher-label">DESIGN<br>EXPLORER</span><div class="design-buttons">${designs.map(([id, en, jp], i) => `<button data-design="${id}" aria-pressed="${id === current}" title="${jp}"><span class="design-number">0${i + 1}</span><span class="design-name">${en}</span></button>`).join("")}</div></aside>`;
}
function render() {
  document.body.dataset.design = current;
  const middle =
    current === "editorial"
      ? profileSection() + streamSection() + videosSection()
      : current === "streaming"
        ? videosSection() + streamSection() + profileSection()
        : current === "moonlight"
          ? streamSection() + profileSection() + videosSection()
          : streamSection() + profileSection() + videosSection();
  document.querySelector("#app").innerHTML =
    `${header()}<main id="main" tabindex="-1">${hero()}<div class="ticker" aria-hidden="true"><span>KOTETSU ${icons.paw} A LITTLE SWEET ${icons.ribbon} A LITTLE WHIMSICAL ${icons.paw} JUST BE YOURSELF ${icons.ribbon}</span></div>${middle}${workSection()}</main><footer class="site-footer"><a class="logo" href="#${current}">${icons.paw}<span>こてつ<small>KOTETSU</small></span></a><p>あなたの毎日に、そっとリボンを。</p><p class="fiction-note">FICTIONAL CONCEPT / 架空のVTuber・デザイン検討用サイト。<br>人物・イラスト・活動内容はデモです。実在の活動者とは関係ありません。</p><span>© KOTETSU DESIGN CONCEPT</span><a class="back-top" href="#${current}" aria-label="ページの先頭へ">↑ TOP</a></footer>${switcher()}`;
  document.querySelectorAll(".art img").forEach((img) => {
    img.addEventListener("error", () =>
      img.parentElement.classList.add("missing"),
    );
    if (img.complete && !img.naturalWidth)
      img.parentElement.classList.add("missing");
  });
  document.querySelectorAll("button[data-design]").forEach((button) =>
    button.addEventListener("click", () => {
      location.hash = button.dataset.design;
    }),
  );
  const toggle = document.querySelector(".menu-toggle");
  const mobile = document.querySelector("#mobile-nav");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    mobile.hidden = open;
  });
  document
    .querySelectorAll("[data-video]")
    .forEach((button) =>
      button.addEventListener("click", () => openVideo(button.dataset.video)),
    );
  document.querySelector("[data-voice]").addEventListener("click", (e) => {
    const detail = e.currentTarget.nextElementSibling;
    detail.hidden = !detail.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!detail.hidden));
  });
  document.querySelector("[data-contact]").addEventListener("click", (e) => {
    const form = document.querySelector(".contact-form");
    form.hidden = !form.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!form.hidden));
    if (!form.hidden) form.querySelector("select").focus();
  });
  document.querySelector(".contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    document.querySelector(".form-result").textContent =
      "デモを確認しました。内容は送信・保存されていません。";
  });
  document.querySelector(".design-buttons").addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const buttons = [...document.querySelectorAll("button[data-design]")];
    let n = buttons.indexOf(document.activeElement);
    n =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? 4
          : (n + (e.key === "ArrowRight" ? 1 : 4)) % 5;
    buttons[n].focus();
  });
}
function navigate() {
  const [design, anchor] = location.hash.slice(1).split("/");
  if (design === "main" && document.querySelector("main")) {
    document.querySelector("main").focus({ preventScroll: true });
    document.querySelector("main").scrollIntoView();
    return;
  }
  const next = designs.some(([id]) => id === design) ? design : "ribbon";
  const restoreDesignFocus = document.activeElement?.matches(
    "button[data-design]",
  );
  const changed = next !== current || !document.querySelector("main");
  current = next;
  if (changed) {
    render();
    if (restoreDesignFocus)
      document
        .querySelector(`button[data-design="${current}"]`)
        .focus({ preventScroll: true });
  }
  document.querySelector("#mobile-nav").hidden = true;
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  requestAnimationFrame(() => {
    if (anchor && navs.some(([id]) => id === anchor)) {
      const target = document.getElementById(anchor);
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: "instant" });
      }
    } else if (changed || design === current)
      window.scrollTo({ top: 0, behavior: "instant" });
  });
}
const dialog = document.querySelector("#video-dialog");
function openVideo(title) {
  document.querySelector("#dialog-title").textContent = title;
  document.querySelector("#player").innerHTML = "";
  document.querySelector(".dialog-play").hidden = false;
  dialog.showModal();
}
document.querySelector(".dialog-play").addEventListener("click", (e) => {
  document.querySelector("#player").innerHTML =
    '<iframe title="YouTubeの技術デモ動画（こてつとは無関係のサンプル）" src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  e.currentTarget.hidden = true;
});
dialog
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener(
  "close",
  () => (document.querySelector("#player").innerHTML = ""),
);
// A repeated anchor click does not emit hashchange; still close menus and focus content.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.getAttribute("href") === location.hash) {
    event.preventDefault();
    navigate();
  }
});
window.addEventListener("hashchange", navigate);
navigate();
