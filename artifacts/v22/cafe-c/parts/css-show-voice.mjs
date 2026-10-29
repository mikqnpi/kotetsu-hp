// css-show-voice: voice.html の追加分（長い題名の扇、シリーズの罫、こてつぼいすの行動）
export const cssShowVoice = String.raw`
.sh-wrap[data-page="voice"] .sh-fan{--mw:292px;--mh:124px}
.sh-wrap[data-page="voice"] .sh-shelf{margin-top:12px}
.sh-wrap[data-page="voice"] .sh-mt{font-size:17px}

/* series index = a quiet ruled list at the back of the booklet */
.sh-idx{margin-top:34px;padding:0 6px}
.sh-ix{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 44px;margin:6px 0 24px;padding:0;list-style:none}
.sh-ix li{position:relative;padding:12px 4px 10px 30px;border-bottom:2.5px dotted rgba(90,58,44,.45);color:var(--cocoa);font:500 19px/1.5 var(--f-head);letter-spacing:.05em}
.sh-ix li::before{content:"";position:absolute;left:6px;top:50%;width:12px;height:12px;margin-top:-5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f8e6b4,#c9a15a 70%);border:1.5px solid #8a5b1e}
.sh-ch{--go:#b8324a;--go-ink:#fff;display:flex;width:max-content;max-width:100%;margin:0 auto}
@media (max-width:1099px){
  .sh-ix{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:719px){
  .sh-wrap[data-page="voice"] .sh-fan{--mw:268px;--mh:132px}
  .sh-ix{grid-template-columns:1fr}
  .sh-ch{width:100%}
}
`;
