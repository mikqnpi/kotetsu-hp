// css-profile: こてつについて（額・スタッフ紹介・壁の写真・タグ黒板・リンク）
export const cssProfile = String.raw`
.pf-row{display:grid;grid-template-columns:minmax(0,340px) minmax(0,520px);gap:48px;justify-content:center;align-items:start;max-width:960px;margin:0 auto}
.pf-row.solo{grid-template-columns:minmax(0,640px)}
.pf-fr{display:flex;flex-direction:column;align-items:center;gap:14px}
.pf-fr .frame{max-width:340px}
.pf-name{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:4px 22px;background:#e6c98a;border:var(--line);border-radius:6px;box-shadow:0 4px 0 rgba(90,58,44,.2);font:500 22px/1.3 var(--f-head);letter-spacing:.06em}
.pf-name .pn-d{position:static;width:26px;height:26px;flex:none}
.staffcard{position:relative;padding:38px 30px 30px;background:var(--cream);border:var(--line);border-radius:10px;box-shadow:0 8px 0 rgba(90,58,44,.15)}
.staffcard::before{content:"";position:absolute;inset:7px;border:2px dashed rgba(90,58,44,.35);border-radius:6px;pointer-events:none}
.sc-tape{left:-14px;top:-16px;width:112px;height:auto}
.sc-ring{right:12px;top:8px;width:68px;height:auto;opacity:.9}
.sc-t{position:relative;margin:0 0 12px;text-align:center;font:500 clamp(22px,2.6vw,26px)/1.4 var(--f-head);letter-spacing:.08em}
.sc-rows{position:relative;margin:0}
.sc-r{display:grid;grid-template-columns:8.2em 1fr;column-gap:12px;padding:9px 0;border-top:2px dotted rgba(90,58,44,.4)}
.sc-r dt{font:700 16px/1.7 var(--f-body);color:#a82a44}
.sc-r dd{margin:0;font:500 17px/1.75 var(--f-body)}
@media (max-width:860px){.pf-row{grid-template-columns:minmax(0,520px)}.pf-fr .frame{width:min(320px,100%)}}
@media (max-width:480px){.sc-r{grid-template-columns:1fr;row-gap:0}.staffcard{padding:36px 20px 26px}.sc-ring{display:none}}

/* wall photos */
.wall-sec{isolation:isolate}
.wall-sec::before{content:"";position:absolute;left:0;right:0;top:20px;bottom:20px;z-index:-1;border-top:var(--line);border-bottom:var(--line);background:repeating-linear-gradient(90deg,rgba(236,214,184,.45) 0 60px,rgba(236,214,184,.2) 60px 120px)}
.photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:44px 30px;max-width:900px;margin:0 auto}
.ph{position:relative;margin:0;padding-top:28px;display:flex;flex-direction:column;align-items:center}
.ph:nth-child(odd){transform:rotate(-1.2deg)}.ph:nth-child(even){transform:rotate(1.2deg)}
.ph-nail{left:50%;top:0;width:60px;height:auto;margin-left:-30px}
.ph-fr{width:100%;max-width:260px;padding:14px;background:#b98a5b;border:var(--line);border-radius:6px;box-shadow:0 8px 0 rgba(90,58,44,.18),inset 0 0 0 3px #d7b27d}
.ph-in{display:grid;place-items:center;height:170px;background:var(--cream);border:var(--line)}
.ph-art{position:static;width:112px;height:auto;max-height:130px}
.ph figcaption{margin-top:16px;padding:6px 16px;text-align:center;background:var(--milk);border:var(--line);border-radius:6px;display:flex;flex-direction:column}
.ph figcaption b{font:500 20px/1.5 var(--f-head)}
.ph figcaption span{font:500 17px/1.7 var(--f-body)}

/* tags */
.tg-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 34px}
.tg{display:flex;flex-direction:column;padding:12px 4px 14px;border-bottom:3px dotted rgba(244,241,234,.5)}
.tg b{font:400 clamp(22px,2.8vw,28px)/1.4 var(--f-chalk);color:var(--chalk-white);filter:url(#caf-chalk);overflow-wrap:anywhere}
.tg span{font:500 17px/1.7 var(--f-body);color:var(--chalk-white)}
.tg:last-child:nth-child(odd){grid-column:1/-1}
@media (max-width:760px){.tg-grid{grid-template-columns:1fr}}

/* goal */
.goal{padding-right:90px;padding-bottom:36px}
.goal .tape{right:30px;left:auto;top:-18px}
.gl-s{right:22px;bottom:18px;width:54px;height:auto}
.gl-t{font:500 clamp(20px,2.6vw,26px)/1.7 var(--f-head)}
.gl-n{margin-top:8px;font:500 17px/1.85 var(--f-body)}
@media (max-width:520px){.goal{padding-right:20px;padding-bottom:70px}}

/* links */
.lk-grid{list-style:none;margin:0 auto;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;max-width:860px}
.lk-card{display:flex;align-items:center;gap:14px;min-height:72px;padding:12px 18px;background:var(--milk);border:var(--line);border-radius:14px;box-shadow:0 5px 0 rgba(90,58,44,.15);text-decoration:none;font:700 17px/1.5 var(--f-body);overflow-wrap:anywhere;transition:transform 160ms var(--ease)}
.lk-card:hover{transform:translateY(-3px)}
.lk-card span{min-width:0;text-decoration:underline;text-decoration-color:var(--strawberry);text-decoration-thickness:2px;text-underline-offset:4px}
.lk-card .lc-d{position:static;flex:none;width:34px;height:auto}
`;
