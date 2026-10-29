// css-works: お仕事（予約票・活動の札・PR配信カード）
export const cssWorks = String.raw`
.rv-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:34px 44px}
.rv-row .ticket{flex:1 1 440px;max-width:560px}
.rv-fig.plate-wrap{margin:0 0 14px}
.can-grid{list-style:none;margin:0 auto;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px;max-width:860px}
.can{display:flex;align-items:center;gap:14px;min-height:64px;padding:12px 20px;background:var(--latte);border:var(--line);border-radius:12px;box-shadow:0 5px 0 rgba(90,58,44,.15);font:700 18px/1.6 var(--f-body)}
.can .cn-d{position:static;flex:none;width:28px;height:28px}
.pr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:36px 26px;max-width:980px;margin:0 auto}
.prc{position:relative;padding:46px 22px 62px;background:var(--milk);border:var(--line);border-radius:6px 6px 16px 16px;box-shadow:0 7px 0 rgba(90,58,44,.15)}
.prc:nth-child(odd){transform:rotate(-1deg)}.prc:nth-child(even){transform:rotate(1deg)}
.pr-str{left:50%;top:-18px;width:46px;height:auto;margin-left:-23px}
.pr-d{display:inline-block;padding:2px 14px;background:#b0304a;border:var(--line);border-radius:999px;color:#fff;font:700 17px/1.6 var(--f-body)}
.pr-t{margin-top:12px;font:500 17px/1.85 var(--f-body)}
.pr-art{right:16px;bottom:12px;width:40px;height:auto}
`;
