/* The TV-style scoreboard drawn over the video. Shared by the broadcast screen and the admin preview. */
(()=>{
const css=`
.gc-host{container-type:size;overflow:hidden;font-family:"Roboto Condensed","Roboto",system-ui,sans-serif;color:#fff;line-height:1.2}
.gc{position:absolute;inset:0;font-size:min(1.55cqw,2.75cqh);--k:1}
.gc.small{--k:.85}.gc.large{--k:1.15}
.gc-bar{position:absolute;left:50%;bottom:2.5%;transform:translateX(-50%);width:calc(86% * var(--k));max-width:98%;font-size:calc(1em * var(--k));filter:drop-shadow(0 0 .5em #0009)}
.gc.top .gc-bar{top:2.5%;bottom:auto}
.gc-r1{display:grid;grid-template-columns:minmax(0,1fr) auto auto minmax(0,1fr);align-items:stretch;height:2.7em;background:linear-gradient(#12301d,#030a06);border:.12em solid #f2b90c;border-radius:1.4em 1.4em .3em .3em;box-shadow:0 0 .7em #f2b90c66}
.gc-team{display:flex;align-items:center;gap:.5em;min-width:0;padding:0 .5em;font-weight:800;font-style:italic;text-transform:uppercase}
.gc-team span{font-size:1.2em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;padding-right:.15em}
.gc-team.a{background:linear-gradient(90deg,#0f6b33,#0b3d20 60%,transparent);border-radius:1.3em 0 0 0}
.gc-team.b{justify-content:flex-end;text-align:right;background:linear-gradient(270deg,#173f9e,#0b1f55 60%,transparent);border-radius:0 1.3em 0 0}
.gc-logo{width:2.5em;height:2.5em;flex:none;border-radius:50%;object-fit:cover;background:#fff;border:.12em solid #f2b90c}
.gc-score{margin-top:-.45em;padding:0 1em;display:flex;align-items:center;font-size:1em;background:linear-gradient(#16813c,#063818);border:.15em solid #ffd23a;border-radius:.6em;box-shadow:0 0 .8em #ffd23a77;white-space:nowrap}
.gc-score b{font-size:2.1em;font-variant-numeric:tabular-nums}
.gc-ov{align-self:center;margin:0 .4em;padding:.2em .7em;background:linear-gradient(#ffdc4a,#e5a900);color:#111;border-radius:.4em;font-weight:800;white-space:nowrap}
.gc-r2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.15fr) auto;margin:0 .7em;background:linear-gradient(#0b1a3c,#02060f);border:.1em solid #c8960a;border-top:0;font-size:1em}
.gc-cell{display:flex;align-items:center;justify-content:center;gap:.4em;min-width:0;padding:.3em .5em;border-right:.08em solid #ffffff33;white-space:nowrap}
.gc-cell .n{overflow:hidden;text-overflow:ellipsis;min-width:0;font-weight:700}
.gc-cell b{color:#ffd23a;font-size:1.15em;font-variant-numeric:tabular-nums}
.gc-cell small{font-size:.85em;color:#dfe6f5}
.gc-balls{display:flex;align-items:center;gap:.25em;padding:.25em .7em}
.gc-ball{min-width:1.6em;height:1.6em;padding:0 .2em;box-sizing:border-box;border-radius:1em;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.95em;background:#178a35;white-space:nowrap}
.gc-ball.z{background:#3a465c}.gc-ball.f{background:#1667e0}.gc-ball.s{background:#f2b90c;color:#111}.gc-ball.w{background:#d81f2a}.gc-ball.x{background:#c96a08}
.gc-r3{display:flex;justify-content:center;align-items:center;gap:.9em;margin:0 3.5em;padding:.22em .8em;background:linear-gradient(#10532a,#05230f);border:.1em solid #2fbf55;border-top:0;border-radius:0 0 1.2em 1.2em;font-weight:700;white-space:nowrap;text-transform:uppercase;font-size:.95em;min-width:0}
.gc-r3 b{color:#ffd23a}
.gc-r3 .t{overflow:hidden;text-overflow:ellipsis;min-width:0}
.gc-brand{color:#6dff6a;font-style:italic;font-weight:800;border-left:.1em solid #ffffff55;padding-left:.9em}
.gc.compact .gc-r3{display:none}
.gc.compact .gc-r2{border-radius:0 0 .8em .8em}
.gc-mark{position:absolute;top:3%;left:2%;display:flex;align-items:center;gap:.4em;padding:.25em .9em .25em .4em;background:linear-gradient(120deg,#0b4a24,#04130a);border:.12em solid #2fbf55;border-radius:.7em 1.6em .7em 1.6em;font-weight:900;font-style:italic;font-size:1.15em;line-height:1.05}
.gc-mark svg{width:2.7em;height:2.7em}.gc-mark b{display:block;color:#ffd23a}
.gc-live{position:absolute;top:3%;right:2%;text-align:right;font-weight:800}
.gc-live b{display:inline-block;background:#e0141c;border-radius:.35em;padding:.15em .7em;font-size:1.35em}
.gc-live small{display:block;margin-top:.25em;background:#000a;border-radius:.3em;padding:.1em .5em;font-size:.95em}
.gc.top .gc-mark,.gc.top .gc-live{top:auto;bottom:3%}
.gc.anim .gc-score.hit{animation:gc-hit .9s ease-out}
.gc.anim .gc-ball.new{animation:gc-pop .6s ease-out}
.gc.anim .gc-bar.in{animation:gc-in .6s ease-out}
.gc.anim .gc-live b{animation:gc-blink 1.6s infinite}
@keyframes gc-hit{30%{box-shadow:0 0 2em #ffd23a;filter:brightness(1.6);scale:1.12}}
@keyframes gc-pop{0%{scale:0}70%{scale:1.3}}
@keyframes gc-in{from{translate:0 3em;opacity:0}}
@keyframes gc-blink{50%{opacity:.55}}
.gc-splash{position:absolute;inset:0;overflow:hidden;--c1:#1877f2;--c2:#041a4d;--e:#7fd0ff}
.gc-splash.k6{--c1:#f7b500;--c2:#4a2600;--e:#fff0a8}.gc-splash.kout{--c1:#e01f2d;--c2:#3b0207;--e:#ffb0a8}
.gc-splash *{box-sizing:border-box}.gc-splash>*,.gc-sp-band>*,.gc-sp-stumps>*{position:absolute}
.gc-sp-dim{inset:0;background:radial-gradient(ellipse at 50% 46%,#0004,#000c)}
.gc-sp-slash{top:-4em;bottom:-4em;left:-30em;width:23em;transform:skewX(-22deg);background:linear-gradient(90deg,transparent,var(--c1),transparent);opacity:.55}
.gc-sp-slash.thin{width:8em;background:var(--e)}
.gc-sp-band{left:-3em;right:-3em;top:calc(41% - 7.9em);height:15.9em;transform:skewY(-4deg);overflow:hidden;background:linear-gradient(105deg,var(--c2),var(--c1) 46%,var(--c2));border-top:.4em solid var(--e);border-bottom:.4em solid var(--e);box-shadow:0 0 4em var(--c1),0 1.3em 3.4em #000b}
.gc-sp-stripes{inset:0;background:repeating-linear-gradient(115deg,#fff1 0 .2em,transparent .2em 1.5em)}
.gc-sp-shine{top:-1em;bottom:-1em;left:-15em;width:10em;transform:skewX(-22deg);background:linear-gradient(90deg,transparent,#ffffffb0,transparent)}
.gc-sp-ring{left:50%;top:41%;width:2.7em;height:2.7em;margin:-1.35em;border-radius:50%;border:.34em solid var(--e);opacity:0}.gc-sp-ring.two{border-width:.14em}
.gc-sp-dot{left:50%;top:41%;border-radius:.6em;opacity:0}
.gc-sp-main{left:0;right:0;top:calc(41% - 7.4em);height:14.8em;display:flex;align-items:center;justify-content:center;gap:2.8em}
.gc-sp-num{font-size:20em;font-weight:900;font-style:italic;line-height:.9;padding:0 .05em;background:linear-gradient(#fff 20%,#fff5c8 46%,var(--e) 52%,#fff 82%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(.02em .023em 0 var(--c2)) drop-shadow(0 0 .07em #0008)}
.gc-splash .gc-sp-txt small{display:block;color:var(--e);font-size:2em;font-weight:700;letter-spacing:.46em;white-space:nowrap}
.gc-sp-word{display:flex;font-size:10em;font-style:italic;font-weight:900;line-height:1;text-shadow:.033em .04em 0 var(--c2),0 0 .2em #0009}
.gc-sp-word i{display:inline-block;padding-right:.03em;font-style:italic}
.gc-sp-low{left:0;right:0;top:calc(41% + 7.5em);display:flex;flex-direction:column;align-items:center;gap:.5em}
.gc-sp-plate{display:flex;align-items:stretch;min-width:52%;max-width:88%;min-height:3.9em;transform:skewX(-12deg);box-shadow:0 .7em 1.8em #000a}
.gc-sp-plate b{flex:1;min-width:0;display:flex;align-items:center;padding:.1em .9em;background:linear-gradient(#fff,#dfe6f2);color:#0a1330;font-size:2em;text-transform:uppercase;overflow-wrap:anywhere}
.gc-sp-plate span{display:flex;align-items:center;gap:.3em;padding:0 .8em;font-size:2em;font-weight:800;white-space:nowrap;background:linear-gradient(var(--c1),var(--c2));border-left:.17em solid var(--e)}
.gc-splash .gc-sp-plate span small{color:inherit;font-size:.72em;opacity:.85}
.gc-sp-how{max-width:88%;padding:.2em 1em;border-radius:1em;background:#000b;color:#fff;font-size:1.45em;font-weight:700;text-align:center;overflow-wrap:anywhere}
.gc-sp-stumps{position:relative;width:11.4em;height:13.4em}
.gc-sp-stumps u{bottom:0;width:1.35em;height:11.4em;border-radius:.6em;background:linear-gradient(90deg,#fff6d0,#d99a2b);box-shadow:0 0 .9em #0009;transform-origin:bottom;left:1.9em;transform:rotate(-24deg)}
.gc-sp-stumps u:nth-child(2){left:5.1em;transform:rotate(9deg) translateY(-.5em)}.gc-sp-stumps u:nth-child(3){left:8.3em;transform:rotate(27deg)}
.gc-sp-stumps s{top:1.5em;left:2.3em;width:3.5em;height:.8em;border-radius:.4em;background:#ffd23a;transform:translate(-5.4em,-4.7em) rotate(-260deg)}
.gc-sp-stumps s.two{left:5.8em;transform:translate(6em,-6.2em) rotate(310deg)}
.gc-sp-stumps em{left:.5em;top:3.5em;width:3.6em;height:3.6em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a7a,#b3000c 70%);box-shadow:0 0 1em #000a;transform:translate(3.5em,.4em)}
/* every part keeps its place in time even when the screen is drawn again: --from is how long ago it began */
.gc.anim .gc-splash{animation:gc-sp-out .4s var(--at,0s) forwards;--at:calc(var(--from) + 3.6s)}
.gc.anim .gc-splash *{animation-delay:calc(var(--from) + var(--d,0s));animation-fill-mode:both}
.gc.anim .gc-sp-dim{animation-name:gc-sp-fade;animation-duration:.3s}
.gc.anim .gc-sp-slash{animation-name:gc-sp-run;animation-duration:1s;animation-timing-function:cubic-bezier(.3,.6,.3,1)}
.gc.anim .gc-sp-band{animation-name:gc-sp-band;animation-duration:.5s;animation-timing-function:cubic-bezier(.2,.9,.25,1)}
.gc.anim .gc-sp-stripes{animation-name:gc-sp-drift;animation-duration:4s;animation-timing-function:linear}
.gc.anim .gc-sp-shine{animation-name:gc-sp-run;animation-duration:.85s;animation-timing-function:ease-in}
.gc.anim .gc-sp-ring{animation-name:gc-sp-ring;animation-duration:.9s;animation-timing-function:ease-out}
.gc.anim .gc-sp-dot{animation-name:gc-sp-dot;animation-duration:1.3s;animation-timing-function:cubic-bezier(.1,.7,.3,1)}
.gc.anim .gc-sp-num{animation-name:gc-sp-slam;animation-duration:.5s;animation-timing-function:cubic-bezier(.2,1.5,.4,1)}
.gc.anim .gc-sp-txt small{animation-name:gc-sp-rise;animation-duration:.4s}
.gc.anim .gc-sp-word i{animation-name:gc-sp-letter;animation-duration:.45s;animation-timing-function:cubic-bezier(.2,1.6,.4,1)}
.gc.anim .gc-sp-low{animation-name:gc-sp-rise;animation-duration:.45s}
.gc.anim .gc-sp-stumps u{animation-name:gc-sp-stump;animation-duration:.5s;animation-timing-function:cubic-bezier(.2,1.3,.4,1)}
.gc.anim .gc-sp-stumps s{animation-name:gc-sp-bail;animation-duration:.8s;animation-timing-function:cubic-bezier(.2,.8,.4,1)}
.gc.anim .gc-sp-stumps em{animation-name:gc-sp-ball;animation-duration:.4s;animation-timing-function:ease-in}
.gc.anim .gc-splash.kout .gc-sp-main{animation-name:gc-sp-shake;animation-duration:.35s}
@keyframes gc-sp-out{to{opacity:0;transform:translateX(8em)}}
@keyframes gc-sp-fade{from{opacity:0}}
@keyframes gc-sp-run{from{left:-30em}90%{opacity:.55}to{left:170%;opacity:0}}
@keyframes gc-sp-band{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes gc-sp-drift{to{background-position:9em 0}}
@keyframes gc-sp-ring{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(17)}}
@keyframes gc-sp-dot{0%{opacity:0;transform:translate(0,0) rotate(var(--a)) scale(.2)}12%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--a))}}
@keyframes gc-sp-slam{from{opacity:0;transform:scale(3.4) rotate(-14deg)}}
@keyframes gc-sp-rise{from{opacity:0;translate:0 1.2em}}
@keyframes gc-sp-letter{from{opacity:0;transform:translateY(.45em) skewX(-18deg)}}
@keyframes gc-sp-stump{from{transform:none}}
@keyframes gc-sp-bail{from{transform:none}}
@keyframes gc-sp-ball{from{transform:translate(-23em,-6em) rotate(-500deg)}}
@keyframes gc-sp-shake{20%{transform:translate(-.8em,.35em)}40%{transform:translate(.7em,-.4em)}60%{transform:translate(-.5em,.2em)}80%{transform:translate(.27em,-.14em)}}
.gc-full{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6em;padding:3%;box-sizing:border-box;text-align:center;background:radial-gradient(circle at 50% 0,#12401f,#04102a 55%,#02060f);font-size:min(2cqw,3.4cqh)}
.gc-full .head{font-size:1.5em;font-weight:900;letter-spacing:.3em;color:#ffd23a;text-transform:uppercase}
.gc-full .vs{display:flex;align-items:center;justify-content:center;gap:2em;width:100%}
.gc-full .side{display:flex;flex-direction:column;align-items:center;gap:.5em;flex:1;min-width:0;font-size:2.2em;font-weight:900;font-style:italic;overflow-wrap:anywhere}
.gc-full .gc-logo{width:4em;height:4em}
.gc-full .line{font-size:2em;font-weight:800;padding:.3em 1.2em;border:.1em solid #ffd23a;border-radius:2em;background:#0b1f4e;max-width:100%;overflow-wrap:anywhere}
.gc-full .huge{font-size:9em;line-height:1;font-weight:900;color:#ffd23a;text-shadow:0 0 .3em #ffd23a66}
.gc-full .name{display:flex;align-items:center;gap:.6em;font-size:2.4em;font-weight:900;font-style:italic;max-width:100%;overflow-wrap:anywhere}
.gc-full .name .gc-logo{width:1.8em;height:1.8em}.gc-full .sub{font-size:1.4em;color:#cfe0ff}
.gc-full.card{justify-content:flex-start;gap:.5em;padding:2.5%;font-size:min(1.85cqw,calc(96cqh / (var(--rows) * 1.8 + 11)))}
.gc-full.card header{display:flex;align-items:center;gap:.7em;width:100%;padding:.4em .8em;box-sizing:border-box;background:linear-gradient(90deg,#0f6b33,#173f9e);border:.12em solid #ffd23a;border-radius:.8em;font-weight:900;font-size:1.7em;text-align:left}
.gc-full.card header .gc-logo{width:1.7em;height:1.7em}.gc-full.card header span{flex:1;min-width:0;overflow-wrap:anywhere;font-style:italic}.gc-full.card header b{color:#ffd23a;white-space:nowrap}.gc-full.card header small{white-space:nowrap;font-size:.65em}
.gc-full .cols{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:1em;width:100%;align-items:start}
.gc-full table{width:100%;border-collapse:collapse;table-layout:fixed;background:#06153acc;font-variant-numeric:tabular-nums}
.gc-full th{color:#ffd23a;font-size:.85em;text-align:right;padding:.3em .4em;border-bottom:.12em solid #ffd23a}
.gc-full td{text-align:right;padding:.22em .4em;border-bottom:.06em solid #ffffff22;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}
.gc-full th:first-child,.gc-full td:first-child{text-align:left;width:37%;font-weight:700}
.gc-full .batting th:nth-child(2),.gc-full .batting td:nth-child(2){text-align:left;width:34%;color:#b9cbee;font-size:.85em}
.gc-full .bowling th:first-child,.gc-full .bowling td:first-child{width:46%}
.gc-full .extra{margin-top:.5em;text-align:left;color:#cfe0ff}
.gc.anim .gc-full.in{animation:gc-fade .6s ease-out}
@keyframes gc-fade{from{opacity:0;scale:1.06}}
@container (max-aspect-ratio:1/1){.gc-full{font-size:3cqw}.gc-full.card{font-size:2.3cqw}.gc-full .cols{grid-template-columns:minmax(0,1fr)}}
@container (max-aspect-ratio:1/1){.gc{font-size:2.3cqw}.gc-bar{width:98%}.gc-r3{margin:0 1em}}
`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));
const css2=`
/* the camera page has its own .head box; the TV screens must not borrow it */
.gc-full:not(.card) .head{display:block;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.gc-full .vs>b{font-size:2.4em;color:#ffd23a;font-style:italic}
.gc-full .logo-big{width:7em!important;height:7em!important;border:.3em solid #ffd23a;box-shadow:0 0 1.5em #ffd23a88}
.gc-full .title{font-size:3.6em;font-weight:900;font-style:italic;line-height:1.1;max-width:100%;overflow-wrap:anywhere;background:linear-gradient(#fff6c2,#ffd23a 55%,#e59a00);-webkit-background-clip:text;background-clip:text;color:transparent}
.gc-full.win{background:radial-gradient(circle at 50% 35%,#5a3c00,#0b1f4e 55%,#02060f)}
.gc-full.win .cup{font-size:4em;line-height:1}
.gc-full.win .head{font-size:2em}
.gc-full.win>:not(.confetti){position:relative}
.confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.confetti i{position:absolute;top:-8%;width:.7em;height:1.3em;border-radius:.15em;animation:gc-fall linear infinite}
@keyframes gc-fall{to{transform:translateY(62em) rotate(720deg)}}
.gc-full.lists,.gc-full.table{justify-content:flex-start;gap:.7em;padding:2.5%;font-size:min(1.9cqw,calc(94cqh / (var(--rows) * 1.75 + 9)))}
.gc-full.table{justify-content:center;font-size:min(2.7cqw,calc(92cqh / (var(--rows) * 1.75 + 9)))}
.gc-full.committee{justify-content:center;gap:.6em;padding:2.5%;font-size:min(1.9cqw,calc(92cqh / (var(--rows) * 4.6 + 8)))}
.gc-full.committee .head{letter-spacing:0}
.gc-com{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:.6em;width:100%}
.gc-com>div{display:flex;align-items:center;gap:.6em;padding:.45em .6em;background:#06153acc;border:.08em solid #ffd23a88;border-radius:.7em;text-align:left;overflow:hidden}
.gc-com img{width:3.2em;height:3.2em;flex:none;border-radius:50%;object-fit:cover}
.gc-com span{min-width:0;overflow-wrap:anywhere;line-height:1.25}.gc-com small{display:block;color:#ffd23a;font-size:.85em}.gc-com b{display:block;font-size:1.15em}
.gc-lists{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2em;width:100%}
.gc-lists h4,.gc-table h4{margin:0;display:flex;align-items:center;justify-content:center;gap:.6em;padding:.35em .6em;font-size:1.35em;font-style:italic;background:linear-gradient(90deg,#0f6b33,#173f9e);border:.1em solid #ffd23a;border-radius:.6em;overflow-wrap:anywhere}
.gc-lists ol{margin:.4em 0 0;padding:0;list-style:none;counter-reset:n;text-align:left}
.gc-lists li{counter-increment:n;display:flex;gap:.6em;padding:.18em .5em;border-bottom:.06em solid #ffffff22;background:#06153acc;font-weight:700;white-space:nowrap;overflow:hidden;line-height:1.35}
.gc-lists li::before{content:counter(n);color:#ffd23a;min-width:1.4em;text-align:right}
.gc-table{display:grid;gap:1em;width:100%;align-items:start;grid-template-columns:minmax(0,1fr)}
.gc-table.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.gc-table table{margin-top:.3em}
.gc-table th:first-child,.gc-table td:first-child{width:40%}
.gc-table.best th:nth-child(2),.gc-table.best td:nth-child(2){width:36%;text-align:left;color:#b9cbee}
.gc-full.ad{background:radial-gradient(circle at 50% 0,#2b2150,#02060f 70%)}
.gc-full.ad .art{max-width:92%;max-height:62%;min-height:0;object-fit:contain;border-radius:1em;border:.2em solid #ffd23a;background:#fff}
.gc-full.ad .tag{font-size:1.1em;letter-spacing:.3em;color:#cfe0ff}
.gc-strip{position:absolute;left:50%;translate:-50% 0;bottom:calc(2.5% + 8.2em);display:flex;align-items:center;gap:.7em;max-width:72%;padding:.45em 1.1em .45em .5em;border-radius:1em;border:.15em solid #ffd23a;background:linear-gradient(120deg,#3a2a05,#0b2a6b 75%);box-shadow:0 0 1em #000a}
.gc-strip img{width:3.4em;height:3.4em;border-radius:.6em;object-fit:cover;background:#fff;flex:none}
.gc-strip b{display:block;font-size:1.35em;color:#ffd23a;line-height:1.15;overflow-wrap:anywhere}.gc-strip span{display:block;overflow-wrap:anywhere}
.gc-strip.low{bottom:3%}.gc.top .gc-strip{bottom:3%;left:50%}
.gc.anim .gc-strip.in{animation:gc-in .6s ease-out}
.gc-video{position:absolute;left:25%;top:36%;width:50%;text-align:center;padding:1em;border-radius:1em;background:#000c;border:.15em solid #ffd23a;font-size:1.5em;font-weight:800}
@container (max-aspect-ratio:1/1){.gc-full.lists,.gc-full.table{font-size:2.3cqw}.gc-table.two{grid-template-columns:minmax(0,1fr)}}
`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css2}));
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MARK=`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 44C2 24 16 6 34 6" fill="none" stroke="#e3141c" stroke-width="4" stroke-linecap="round"/><path d="M52 16c6 20-8 38-26 38" fill="none" stroke="#3fe02c" stroke-width="4" stroke-linecap="round"/><g fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="18" r="5" stroke="none"/><path d="M27 26l4 11-9 12M31 37l10 5 1 8M28 27l9 3" fill="none" stroke-width="5"/><path d="M37 29l11-17" fill="none" stroke-width="4"/></g></svg>`;
const shield=name=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#0c2a63"/><text x="20" y="28" font-size="22" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#fff">${esc([...String(name||'?')][0])}</text></svg>`);
const pics={};
function loadPics(el,db){
  el.querySelectorAll('img[data-id]').forEach(img=>{
    const id=img.dataset.id;if(!/^i[a-z0-9]+$/.test(id)||!db)return;
    pics[id]=pics[id]||fetch(`${db}/live/${id}.json`).then(r=>r.json()).catch(()=>{delete pics[id]});
    pics[id].then(v=>{if(typeof v==='string'&&v.startsWith('data:image/'))img.src=v;else delete pics[id]});
  });
}
const kind=l=>/ W$/.test(l)?'w':/^(Wd|Nb)/.test(l)?'x':l==='0'?'z':l==='4'?'f':l==='6'?'s':'';
/* the screens added later; every text from the database is escaped */
function screen(tv,cls,img){
  const head=tv.head?`<div class="head">${esc(tv.head)}</div>`:'';
  const art=(id,name,c)=>/^i[a-z0-9]+$/.test(id||'')?img(id,name,c):'';
  if(tv.type==='win'){
    const colors=['#ffd23a','#3fe06b','#3aa0ff','#ff5fa2','#fff','#ff7a2f'];
    const party=tv.party?`<div class="confetti">${Array.from({length:40},(_,i)=>`<i style="left:${(i*37)%100}%;background:${colors[i%6]};animation-duration:${3+(i%5)*.7}s;animation-delay:-${(i%9)*.6}s"></i>`).join('')}</div>`:'';
    return `<div class="gc-full win${cls}">${party}<div class="cup">🏆</div>${head}${tv.party?img(tv.logo,tv.name,'gc-logo logo-big'):''}<div class="title">${esc(tv.name)}</div><div class="line">${esc(tv.line)}</div><div class="sub">${esc(tv.sub)}</div></div>`;
  }
  if(tv.type==='committee'){
    const n=tv.people.length,cols=n<=6?2:n<=12?3:4;
    return `<div class="gc-full committee${cls}" style="--cols:${cols};--rows:${Math.max(3,Math.ceil(n/cols))}">${head}${tv.sub?`<div class="sub">${esc(tv.sub)}</div>`:''}<div class="gc-com">${tv.people.map(m=>`<div>${img(m.photo,m.name,'gc-logo')}<span><small>${esc(m.post)}</small><b>${esc(m.name)}</b></span></div>`).join('')}</div></div>`;
  }
  if(tv.type==='lists'){
    const rows=Math.max(6,...tv.cols.map(c=>c.rows.length));
    return `<div class="gc-full lists${cls}" style="--rows:${rows}">${head}<div class="gc-lists">${tv.cols.map(c=>`<div><h4>${art(c.logo,c.title,'gc-logo')}<span>${esc(c.title)}</span></h4><ol>${c.rows.map(n=>`<li>${esc(n)}</li>`).join('')}</ol></div>`).join('')}</div></div>`;
  }
  if(tv.type==='table'){
    const two=tv.tables.length>1,best=tv.k==='top';
    const rows=Math.max(5,two&&tv.tables.length>2?tv.tables.reduce((n,t)=>Math.max(n,t.rows.length),0)*2+3:tv.tables.reduce((n,t)=>Math.max(n,t.rows.length),0));
    const tr=(c,t)=>`<tr>${c.map(v=>`<${t}>${esc(v)}</${t}>`).join('')}</tr>`;
    return `<div class="gc-full table${cls}" style="--rows:${rows}">${head}<div class="gc-table${two?' two':''}${best?' best':''}">${tv.tables.map(t=>`<div>${t.title?`<h4>${esc(t.title)}</h4>`:''}<table>${tr(t.cols,'th')}${t.rows.map(r=>tr(r,'td')).join('')}</table></div>`).join('')}</div></div>`;
  }
  if(tv.type==='versus')return `<div class="gc-full${cls}">${head}<div class="vs">${tv.teams.map(t=>`<div class="side">${img(t.logo,t.n,'gc-logo')}<span>${esc(t.n)}</span></div>`).join(`<b>${esc(tv.vs)}</b>`)}</div><div class="line">${esc(tv.line)}</div>${tv.sub?`<div class="sub">${esc(tv.sub)}</div>`:''}</div>`;
  if(tv.type==='ad')return `<div class="gc-full ad${cls}">${/^i[a-z0-9]+$/.test(tv.img||'')?`<img class="art" alt="" src="${shield(tv.name)}" data-id="${esc(tv.img)}">`:'<div class="huge">📢</div>'}<div class="title">${esc(tv.name)}</div>${tv.text?`<div class="line">${esc(tv.text)}</div>`:''}</div>`;
  return `<div class="gc-full${cls}">${head}${art(tv.photo,tv.name||'?','gc-logo logo-big')}${tv.big?`<div class="huge">${esc(tv.big)}</div>`:''}${tv.name?`<div class="title">${esc(tv.name)}</div>`:''}${tv.line?`<div class="line">${esc(tv.line)}</div>`:''}<div class="sub">${esc(tv.sub)}</div></div>`;
}
/* a four, six or wicket across the whole screen */
function splashHtml(ev,ago){
  const out=ev.k==='out',word=out?'OUT!':ev.k==='4'?'FOUR':'SIX!',at=s=>`--d:${s}s`;
  const cols=out?['#fff','#ff5a4d','#ffd23a']:ev.k==='4'?['#fff','#7fd0ff','#2f8bff']:['#fff','#ffd84a','#ff9d00'];
  /* the sparks are placed by their number, so they stay put when the screen is drawn again */
  let dots='';
  for(let i=0;i<44;i++){const a=i*2.39996,far=13+i*37%23,w=.8+i*7%10/10;
    dots+=`<i class="gc-sp-dot" style="width:${w.toFixed(1)}em;height:${(w/4).toFixed(2)}em;background:${cols[i%3]};--x:${(Math.cos(a)*far).toFixed(1)}em;--y:${(Math.sin(a)*far*.62).toFixed(1)}em;--a:${a.toFixed(2)}rad;--d:${(.45+i%9*.03).toFixed(2)}s"></i>`}
  const fig=ev.r===undefined?'':`<span>${+ev.r} <small>(${+ev.b})</small></span>`;
  return `<div class="gc-splash k${out?'out':ev.k==='4'?'4':'6'}" style="--from:-${ago}ms"><div class="gc-sp-dim"></div>
    <div class="gc-sp-slash"></div><div class="gc-sp-slash thin" style="${at(.12)}"></div>
    <div class="gc-sp-band"><div class="gc-sp-stripes"></div><div class="gc-sp-shine" style="${at(1.15)}"></div></div>
    <div class="gc-sp-ring" style="${at(.42)}"></div><div class="gc-sp-ring two" style="${at(.6)}"></div>${dots}
    <div class="gc-sp-main" style="${at(.5)}">${out?`<div class="gc-sp-stumps">${[0,1,2].map(()=>`<u style="${at(.5)}"></u>`).join('')}<s style="${at(.5)}"></s><s class="two" style="${at(.5)}"></s><em style="${at(.14)}"></em></div>`:`<div class="gc-sp-num" style="${at(.2)}">${ev.k==='4'?4:6}</div>`}
      <div class="gc-sp-txt"><small style="${at(.35)}">${out?'WICKET':ev.k==='4'?'BOUNDARY':'MAXIMUM'}</small><div class="gc-sp-word">${[...word].map((c,i)=>`<i style="${at((.42+i*.055).toFixed(3))}">${c}</i>`).join('')}</div></div></div>
    <div class="gc-sp-low" style="${at(.8)}"><div class="gc-sp-plate"><b>${esc(ev.n)}</b>${fig}</div>${ev.how?`<div class="gc-sp-how">${esc(ev.how)}</div>`:''}</div></div>`;
}
function draw(el,d,db){
  el.classList.add('gc-host');
  const ui=Object.assign({show:true,anim:true,pos:'bottom',size:'medium',compact:false},d&&d.ui);
  const o=d&&d.o,was=el._was||{};
  /* a new four, six or wicket is announced once; reconnecting or undoing does not repeat it */
  const ev=o&&o.ev;
  if(o){
    if(el._seen!==undefined&&ev&&ev.id>el._seen&&ui.big){
      el._splash={id:ev.id,at:Date.now()};
      clearTimeout(el._timer);el._timer=setTimeout(()=>{el._splash=null;el.querySelector('.gc-splash')?.remove()},4000);
    }
    el._seen=Math.max(el._seen||0,ev?ev.id:0);
  }
  let splash='';
  if(el._splash&&ui.big&&ev&&ev.id===el._splash.id)
    splash=splashHtml(ev,Date.now()-el._splash.at);
  else el._splash=null;
  const img=(id,name,cls)=>`<img class="${cls}" alt="" src="${shield(name)}" data-id="${esc(id||'')}">`;
  let bar='';
  if(o&&ui.show){
    const balls=o.balls||[],seq=o.n||0,hit=was.score!==undefined&&was.score!==o.runs+'/'+o.wk;
    const man=(m,star)=>`<div class="gc-cell">${m&&star&&d.photo?img(d.photo,m.n,'gc-logo').replace('class="gc-logo"','class="gc-logo" style="width:1.6em;height:1.6em"'):''}${m?`<span class="n">${esc(m.n)}${star?' *':''}</span><b>${+m.r}</b><small>(${+m.b})</small>`:'<span class="n">—</span>'}</div>`;
    bar=`<div class="gc-bar${was.shown?'':' in'}">
    <div class="gc-r1"><div class="gc-team a">${img(d.logo,o.bat,'gc-logo')}<span>${esc(o.bat)}</span></div>
      <div class="gc-score${hit?' hit':''}"><b>${+o.runs} / ${+o.wk}</b></div><div class="gc-ov">${esc(o.ov)} / ${+o.max} ${esc(o.T.overs)}</div>
      <div class="gc-team b"><span>${esc(o.bowl)}</span>${img(o.bl,o.bowl,'gc-logo')}</div></div>
    <div class="gc-r2">${man(o.s,true)}${man(o.ns,false)}
      <div class="gc-cell">${o.bw?`<span class="n">${esc(o.bw.n)}</span><b>${esc(o.bw.f)}</b>`:'<span class="n">—</span>'}</div>
      <div class="gc-balls">${balls.map((l,i)=>`<span class="gc-ball ${kind(l)}${i===balls.length-1&&was.seq!==undefined&&seq!==was.seq?' new':''}">${esc(l==='0 W'?'W':l)}</span>`).join('')}</div></div>
    <div class="gc-r3">${o.target?`<span>${esc(o.T.target)}: <b>${+o.target}</b></span>`+(o.note?`<span class="t">${esc(o.note)}</span>`:`<span>${esc(o.T.need)} <b>${+o.need}</b> ${esc(o.T.from)} <b>${+o.left}</b> ${esc(o.T.balls)}</span>`):`<span>${esc(o.T.rr)}: <b>${esc(o.rr)}</b></span>${o.note?`<span class="t">${esc(o.note)}</span>`:''}`}<span class="gc-brand">GRAMEEN CRICKET</span></div></div>`;
    el._was={score:o.runs+'/'+o.wk,seq,shown:true};
  }else el._was={};
  /* a big screen picked by the scorer covers the video until it is closed or the next ball */
  let tv=d&&d.tv,full='',video='';
  /* a video advert plays on the live phone itself; only the admin's small preview names it */
  if(tv&&tv.type==='video'){if(el.id==='pv')video=`<div class="gc-video">🎬 ${esc(tv.label)}</div>`;tv=null}
  if(tv){
    const cls=el._tv!==tv.k?' in':'',side=(n,logo)=>`${img(logo,n,'gc-logo')}<span>${esc(n)}</span>`;
    if(tv.type)full=screen(tv,cls,img);
    else if(tv.k==='toss')full=`<div class="gc-full${cls}"><div class="head">🪙 ${esc(tv.head)}</div><div class="vs">${tv.teams.map(t=>`<div class="side">${side(t.n,t.logo)}</div>`).join(`<b>${esc(tv.vs)}</b>`)}</div><div class="line">${esc(tv.line)}</div></div>`;
    else if(tv.k==='target')full=`<div class="gc-full${cls}"><div class="head">🎯 ${esc(tv.head)}</div><div class="name">${side(tv.team,tv.logo)}</div><div class="huge">${+tv.target}</div><div class="line">${esc(tv.line)}</div><div class="sub">${esc(tv.sub)}</div></div>`;
    else{
      const T=tv.T,bat=tv.bat||[],bowl=tv.bowl||[],tr=(c,t='td')=>`<tr>${c.map(v=>`<${t}>${esc(v)}</${t}>`).join('')}</tr>`;
      full=`<div class="gc-full card${cls}" style="--rows:${Math.max(bat.length,bowl.length,6)}"><header>${img(tv.logo,tv.team,'gc-logo')}<span>${esc(tv.team)}</span><b>${esc(tv.total)}</b><small>${esc(tv.ov)} ${esc(T.overs)}</small></header>
      <div class="cols"><div><table class="batting">${tr([T.bat,'',T.r,T.b,'4','6'],'th')}${bat.map(p=>tr([p.n,p.how,p.r,p.b,p.f,p.x])).join('')}</table><div class="extra">${esc(T.extras)}: ${esc(tv.extras)}</div></div>
      <table class="bowling">${tr([T.bowler,T.o,T.m,T.r,T.w],'th')}${bowl.map(p=>tr([p.n,p.o,p.m,p.r,p.w])).join('')}</table></div></div>`;
    }
    bar='';splash='';
  }
  el._tv=tv?tv.k:null;
  /* a small advert stays over the game, clear of the score */
  const ad=!tv&&d&&d.banner;let strip='';
  if(ad){strip=`<div class="gc-strip${bar?'':' low'}${el._ad===ad.name?'':' in'}">${ad.img?`<img alt="" src="${shield(ad.name)}" data-id="${esc(ad.img)}">`:''}<div><b>${esc(ad.name)}</b>${ad.text?`<span>${esc(ad.text)}</span>`:''}</div></div>`}
  el._ad=ad?ad.name:null;
  /* the same big screen is not drawn again, so its pictures and confetti do not restart with every update */
  const same=tv&&el._full===JSON.stringify(tv)+JSON.stringify(ui);
  el._full=tv?JSON.stringify(tv)+JSON.stringify(ui):null;
  if(same)return;
  el.innerHTML=`<div class="gc ${ui.size==='small'||ui.size==='large'?ui.size:''}${ui.pos==='top'?' top':''}${ui.compact?' compact':''}${ui.anim?' anim':''}">
    <div class="gc-mark" id="${el.id}_mark">${MARK}<span>GRAMEEN<b>CRICKET</b></span></div><div class="gc-live"><b>● LIVE</b><small>Facebook Live</small></div>${bar}${strip}${splash}${video}${full}</div>`;
  loadPics(el,db);
}
window.Board={draw};
})();
