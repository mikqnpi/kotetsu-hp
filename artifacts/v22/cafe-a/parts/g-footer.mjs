// 作品の節の末尾：メニューに戻る（文字のリンク・1 つだけ。トップの黒板 #top へ）。フッターはトップの 1 つだけ。
export const gBackHTML = `<p class="gx-end"><a class="gx-back" href="#top">メニューに戻る</a></p>`;

export const gFooterCSS = String.raw`
.gx-end{margin:var(--sp-4) 0 0;text-align:right}
.gx-back{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:48px;color:var(--cocoa);font:700 var(--fs-btn)/1.4 var(--f-body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.gx-back::before{content:"←";text-decoration:none;display:inline-block}
`;
