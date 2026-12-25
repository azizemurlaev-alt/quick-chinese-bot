// Мини-приложение (HTML/CSS/JS одним файлом). Отдаётся воркером по адресу /app
export default String.raw`<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<title>Quick Chinese</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<style>
:root{--bg:#f4f6fb;--card:#fff;--text:#1d2433;--muted:#8a93a6;--line:#e4e8f1;--accent:#3b82f6;--accent-d:#2563eb;--accent-bg:#eaf2ff;--ok:#22c55e;--ok-bg:#e7f8ee;--bad:#ef4444;--bad-bg:#fdeaea;--warn:#f59e0b;--sh:0 3px 0 #dde2ee}
[data-theme=dark]{--bg:#0f131a;--card:#1a202b;--text:#eef1f7;--muted:#8d97ab;--line:#2a3141;--accent-bg:#1c2b47;--ok-bg:#12301f;--bad-bg:#3a1b1b;--sh:0 3px 0 #0b0e14}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;-webkit-text-size-adjust:100%}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0}
#app{max-width:560px;margin:0 auto;min-height:100vh;padding:14px 14px calc(28px + env(safe-area-inset-bottom))}
.muted{color:var(--muted)}
.hdr{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.hdr .x{width:34px;height:34px;border-radius:10px;font-size:18px;color:var(--muted)}
.hdr .ttl{flex:1;font-weight:700;font-size:16px}
.hdr .cnt{color:var(--muted);font-size:14px;font-variant-numeric:tabular-nums}
.bar{height:6px;background:var(--line);border-radius:6px;overflow:hidden;margin-bottom:18px}
.bar i{display:block;height:100%;background:var(--accent);border-radius:6px;transition:width .25s}
.stats{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.stats h1{margin:0;font-size:22px}
.pill{background:var(--card);border-radius:20px;padding:6px 12px;font-weight:600;font-size:14px;box-shadow:var(--sh);margin-left:6px;white-space:nowrap}
.chips{position:relative;display:flex;gap:8px;overflow-x:auto;padding:4px 2px 12px;margin:0 -14px 4px;padding-left:14px;padding-right:14px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;padding:8px 14px;border-radius:18px;background:var(--card);font-size:14px;font-weight:600;box-shadow:var(--sh)}
.chip.on{background:var(--accent);color:#fff}
.sub{font-size:13px;color:var(--muted);margin:0 2px 10px;min-height:18px}
.btn{display:block;width:100%;padding:15px;border-radius:16px;font-weight:700;font-size:16px;text-align:center;background:var(--card);box-shadow:var(--sh)}
.btn.primary{background:var(--accent);color:#fff;box-shadow:0 4px 0 var(--accent-d)}
.btn[disabled]{opacity:.45;pointer-events:none}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.tile{background:var(--card);border-radius:18px;padding:14px;text-align:left;box-shadow:var(--sh);min-height:104px}
.tile .e{font-size:28px;line-height:1}
.tile .t{font-weight:700;margin-top:8px;font-size:15px}
.tile .s{color:var(--muted);font-size:12.5px;margin-top:2px}
.prompt{background:var(--card);border-radius:22px;padding:22px 16px;text-align:center;margin:6px 0 14px;box-shadow:var(--sh)}
.prompt .q{font-size:13px;color:var(--muted);margin-bottom:8px}
.prompt .ru{font-size:22px;font-weight:700;color:#5b6479}
[data-theme=dark] .prompt .ru{color:#b9c2d6}
.prompt .hzb{font-size:42px;font-weight:700;letter-spacing:2px}
.prompt .py{color:var(--muted);margin-top:4px}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.opt{background:var(--card);border-radius:16px;padding:16px 10px;min-height:62px;box-shadow:var(--sh);border:2px solid transparent;display:flex;align-items:center;justify-content:center;text-align:center;position:relative}
.opt .hz{font-size:26px;font-weight:700}
.opt .tx{font-size:15px;font-weight:600;line-height:1.25}
.opt.sel{border-color:var(--accent);background:var(--accent-bg)}
.opt.ok{border-color:var(--ok);background:var(--ok-bg)}
.opt.bad{border-color:var(--bad);background:var(--bad-bg)}
.opts.pic{grid-template-columns:1fr 1fr 1fr}
.opts.pic .opt{flex-direction:column;min-height:104px}
.opts.pic .emo{font-size:44px;line-height:1}
.opt .ltr{position:absolute;top:6px;left:8px;font-size:11px;font-weight:700;color:var(--muted);background:var(--bg);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center}
.fb{margin:16px 0 4px;border-radius:16px;padding:12px 14px;font-size:15px}
.fb.ok{background:var(--ok-bg)}.fb.bad{background:var(--bad-bg)}
.fb b{display:block;margin-bottom:4px}
.fb .w{font-size:18px}
.spk{margin-top:8px;font-size:14px;color:var(--accent);font-weight:600}
.foot{margin-top:18px}
.center{text-align:center;padding-top:60px}
.center .big{font-size:64px}
.center h2{margin:10px 0 4px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cols .col{display:flex;flex-direction:column;gap:10px}
.m{background:var(--card);border-radius:14px;padding:12px 8px;min-height:58px;box-shadow:var(--sh);border:2px solid transparent;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
.m .a{font-size:20px;font-weight:700}.m .b{font-size:12px;color:var(--muted)}.m .c{font-size:13.5px;font-weight:600;line-height:1.2}
.m.sel{border-color:var(--accent);background:var(--accent-bg)}
.m.done{border-color:var(--ok);background:var(--ok-bg);opacity:.55;pointer-events:none}
.m.err{border-color:var(--bad);background:var(--bad-bg)}
.mem{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.card{aspect-ratio:3/3.2;border-radius:16px;background:var(--accent);color:#fff;font-size:30px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 3px 0 var(--accent-d);text-align:center;padding:4px}
.card.open{background:var(--card);color:var(--text);box-shadow:var(--sh);border:2px solid var(--accent)}
.card.matched{background:var(--ok-bg);color:var(--text);border:2px solid var(--ok);box-shadow:none}
.card .hzc{font-size:26px}.card .pyc{font-size:11px;color:var(--muted);font-weight:500}.card .ruc{font-size:12.5px;font-weight:600;line-height:1.15}
.slots{display:flex;gap:8px;justify-content:center;margin:6px 0 16px;flex-wrap:wrap}
.slot{width:62px;height:70px;border-radius:14px;border:2px dashed var(--line);background:var(--card);font-size:34px;font-weight:700;display:flex;align-items:center;justify-content:center}
.slot.f{border-style:solid;border-color:var(--accent)}
.slot.ok{border-color:var(--ok);background:var(--ok-bg)}
.slot.bad{border-color:var(--bad);background:var(--bad-bg);animation:sh .35s}
@keyframes sh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.chs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.ch{width:62px;height:70px;border-radius:14px;background:var(--card);font-size:34px;font-weight:700;box-shadow:var(--sh)}
.ch.used{opacity:.25;pointer-events:none}
.link{display:block;margin:16px auto 0;color:var(--muted);font-size:14px}
.search{width:100%;padding:13px 14px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--text);font:inherit;font-size:15px;margin-bottom:10px;outline:none}
.search:focus{border-color:var(--accent)}
.list{display:flex;flex-direction:column;gap:8px}
.row{display:flex;align-items:center;gap:12px;background:var(--card);border-radius:14px;padding:10px 14px;box-shadow:var(--sh);text-align:left;width:100%}
.row .hzl{font-size:26px;font-weight:700;min-width:64px}
.row .mid{flex:1;min-width:0}.row .pl{font-size:13px;color:var(--muted)}.row .rl{font-size:14px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.row .em{font-size:22px}
.dot{width:10px;height:10px;border-radius:50%;background:var(--line);flex:none}
.dot.k{background:var(--ok)}.dot.l{background:var(--warn)}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;z-index:9}
.sheet{background:var(--card);width:100%;max-width:560px;border-radius:24px 24px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom));text-align:center}
.sheet .hzx{font-size:64px;font-weight:700;line-height:1.1}
.sheet .em2{font-size:40px;margin:6px 0}
.sheet .py2{font-size:20px;color:var(--accent);font-weight:600}
.sheet .ru2{font-size:17px;margin:8px 0 10px}
.sheet .parts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}
.sheet .parts span{background:var(--bg);border-radius:10px;padding:6px 12px;font-size:22px;font-weight:700}
.sheet .st{color:var(--muted);font-size:13px;margin-bottom:12px}
.toast{position:fixed;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;z-index:20;max-width:90%;text-align:center}
.note{font-size:12.5px;text-align:center;margin-top:14px}
.sum{background:var(--card);border-radius:20px;padding:18px;margin:16px 0;box-shadow:var(--sh)}
.sum .sc{font-size:44px;font-weight:800}

#app.hasnav{padding-bottom:calc(92px + env(safe-area-inset-bottom))}
.nav{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);z-index:5;padding-bottom:env(safe-area-inset-bottom)}
.nav .in{display:flex;max-width:560px;margin:0 auto}
.nav button{flex:1;padding:8px 0 7px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:700;color:var(--muted)}
.nav button .ic{font-size:21px;line-height:1;width:48px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:15px}
.nav button.on{color:var(--accent)}.nav button.on .ic{background:var(--accent-bg)}
.top{display:flex;align-items:center;gap:6px;margin:-8px 0 6px;padding:8px 0 10px;position:sticky;top:0;z-index:4;background:var(--bg)}
.top .sp{flex:1}
.lvl{display:flex;align-items:center;gap:8px;background:var(--accent-bg);color:var(--accent);font-weight:800;padding:10px 14px;border-radius:16px;font-size:16px}
.lc{background:var(--card);border-radius:22px;padding:14px;margin-bottom:12px;box-shadow:var(--sh);border:2px solid transparent;cursor:pointer}
.lc.cur{border-color:var(--accent);box-shadow:0 0 0 4px var(--accent-bg),var(--sh)}
.lc .r{display:flex;gap:14px;align-items:center}
.lc .pic{width:80px;height:80px;border-radius:16px;background:var(--accent-bg);display:grid;grid-template-columns:1fr 1fr;align-items:center;justify-items:center;font-size:25px;line-height:1;flex:none;padding:6px}
.lc .mid{flex:1;min-width:0}
.lc .k{font-size:12px;font-weight:800;color:var(--accent);letter-spacing:.6px}
.lc .tt{font-size:20px;font-weight:800;line-height:1.25;margin:2px 0 3px}
.lc .mt{font-size:13px;color:var(--muted)}
.lc .pb{height:6px;background:var(--line);border-radius:6px;margin-top:8px;overflow:hidden}.lc .pb i{display:block;height:100%;background:var(--ok);border-radius:6px}
.acts{display:flex;justify-content:center;gap:24px;margin:18px 0 4px}
.circ{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;font-weight:700}
.circ .b{width:66px;height:66px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:29px;color:#fff;background:var(--accent);box-shadow:0 5px 0 var(--accent-d)}
.circ.pu .b{background:#7c5cf0;box-shadow:0 5px 0 #5b3fd0}.circ.gr .b{background:#22b573;box-shadow:0 5px 0 #168a56}
.hint{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px}
.bubble{background:var(--bg);border-radius:14px;padding:8px 12px;font-size:13px;font-weight:700}
.hint .mas{font-size:34px}
.btn.rev{background:var(--accent-bg);color:var(--accent);margin-bottom:14px;box-shadow:none}
.lvrow{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:14px;border-radius:14px;background:var(--bg);margin-bottom:8px;font-size:16px;text-align:left}
.lvrow.on{outline:2px solid var(--accent)}.lvrow.off{opacity:.5}
.sheet .q{font-size:14px;color:var(--muted);margin-bottom:12px}
.fc{background:var(--card);border-radius:26px;padding:30px 16px;text-align:center;box-shadow:var(--sh);min-height:270px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;margin:6px 0 16px}
.fc .hzz{font-size:76px;font-weight:700;line-height:1.1}.fc .emz{font-size:42px}
.fc .pyz{font-size:24px;color:var(--accent);font-weight:700}.fc .ruz{font-size:18px;line-height:1.3}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.btn.good{background:var(--ok);color:#fff;box-shadow:0 4px 0 #16a34a}.btn.again{background:var(--bad-bg);color:var(--bad);box-shadow:none}
.kp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
.kp div{background:var(--card);border-radius:16px;padding:14px;box-shadow:var(--sh)}.kp b{display:block;font-size:24px}.kp span{color:var(--muted);font-size:13px}
.lp{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:14px;padding:12px;margin-bottom:8px;box-shadow:var(--sh);width:100%;text-align:left}
.lp .n{font-weight:800;min-width:66px}.lp .b2{flex:1;height:8px;background:var(--line);border-radius:8px;overflow:hidden}.lp .b2 i{display:block;height:100%;background:var(--ok)}.lp .c{color:var(--muted);font-size:13px;min-width:44px;text-align:right}
.prompt .gapz,.fb .gapz{font-size:24px;font-weight:700;line-height:1.65;letter-spacing:1px;white-space:pre-line}
.fb .gapz{font-size:20px;text-align:left}
.gapz .blank{color:var(--accent);letter-spacing:2px}
.fb.ok .gapz .blank{color:var(--ok)}.fb.bad .gapz .blank{color:var(--bad)}
.ph{background:var(--card);border-radius:18px;padding:14px 16px;margin-bottom:10px;box-shadow:var(--sh)}
.ph .phl{font-size:11px;font-weight:800;color:var(--accent);letter-spacing:.5px;margin-bottom:4px}
.ph .phz{font-size:24px;font-weight:700;line-height:1.35}
.ph .php{font-size:15px;color:var(--accent);font-weight:600;margin-top:2px}
.ph .phr{font-size:15px;margin-top:4px;line-height:1.35}
.ph .spk{margin-top:8px}
.opened{background:var(--card);border-radius:18px;padding:12px 14px;margin:4px 0 14px;box-shadow:var(--sh)}
.opened.empty{background:transparent;border:1px dashed var(--line);box-shadow:none}
.opened .oh{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:15px}
.opened .owords{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;max-height:132px;overflow:auto;overscroll-behavior:contain}
.opened .ow{background:var(--accent-bg);color:var(--accent);border-radius:10px;padding:5px 9px;font-size:16px;font-weight:700;line-height:1.35;min-width:40px;text-align:center}
.fc .exz{font-size:19px;font-weight:600;line-height:1.55;margin-top:8px}
.fc .exr{font-size:15px;color:var(--muted);line-height:1.4}
.sheet .wdetail{margin:12px 0;padding:12px;background:var(--bg);border-radius:14px;text-align:left}
.ph.ex .phz{font-size:21px;line-height:1.55}
.today{background:var(--card);border-radius:22px;padding:15px 15px 13px;margin:4px 0 14px;box-shadow:var(--sh)}
.today .thead{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.today .tk{font-size:11px;font-weight:800;color:var(--accent);letter-spacing:.6px;line-height:1.3}
.today .tn{font-size:30px;font-weight:800;line-height:1.1;margin-top:2px}
.today .tn small{font-size:13px;color:var(--muted);font-weight:600}
.today .tstate{font-size:12.5px;color:var(--muted);font-weight:600;text-align:right;padding-top:3px}
.today .tprog{height:8px;background:var(--line);border-radius:8px;overflow:hidden;margin:9px 0 7px}
.today .tprog i{display:block;height:100%;background:var(--ok);border-radius:8px}
.today .tmeta{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;color:var(--muted);font-size:12px;margin-bottom:11px}
.today .btn{padding:13px}
.today .goals{display:flex;align-items:center;gap:6px;margin:8px 0 2px;font-size:12px}
.today .goalchip{min-width:35px;padding:5px 8px;border-radius:10px;background:var(--bg);color:var(--muted);font-size:12.5px;font-weight:700;text-align:center}
.today .goalchip.on{background:var(--accent);color:#fff}
.today .tquick{display:block;width:100%;margin-top:5px;padding:10px 8px;border-radius:12px;background:var(--accent-bg);color:var(--accent);font-size:13.5px;font-weight:700;text-align:center}
.today .tcols{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.today .daycard,.today .garden{background:var(--bg);border-radius:14px;padding:10px 11px;text-align:left;min-width:0}
.today .dayword{font-size:29px;font-weight:800;line-height:1.25;margin:3px 0 1px}
.today .garden .gbar{display:flex;height:8px;background:var(--line);border-radius:8px;overflow:hidden;margin:7px 0 6px}
.today .garden .gbar i{display:block;height:100%}
.today .garden .gk{background:var(--ok)}.today .garden .gm{background:var(--accent)}.today .garden .gl{background:var(--warn)}
.today .glegend{display:flex;flex-direction:column;gap:2px;color:var(--muted);font-size:11.5px;line-height:1.35}
.today .glegend b{color:var(--text);font-weight:700}
.stars{font-size:28px;line-height:1.2;letter-spacing:3px;color:#f5a623;margin-bottom:3px}
.lt-head{margin:4px 2px 12px}
.lt-head .tk,.lt-newlabel{font-size:11px;font-weight:800;color:var(--accent);letter-spacing:.6px;line-height:1.3}
.lt-title{font-size:26px;line-height:1.25;margin:4px 0 0}
.lt-newlabel{margin:0 2px 6px}
.lt-words{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.lt-word{background:var(--accent-bg);color:var(--accent);border-radius:9px;padding:5px 8px;font-size:15px;font-weight:700}
.lt-body{display:flex;flex-direction:column;gap:10px;margin-bottom:16px}
.lt-s{background:var(--card);border-radius:16px;padding:13px 15px;box-shadow:var(--sh)}
.lt-z{display:block;width:100%;text-align:left;font-size:22px;font-weight:600;line-height:1.55;color:var(--text)}
.lt-p{color:var(--accent);font-size:14px;line-height:1.4;margin-top:3px;font-weight:600}
.lt-r{font-size:15px;line-height:1.4;margin-top:5px}
</style>
</head>
<body>
<div id="app"></div>
<script>
(function () {
  'use strict';
  var tg = window.Telegram && window.Telegram.WebApp;
  var app = document.getElementById('app');
  var BAD_EMOJI = ['❓', '💬', '➕', '❌', '🔗', '🔢', '◐', '↔️', '📏', '📍', '🔤', '🔹'];
  var S = { words: [], byId: {}, byHz: {}, byLvHz: {}, scores: {}, due: {}, user: null, lesson: 0, level: 1, tab: 'course', cur: 0, lw: {}, lessons: [], content: { phrases: [], qa: [], gaps: [] }, titles: {}, texts: {},
    today: { words: 0, answers: 0, correct: 0, xp: 0 }, goal: 15 };

  /* ---------- helpers ---------- */
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function h(tag, a) {
    var el = document.createElement(tag); a = a || {};
    for (var k in a) {
      var v = a[k];
      if (k === 'class') el.className = v;
      else if (k === 'on') { for (var ev in v) el.addEventListener(ev, v[ev]); }
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function render(node, nav) {
    app.innerHTML = ''; app.className = nav ? 'hasnav' : ''; app.appendChild(node);
    if (nav) app.appendChild(navBar());
    window.scrollTo(0, 0);
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rand(n) { return Math.floor(Math.random() * n); }
  function clean(s) { return String(s || '').replace(/\*/g, '').replace(/\u200b/g, ''); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function cut(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function gapLine(z, fill) {
    var parts = String(z || '').split(/_+/), out = [];
    parts.forEach(function (part, i) {
      if (i) out.push(h('span', { class: 'blank' }, fill == null ? '____' : fill));
      if (part) out.push(part);
    });
    return out;
  }
  function haptic(kind) { try { if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred(kind); } catch (e) {} }
  function speak(t) {
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = 0.8;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function toast(t) {
    var el = h('div', { class: 'toast' }, t); document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2200);
  }
  function go(name) {
    if (!tg || !tg.BackButton) return;
    try { if (name === 'home') tg.BackButton.hide(); else tg.BackButton.show(); } catch (e) {}
  }
  function online() { return !!(tg && tg.initData); }

  /* ---------- API ---------- */
  function api(path, body) {
    body = body || {}; body.initData = tg.initData;
    return fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function submit(game, results, bonus) {
    if (!online()) return Promise.resolve(null);
    return api('/api/progress', { game: game, results: results, bonus_xp: bonus || 0 })
      .then(function (r) {
        if (r.user) S.user = r.user;
        if (r.today) S.today = r.today;
        if (r.scores) for (var k in r.scores) { S.scores[k] = r.scores[k]; delete S.due[k]; }
        return r;
      }).catch(function () { return null; });
  }

  /* ---------- data ---------- */
  function loadContent() {
    return fetch('/api/content').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      ['phrases', 'qa', 'gaps'].forEach(function (kind) {
        (d[kind] || []).forEach(function (it) {
          it.lv = it.lv || 1;
          it._id = it.id || (kind + '_' + it.lv + '_' + S.content[kind].length);
          S.content[kind].push(it);
        });
      });
      S.titles = d.lesson_titles || {};
      S.texts = d.texts || {};
      if (!S.titles[1]) { var tt = []; (S.texts[1] || []).forEach(function (x) { tt.push(x.title || ''); }); if (tt.length) S.titles[1] = tt; }
    }).catch(function () {});
  }
  function load() {
    return fetch('/api/words').then(function (r) { return r.json(); }).then(function (rows) {
      S.words = rows.map(function (w) {
        var o = { id: w.id, row: w.source_row, hz: clean(w.hanzi), py: w.pinyin, ru: w.meaning_ru, ls: w.lessons || [], lv: w.level || 1,
          pos: w.pos || '', ex: w.example_zh || '', exPy: w.example_pinyin || '', exRu: w.example_ru || '' };
        S.byId[o.id] = o; if (!S.byHz[o.hz]) S.byHz[o.hz] = o; S.byLvHz[o.lv + '|' + o.hz] = o; return o;
      });
      var nav = savedNav();
      if (nav.level >= 1 && nav.level <= 6 && S.words.some(function (w) { return w.lv === nav.level; })) S.level = nav.level;
      if (nav.tab && ['course', 'practice', 'words', 'me'].indexOf(nav.tab) >= 0) S.tab = nav.tab;
      if (nav.lesson && S.words.some(function (w) { return w.lv === S.level && w.ls.indexOf(nav.lesson) >= 0; })) S.lesson = nav.lesson;
      try { var g = parseInt(localStorage.getItem('qc_goal'), 10); if ([10, 15, 20, 30].indexOf(g) >= 0) S.goal = g; } catch (e) {}
      recompute();
      if (online()) {
        return api('/api/me', {}).then(function (me) {
          S.user = me.user; S.scores = me.scores || {}; if (me.today) S.today = me.today;
          (me.due || []).forEach(function (id) { S.due[id] = true; });
        }).catch(function () {});
      }
    }).then(loadContent).then(initCur);
  }
  function recompute() {
    S.lw = {};
    S.words.forEach(function (w) { if (w.lv !== S.level) return; w.ls.forEach(function (l) { (S.lw[l] = S.lw[l] || []).push(w); }); });
    S.lessons = Object.keys(S.lw).map(Number).sort(function (a, b) { return a - b; });
  }
  function lstat(L) {
    var ws = S.lw[L] || [], known = 0, started = 0;
    ws.forEach(function (w) { var s = S.scores[w.id]; if (s != null) started++; if (s >= 4) known++; });
    return { n: ws.length, known: known, started: started };
  }
  function savedNav() { try { return JSON.parse(localStorage.getItem('qc_nav') || '{}') || {}; } catch (e) { return {}; } }
  function saveNav() { try { localStorage.setItem('qc_nav', JSON.stringify({ level: S.level, tab: S.tab, lesson: S.lesson, cur: S.cur })); } catch (e) {} }
  function initCur() {
    var saved = 0;
    try { saved = parseInt(localStorage.getItem('qc_cur_' + S.level), 10) || 0; } catch (e) {}
    if (saved && S.lw[saved]) { S.cur = saved; saveNav(); return; }
    for (var i = 0; i < S.lessons.length; i++) { var st = lstat(S.lessons[i]); if (st.known < st.n * 0.8) { S.cur = S.lessons[i]; saveNav(); return; } }
    S.cur = S.lessons[S.lessons.length - 1] || 0; saveNav();
  }
  function setCur(L) { S.cur = L; try { localStorage.setItem('qc_cur_' + S.level, String(L)); } catch (e) {} saveNav(); }
  function scope() {
    return S.words.filter(function (w) { return w.lv === S.level && (!S.lesson || w.ls.indexOf(S.lesson) >= 0); });
  }
  function contentScope(kind) {
    var all = (S.content[kind] || []).filter(function (it) { return (it.lv || 1) === S.level; });
    if (!S.lesson) return all;
    var upto = all.filter(function (it) { return it.l <= S.lesson; });
    // Для HSK 6 фразы/диалоги/пропуски есть не в каждом уроке.
    // Если в выбранном уроке их нет, показываем весь уровень, а не пустой экран.
    return upto.length ? upto : all;
  }
  function plural(n, a, b, c) {
    var m = n % 100, d = n % 10;
    if (m > 10 && m < 20) return c;
    if (d === 1) return a;
    return d >= 2 && d <= 4 ? b : c;
  }
  function bucket(w) { var s = S.scores[w.id]; return s == null ? 1 : (s >= 4 ? 3 : (s >= 2 ? 2 : 0)); }
  function pickWeak(ws, n) {
    return shuffle(ws).sort(function (a, b) { return bucket(a) - bucket(b); }).slice(0, n);
  }
  function distract(w, n, pool, keyFn) {
    var seen = {}; seen[keyFn(w)] = 1;
    var c = shuffle(pool).filter(function (o) { var k = keyFn(o); if (o.id === w.id || seen[k]) return false; seen[k] = 1; return true; });
    var same = c.filter(function (o) { return o.hz.length === w.hz.length; });
    var rest = c.filter(function (o) { return o.hz.length !== w.hz.length; });
    return same.concat(rest).slice(0, n);
  }

  /* ---------- tabs ---------- */
  function navBar() {
    var tabs = [['course', '🗺️', 'Курс'], ['practice', '🎮', 'Практика'], ['words', '📚', 'Слова'], ['me', '👤', 'Я']];
    return h('div', { class: 'nav' }, h('div', { class: 'in' }, tabs.map(function (t) {
      return h('button', { class: S.tab === t[0] ? 'on' : '', on: { click: function () { showTab(t[0]); } } }, h('span', { class: 'ic' }, t[1]), t[2]);
    })));
  }
  function showTab(t) {
    S.tab = t; saveNav(); go('home');
    ({ course: tabCourse, practice: tabPractice, words: tabWords, me: tabMe })[t]();
  }
  function home() { showTab(S.tab); }
  function pills() {
    return S.user ? [h('span', { class: 'pill' }, '🔥 ' + S.user.streak), h('span', { class: 'pill' }, '⭐ ' + S.user.xp)] : null;
  }
  function titleRow(text) { return h('div', { class: 'stats' }, h('h1', {}, text), h('div', {}, pills())); }
  function dueCount() { return Object.keys(S.due).length; }

  /* ---------- «Сегодня» в духе @HSK_cards_bot: цель, план, сад памяти, карточка дня ---------- */
  function setGoal(n) { S.goal = n; try { localStorage.setItem('qc_goal', String(n)); } catch (e) {} tabCourse(); }
  function weakWords() {
    return S.words.filter(function (w) { var s = S.scores[w.id]; return s != null && s < 3; });
  }
  function memoryStats(lv) {
    var r = { total: 0, known: 0, remember: 0, learning: 0, fresh: 0 };
    S.words.forEach(function (w) {
      if (w.lv !== lv) return;
      r.total++;
      var s = S.scores[w.id];
      if (s == null) r.fresh++;
      else if (s >= 4) r.known++;
      else if (s === 3) r.remember++;
      else r.learning++;
    });
    return r;
  }
  function dailyWord(lv) {
    var arr = S.words.filter(function (w) { return w.lv === lv; });
    if (!arr.length) return null;
    var d = new Date(), key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + lv * 97, hsh = 0;
    while (key > 0) { hsh = (hsh * 31 + (key % 10)) >>> 0; key = Math.floor(key / 10); }
    return arr[hsh % arr.length];
  }
  function buildTodayPlan() {
    var due = shuffle(S.words.filter(function (w) { return S.due[w.id]; })).sort(function (a, b) { return bucket(a) - bucket(b); });
    var need = Math.max((S.goal || 15) - (Number(S.today.words) || 0), 0);
    var target = need > 0 ? need : 5;
    var fresh = S.words.filter(function (w) { return w.lv === S.level && S.scores[w.id] == null; });
    fresh = fresh.slice().sort(function (a, b) {
      var al = a.ls[0] || 99, bl = b.ls[0] || 99;
      var ad = Math.abs(al - (S.cur || 1)), bd = Math.abs(bl - (S.cur || 1));
      return ad - bd || al - bl;
    });
    var extra = fresh.slice(0, Math.max(0, target - due.length));
    if (!due.length && !extra.length) extra = weakWords().slice(0, Math.min(target, weakWords().length));
    return { due: due, fresh: extra, all: due.concat(extra), need: need, target: target };
  }
  function startTodayPlan() {
    var plan = buildTodayPlan();
    if (!plan.all.length) { toast('На сегодня всё! Можно потренировать слабые слова.'); return; }
    runQuiz('План на сегодня · HSK ' + S.level, 'today', shuffle(plan.all).map(mixQ), startTodayPlan);
  }
  function startWeakWords() {
    var ws = weakWords();
    if (!ws.length) { toast('Слабых слов пока нет — так держать!'); return; }
    runQuiz('Слабые слова', 'weak', shuffle(ws).map(mixQ), startWeakWords);
  }
  function startOpenedQuiz() {
    var ws = S.words.filter(function (w) { return w.lv === S.level && S.scores[w.id] != null; });
    if (!ws.length) { toast('Сначала открой несколько слов в HSK ' + S.level); return; }
    runQuiz('Быстрая викторина · HSK ' + S.level, 'opened', shuffle(ws).map(mixQ), startOpenedQuiz);
  }
  function roundStars(results) {
    if (!results || !results.length) return null;
    var good = results.filter(function (x) { return x.ok; }).length, p = good / results.length;
    var n = p >= 1 ? 5 : (p >= 0.85 ? 4 : (p >= 0.7 ? 3 : (p >= 0.5 ? 2 : 1)));
    return { n: n, text: '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n), pct: Math.round(p * 100) };
  }
  function startMistakes(words) {
    if (!words.length) return;
    runQuiz('Работа над ошибками', 'review', shuffle(words).map(mixQ), function () { startMistakes(words); });
  }
  function todayBlock() {
    var done = Number(S.today && S.today.words) || 0, goal = S.goal || 15;
    var goalPct = Math.min(100, Math.round(done / goal * 100));
    var plan = buildTodayPlan(), stats = memoryStats(S.level), weak = weakWords(), wd = dailyWord(S.level);
    var answers = Number(S.today && S.today.answers) || 0;
    var correct = Number(S.today && S.today.correct) || 0;
    var goalDone = done >= goal;
    var btnLabel = !plan.all.length ? 'На сегодня всё ✓' :
      (goalDone ? 'Позаниматься ещё · ' : '▶ Начать день · ') + plan.all.length + ' ' + plural(plan.all.length, 'слово', 'слова', 'слов');
    var goals = h('div', { class: 'goals' }, h('span', { class: 'muted' }, 'Цель дня: '),
      [10, 15, 20, 30].map(function (n) {
        return h('button', { class: 'goalchip' + (n === goal ? ' on' : ''), on: { click: function () { setGoal(n); } } }, String(n));
      }));
    var day = wd ? h('button', { class: 'daycard', on: { click: function () { showWord(wd); } } },
      h('div', { class: 'tk' }, 'КАРТОЧКА ДНЯ'), h('div', { class: 'dayword' }, wd.hz),
      h('div', { class: 'muted', style: 'font-size:12px' }, wd.py),
      h('div', { style: 'font-size:12.5px;font-weight:600;margin-top:2px;line-height:1.3' }, cut(wd.ru, 30))) : null;
    var garden = h('div', { class: 'garden' },
      h('div', { class: 'tk' }, 'САД ПАМЯТИ · HSK ' + S.level),
      h('div', { class: 'gbar' },
        stats.known ? h('i', { class: 'gk', style: 'width:' + (stats.known / stats.total * 100) + '%' }) : null,
        stats.remember ? h('i', { class: 'gm', style: 'width:' + (stats.remember / stats.total * 100) + '%' }) : null,
        stats.learning ? h('i', { class: 'gl', style: 'width:' + (stats.learning / stats.total * 100) + '%' }) : null),
      h('div', { class: 'glegend' },
        h('span', {}, h('b', {}, 'Выучено ' + stats.known)),
        h('span', {}, h('b', {}, 'Помню ' + stats.remember)),
        h('span', {}, h('b', {}, 'Учу ' + stats.learning)),
        h('span', {}, 'Новые · ' + stats.fresh)));
    return h('div', { class: 'today' },
      h('div', { class: 'thead' }, h('div', {}, h('div', { class: 'tk' }, 'СЕГОДНЯ'), h('div', { class: 'tn' }, done + ' / ' + goal, h('small', {}, ' слов'))),
        h('div', { class: 'tstate' }, goalDone ? 'Цель выполнена ✓' : 'Осталось ' + (goal - done))),
      h('div', { class: 'tprog' }, h('i', { style: 'width:' + goalPct + '%' })),
      h('div', { class: 'tmeta' }, h('span', {}, answers ? ('Ответов: ' + answers + ' · точность ' + Math.round(correct / answers * 100) + '%') : 'Сегодня ещё не было ответов'), h('span', {}, '+' + (Number(S.today && S.today.xp) || 0) + ' XP')),
      h('button', { class: 'btn primary', disabled: !plan.all.length, on: { click: startTodayPlan } }, btnLabel),
      goals,
      weak.length ? h('button', { class: 'tquick', on: { click: startWeakWords } }, '🎯 Слабые слова · ' + weak.length) : null,
      h('div', { class: 'tcols' }, day, garden));
  }

  function scopeBar(after) {
    var chips = h('div', { class: 'chips' }), els = [];
    function chip(label, val) {
      var b = h('button', { class: 'chip', on: { click: function () { S.lesson = val; saveNav(); upd(); if (after) after(); } } }, label);
      b._v = val; chips.appendChild(b); els.push(b);
    }
    function upd() { els.forEach(function (b) { b.className = 'chip' + (b._v === S.lesson ? ' on' : ''); }); }
    chip('Весь HSK ' + S.level, 0);
    S.lessons.forEach(function (l) { chip('Урок ' + l, l); });
    upd();
    chips.sync = function () { var on = chips.querySelector('.on'); if (on) chips.scrollLeft = Math.max(0, on.offsetLeft - 70); };
    return chips;
  }
  function scopeInfo() {
    var n = scope().length;
    return (S.lesson ? 'Урок ' + S.lesson : 'Весь HSK ' + S.level) + ' · ' + n + ' ' + plural(n, 'слово', 'слова', 'слов');
  }

  /* --- Курс --- */
  function levelMenu() {
    var have = {}; S.words.forEach(function (w) { have[w.lv] = (have[w.lv] || 0) + 1; });
    var ov = h('div', { class: 'ov', on: { click: function (e) { if (e.target === ov) ov.remove(); } } },
      h('div', { class: 'sheet' }, h('div', { class: 'q' }, 'Выбери уровень'),
        [1, 2, 3, 4, 5, 6].map(function (n) {
          var ok = !!have[n];
          return h('button', { class: 'lvrow' + (S.level === n ? ' on' : '') + (ok ? '' : ' off'), on: { click: function () {
            if (!ok) { toast('HSK ' + n + ' скоро появится'); return; }
            S.level = n; S.lesson = 0; recompute(); initCur(); saveNav(); ov.remove(); showTab(S.tab);
          } } }, h('b', {}, 'HSK ' + n), h('span', { class: 'muted' }, ok ? have[n] + ' слов' : 'скоро'), S.level === n ? '✓' : '');
        }),
        h('div', { class: 'muted', style: 'font-size:12.5px;line-height:1.4;text-align:left;margin:2px 2px 12px' },
          'Курс HSK 3.0: HSK 1 — 319 слов, HSK 2–6 — слова и примеры из @newsilkroad_bot. Слова могут повторяться на разных уровнях.'),
        h('div', { style: 'height:4px' }),
        h('button', { class: 'btn', on: { click: function () { ov.remove(); } } }, 'Закрыть')));
    document.body.appendChild(ov);
  }
  function lessonCard(L) {
    var st = lstat(L), ws = S.lw[L], cur = S.cur === L;
    var sample = ws.slice(0, 3).map(function (w) { return w.hz; }).join(' · ');
    var title = (S.titles[S.level] || [])[L - 1] || '';
    var chars = [], usedCh = {};
    ws.forEach(function (w) { var c = Array.from(w.hz)[0]; if (chars.length < 4 && !usedCh[c]) { usedCh[c] = 1; chars.push(c); } });
    ws.forEach(function (w) { if (chars.length < 4) chars.push(Array.from(w.hz)[0]); });
    var pics = chars.map(function (c) { return h('span', {}, c); });
    var kids = [h('div', { class: 'r' },
      h('div', { class: 'pic' }, pics),
      h('div', { class: 'mid' }, h('div', { class: 'k' }, 'УРОК ' + L), h('div', { class: 'tt' }, sample),
        title ? h('div', { class: 'muted', style: 'font-size:12px;line-height:1.3;margin-top:2px' }, title) : null,
        h('div', { class: 'mt' }, st.n + ' ' + plural(st.n, 'слово', 'слова', 'слов') + ' · выучено ' + st.known),
        h('div', { class: 'pb' }, h('i', { style: 'width:' + Math.round(st.known / st.n * 100) + '%' }))))];
    if (cur) {
      kids.push(h('div', { class: 'acts' },
        h('button', { class: 'circ', on: { click: function () { S.lesson = L; saveNav(); runLearn(L); } } }, h('span', { class: 'b' }, '📖'), 'Учить'),
        h('button', { class: 'circ pu', on: { click: function () { S.lesson = L; saveNav(); startQuiz('mix'); } } }, h('span', { class: 'b' }, '🎯'), 'Практика'),
        h('button', { class: 'circ gr', on: { click: function () { S.lesson = L; saveNav(); showTab('practice'); } } }, h('span', { class: 'b' }, '🎮'), 'Игры')));
      kids.push(h('div', { class: 'hint' }, h('div', { class: 'bubble' }, 'Продолжим с урока ' + L + '!'), h('div', { class: 'mas' }, '🐼')));
      var tx = S.texts[S.level] && S.texts[S.level][L - 1];
      if (tx) kids.push(h('button', { class: 'btn', style: 'margin-top:12px;padding:12px 14px;font-size:15px', on: { click: function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        openLessonText(S.level, L);
      } } }, '📖 Текст урока и викторина'));
    }
    return h('div', { class: 'lc' + (cur ? ' cur' : ''), on: { click: function () { if (S.cur !== L) { setCur(L); tabCourse(); } } } }, kids);
  }
  function tabCourse() {
    var d = dueCount();
    var allLevel = S.words.filter(function (w) { return w.lv === S.level; });
    var opened = allLevel.filter(function (w) { return S.scores[w.id] != null; });
    var top = h('div', { class: 'top' }, h('button', { class: 'lvl', on: { click: levelMenu } }, '🗺️ HSK ' + S.level + ' ▾'), h('div', { class: 'sp' }), pills());
    var openedBlock = h('div', { class: 'opened' + (opened.length ? '' : ' empty') },
      h('div', { class: 'oh' }, h('b', {}, 'Открытые слова'), h('span', { class: 'muted' }, opened.length + ' из ' + allLevel.length)),
      opened.length
        ? [h('div', { class: 'owords' }, opened.map(function (w) {
            return h('button', { class: 'ow', title: w.py + ' — ' + w.ru, on: { click: function () { showWord(w); } } }, w.hz);
          })),
          h('button', { class: 'btn primary', style: 'margin-top:10px;padding:11px 12px;font-size:14px', on: { click: startOpenedQuiz } },
            '⚡ Быстрая викторина · ' + opened.length + ' ' + plural(opened.length, 'слово', 'слова', 'слов'))]
        : h('div', { class: 'muted', style: 'font-size:13px;line-height:1.4' }, 'Слова, которые ты изучаешь или повторяешь, появятся здесь.'));
    var list = h('div', {}, S.lessons.map(lessonCard));
    render(h('div', {}, top, todayBlock(), openedBlock,
      d ? h('button', { class: 'btn rev', on: { click: startReview } }, '🔁  Пора повторить · ' + d + ' ' + plural(d, 'слово', 'слова', 'слов')) : null,
      list), true);
  }

  /* --- Практика --- */
  function tabPractice() {
    var info = h('div', { class: 'sub' }), chips;
    function update() { info.textContent = scopeInfo(); }
    chips = scopeBar(update);
    var games = [
      ['🔤', 'Выбери слово', 'Перевод → иероглиф', function () { startQuiz('word'); }],
      ['📖', 'Выбери перевод', 'Иероглиф → перевод', function () { startQuiz('meaning'); }],
      ['🔗', 'Пары', 'Соедини слово и перевод', runMatch],
      ['🧠', 'Мемори', 'Найди пары карточек', runMemory],
      ['🧩', 'Собери слово', 'Сложи из иероглифов', runBuild],
      ['📝', 'Заполни пропуск', 'Вставь слово в пример', startGaps],
      ['💬', 'Диалоги', 'Соедини реплику и ответ', startDialogueMatch],
      ['📚', 'Тексты и примеры', 'Примеры из HSK, фразы и перевод', showPhrases]
    ];
    var grid = h('div', { class: 'grid' });
    games.forEach(function (g) {
      grid.appendChild(h('button', { class: 'tile', on: { click: g[3] } }, h('div', { class: 'e' }, g[0]), h('div', { class: 't' }, g[1]), h('div', { class: 's' }, g[2])));
    });
    var d = dueCount();
    render(h('div', {}, titleRow('Практика'), chips, info,
      h('button', { class: 'btn primary', on: { click: startEndless } }, '∞  Без остановки'),
      h('div', { style: 'height:10px' }),
      h('button', { class: 'btn', on: { click: function () { startQuiz('mix'); } } }, '▶  10 заданий'),
      d ? h('div', { style: 'height:10px' }) : null,
      d ? h('button', { class: 'btn rev', style: 'margin:0', on: { click: startReview } }, '🔁  Повторение · ' + d + ' ' + plural(d, 'слово', 'слова', 'слов')) : null,
      grid), true);
    update(); chips.sync();
  }

  /* --- Слова --- */
  function tabWords() {
    var q = '', listEl = h('div', { class: 'list' }), count = h('div', { class: 'muted', style: 'margin:0 2px 8px;font-size:13px' });
    function fill() {
      listEl.innerHTML = '';
      var items = scope().filter(function (w) { return !q || norm(w.hz + ' ' + w.py + ' ' + w.ru).indexOf(q) >= 0; });
      count.textContent = scopeInfo() + (q ? ' · найдено: ' + items.length : '');
      items.forEach(function (w) {
        var s = S.scores[w.id], cls = s == null ? '' : (s >= 4 ? ' k' : ' l');
        listEl.appendChild(h('button', { class: 'row', on: { click: function () { showWord(w); } } },
          h('div', { class: 'hzl' }, w.hz), h('div', { class: 'mid' }, h('div', { class: 'pl' }, w.py), h('div', { class: 'rl' }, w.ru)),
          h('div', { class: 'dot' + cls })));
      });
    }
    var chips = scopeBar(fill);
    var input = h('input', { class: 'search', type: 'search', placeholder: 'Поиск: иероглиф, pinyin или перевод', on: { input: function (e) { q = norm(e.target.value.trim()); fill(); } } });
    render(h('div', {}, titleRow('Слова HSK ' + S.level), chips, input, count, listEl), true);
    fill(); chips.sync();
  }

  /* --- Я --- */
  function tabMe() {
    var total = S.words.filter(function (w) { return w.lv === S.level; }).length, known = 0, started = 0;
    S.words.forEach(function (w) { if (w.lv !== S.level) return; var s = S.scores[w.id]; if (s != null) started++; if (s >= 4) known++; });
    var kp = h('div', { class: 'kp' },
      h('div', {}, h('b', {}, S.user ? S.user.xp : '—'), h('span', {}, 'очков XP')),
      h('div', {}, h('b', {}, S.user ? S.user.streak : '—'), h('span', {}, 'дней подряд')),
      h('div', {}, h('b', {}, known + ' / ' + total), h('span', {}, 'слов выучено')),
      h('div', {}, h('b', {}, started), h('span', {}, 'слов начато')));
    var rows = S.lessons.map(function (L) {
      var st = lstat(L);
      return h('button', { class: 'lp', on: { click: function () { setCur(L); showTab('course'); } } },
        h('span', { class: 'n' }, 'Урок ' + L), h('span', { class: 'b2' }, h('i', { style: 'width:' + Math.round(st.known / st.n * 100) + '%' })), h('span', { class: 'c' }, st.known + '/' + st.n));
    });
    render(h('div', {}, titleRow('Мой прогресс'), kp, h('div', { class: 'sub' }, 'По урокам HSK ' + S.level), rows,
      online() ? null : h('div', { class: 'note muted' }, 'Открыто вне Telegram: прогресс не сохраняется')), true);
  }

  /* ---------- header & summary ---------- */
  function header(title, right, onClose) {
    return h('div', { class: 'hdr' }, h('button', { class: 'x', on: { click: onClose || home } }, '✕'), h('div', { class: 'ttl' }, title), h('div', { class: 'cnt' }, right || ''));
  }
  function bar(p) { return h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.round(p * 100) + '%' })); }

  function finish(title, game, results, bonus, again, note) {
    render(h('div', { class: 'center' }, h('div', { class: 'big' }, '⏳'), h('div', { class: 'muted' }, 'Сохраняю…')));
    submit(game, results, bonus).then(function (r) {
      var good = results.filter(function (x) { return x.ok; }).length;
      var main = note || (results.length ? good + ' / ' + results.length : 'Готово');
      var stars = roundStars(results);
      var seenWrong = {}, wrongWords = [];
      results.forEach(function (x) { if (!x.ok && !seenWrong[x.id] && S.byId[x.id]) { seenWrong[x.id] = 1; wrongWords.push(S.byId[x.id]); } });
      render(h('div', { class: 'center' },
        h('div', { class: 'big' }, results.length && good === results.length || !results.length ? '🎉' : '👍'),
        h('h2', {}, title),
        h('div', { class: 'sum' }, stars ? h('div', { class: 'stars' }, stars.text) : null,
          stars ? h('div', { class: 'muted', style: 'font-size:13px;margin-bottom:4px' }, stars.pct + '% точности') : null,
          h('div', { class: 'sc' }, main),
          r ? h('div', { class: 'muted' }, '+' + r.gained + ' XP') : h('div', { class: 'muted' }, online() ? 'Не удалось сохранить прогресс' : 'Прогресс не сохраняется вне Telegram')),
        h('button', { class: 'btn primary', on: { click: again } }, 'Ещё раз'),
        wrongWords.length ? h('div', { style: 'height:10px' }) : null,
        wrongWords.length ? h('button', { class: 'btn', on: { click: function () { startMistakes(wrongWords); } } }, '↻ Повторить ошибки · ' + wrongWords.length) : null,
        h('div', { style: 'height:10px' }),
        h('button', { class: 'btn', on: { click: home } }, 'В меню')
      ));
    });
  }

  /* ---------- quiz ---------- */
  var QLABEL = { word: 'Выбери слово', meaning: 'Выбери перевод' };
  function buildQ(t, w) {
    var opts, key;
    if (t === 'word') { opts = distract(w, 3, S.words, function (o) { return o.hz; }); key = 'hz'; }
    else { opts = distract(w, 3, S.words, function (o) { return o.ru; }); }
    opts = shuffle(opts.concat([w]));
    return { t: t, w: w, opts: opts, ans: opts.indexOf(w) };
  }
  function startQuiz(kind) {
    var ws = scope();
    if (!ws.length) { toast('В этом наборе нет слов для такого задания. Выбери «Все».'); return; }
    var qs = pickWeak(ws, 10).map(function (w) {
      var t = kind;
      if (kind === 'mix') { var ty = ['word', 'meaning']; t = ty[rand(ty.length)]; }
      return buildQ(t, w);
    });
    var titles = { mix: 'Практика', word: 'Выбери слово', meaning: 'Выбери перевод' };
    runQuiz(titles[kind], kind, qs, function () { startQuiz(kind); });
  }
  function runQuiz(title, game, qs, again, opts2) {
    var i = 0, sel = null, checked = false, results = [], sent = 0, endless = !!(opts2 && opts2.more);
    function flush() {
      var rest = results.slice(sent, sent + 12); if (!rest.length) return;
      sent += rest.length;
      submit(game, rest);
    }
    function closeQuiz() {
      var n = results.length - sent;
      if (endless) { flush(); if (n > 0) toast('Сохранено: ' + results.length + ' ' + plural(results.length, 'ответ', 'ответа', 'ответов')); }
      else if (n > 0) submit(game, results, 0);
      home();
    }
    function draw() {
      var q = qs[i], w = q.w;
      var prompt;
      if (q.t === 'gap') prompt = h('div', { class: 'prompt' }, h('div', { class: 'q' }, 'Вставь пропущенное слово'), h('div', { class: 'gapz' }, gapLine(q.gap.z, null)), h('div', { class: 'py' }, q.gap.p),
        q.gap.r ? h('div', { class: 'muted', style: 'font-size:15px;line-height:1.4;margin-top:7px' }, q.gap.r) : null);
      else if (q.t === 'word') prompt = h('div', { class: 'prompt' }, h('div', { class: 'q' }, QLABEL.word), h('div', { class: 'ru' }, w.ru));
      else prompt = h('div', { class: 'prompt' }, h('div', { class: 'q' }, QLABEL[q.t]), h('div', { class: 'hzb' }, w.hz), h('div', { class: 'py' }, w.py));
      var opts = h('div', { class: 'opts' + (q.t === 'picture' ? ' pic' : '') });
      q.opts.forEach(function (o, k) {
        var cls = 'opt' + (sel === k ? ' sel' : '');
        if (checked) { if (k === q.ans) cls = 'opt ok'; else if (k === sel) cls = 'opt bad'; }
        var inner;
        if (q.t === 'word') inner = h('span', { class: 'hz' }, o.hz);
        else if (q.t === 'gap') inner = h('span', { class: 'hz' }, o);
        else inner = h('span', { class: 'tx' }, o.ru);
        opts.appendChild(h('button', { class: cls, on: { click: function () { if (!checked) { sel = k; draw(); } } } }, inner));
      });
      var fb = null;
      if (checked) {
        var ok = sel === q.ans;
        if (q.t === 'gap') {
          var fullZ = q.gap.z.replace(/_+/g, w.hz);
          fb = h('div', { class: 'fb ' + (ok ? 'ok' : 'bad') }, h('b', {}, ok ? '✅ Верно!' : '❌ Неверно'),
            h('div', { class: 'w gapz' }, gapLine(q.gap.z, w.hz)), h('div', {}, q.gap.r),
            window.speechSynthesis ? h('button', { class: 'spk', on: { click: function () { speak(fullZ); } } }, '🔊 Произнести') : null);
        } else {
          fb = h('div', { class: 'fb ' + (ok ? 'ok' : 'bad') }, h('b', {}, ok ? '✅ Верно!' : '❌ Неверно'),
            h('div', { class: 'w' }, w.hz + ' · ' + w.py), h('div', {}, w.ru),
            window.speechSynthesis ? h('button', { class: 'spk', on: { click: function () { speak(w.hz); } } }, '🔊 Произнести') : null);
        }
      }
      var btn = h('button', {
        class: 'btn primary', disabled: !checked && sel === null,
        on: { click: function () {
          if (!checked) {
            var ok2 = sel === q.ans; results.push({ id: w.id, ok: ok2 }); haptic(ok2 ? 'success' : 'error'); checked = true;
            if (endless && results.length - sent >= 10) flush();
            draw();
          } else {
            i++; sel = null; checked = false;
            if (i >= qs.length) { if (endless) qs = qs.concat(opts2.more()); else { finish(title, game, results, 0, again); return; } }
            draw();
          }
        } }
      }, checked ? (!endless && i === qs.length - 1 ? 'Завершить' : 'Дальше') : 'Проверить');
      render(h('div', {}, header(title, endless ? String(i + 1) : (i + 1) + '/' + qs.length, closeQuiz), bar(endless ? (i % 10) / 10 : i / qs.length), prompt, opts, fb, h('div', { class: 'foot' }, btn)));
    }
    go('quiz'); draw();
  }

  function mixQ(w) { var ty = ['word', 'meaning']; return buildQ(ty[rand(ty.length)], w); }
  function startEndless() {
    var ws = scope();
    if (!ws.length) { toast('Нет слов в выбранном уроке'); return; }
    var recent = [];
    function more() {
      var pool = ws.filter(function (w) { return recent.indexOf(w.id) < 0; });
      if (pool.length < Math.min(10, ws.length)) { pool = ws; recent = []; }
      var batch = pickWeak(pool, 10);
      batch.forEach(function (w) { recent.push(w.id); });
      recent = recent.slice(-Math.min(15, Math.floor(ws.length / 2)));
      return batch.map(mixQ);
    }
    runQuiz('Без остановки', 'mix', more(), startEndless, { more: more });
  }
  function startReview() {
    var ws = S.words.filter(function (w) { return S.due[w.id]; });
    if (!ws.length) { toast('Пока нечего повторять 🎉'); return; }
    // Повторяем все слова, которые сейчас положено повторить, без ограничения в 10.
    var all = shuffle(ws).sort(function (a, b) { return bucket(a) - bucket(b); });
    runQuiz('Повторение', 'review', all.map(mixQ), startReview);
  }

  /* ---------- gap fill (предложения и диалоги с пропуском) ---------- */
  function startGaps() {
    // Наши пропуски + автоматические пропуски из примеров слов @newsilkroad_bot.
    // У каждого слова HSK 2–6 есть пример; берём все слова выбранного урока/HSK.
    var dyn = scope().filter(function (w) { return w.ex && w.ex.indexOf(w.hz) >= 0; }).map(function (w) {
      var pool = scope().filter(function (o) { return o.id !== w.id && o.hz !== w.hz; });
      if (pool.length < 3) pool = S.words.filter(function (o) { return o.lv === w.lv && o.id !== w.id && o.hz !== w.hz; });
      var ds = distract(w, 3, pool, function (o) { return o.hz; });
      return { z: w.ex.split(w.hz).join('___'), p: w.exPy || '', a: w.hz, o: ds.map(function (o) { return o.hz; }),
        r: w.exRu || w.ru, lv: w.lv, l: (w.ls[0] || 1), _w: w };
    });
    var seen = {}, gs = [];
    dyn.concat(contentScope('gaps')).forEach(function (g) { if (!seen[g.z]) { seen[g.z] = 1; gs.push(g); } });
    if (!gs.length) {
      toast(S.lesson ? 'В этом уроке пока нет пропусков. Выбери «Весь HSK ' + S.level + '».' : 'Для HSK ' + S.level + ' пока нет пропусков');
      return;
    }
    var picked = shuffle(gs).sort(function (a, b) {
      var wa = a._w || S.byHz[a.a], wb = b._w || S.byHz[b.a];
      return (wa ? bucket(wa) : 3) - (wb ? bucket(wb) : 3);
    });
    var qs = picked.map(function (g) {
      var opts = shuffle([g.a].concat(g.o || []));
      return {
        t: 'gap', gap: g, opts: opts, ans: opts.indexOf(g.a),
        w: g._w || S.byHz[g.a] || { id: 0, hz: g.a, py: '', ru: g.r, lv: S.level, ls: [] }
      };
    });
    runQuiz('Заполни пропуск', 'gap', qs, startGaps);
  }

  /* ---------- диалоги: соединить реплику и ответ ---------- */
  function startDialogueMatch() {
    var all = contentScope('qa');
    if (all.length < 2) {
      toast(S.lesson ? 'В этом уроке пока нет диалогов. Выбери «Весь HSK ' + S.level + '».' : 'Для HSK ' + S.level + ' пока нет диалогов');
      return;
    }
    var items = shuffle(all).slice(0, 4);
    var L = shuffle(items), R = shuffle(items), done = {}, sel = null, flash = null;
    function draw() {
      function mk(side, it) {
        var cls = 'm' + (done[it._id] ? ' done' : '') + (sel && sel.side === side && sel.id === it._id ? ' sel' : '') +
          (flash && ((flash.side === side && flash.id === it._id) || (flash.side2 === side && flash.id2 === it._id)) ? ' err' : '');
        return h('button', { class: cls, on: { click: function () { tap(side, it); } } },
          h('div', { class: 'c' }, side === 'L' ? it.q : it.a), h('div', { class: 'b' }, side === 'L' ? it.qp : it.ap));
      }
      var left = h('div', { class: 'col' }, L.map(function (it) { return mk('L', it); }));
      var right = h('div', { class: 'col' }, R.map(function (it) { return mk('R', it); }));
      var n = Object.keys(done).length;
      render(h('div', {}, header('Диалоги', n + '/' + items.length), bar(n / items.length),
        h('div', { class: 'prompt' }, h('div', { class: 'q' }, 'Соедини реплику с подходящим ответом')), h('div', { class: 'cols' }, left, right)));
    }
    function tap(side, it) {
      if (done[it._id]) return;
      if (!sel || sel.side === side) { sel = { side: side, id: it._id }; draw(); return; }
      if (sel.id === it._id) {
        done[it._id] = true; sel = null; haptic('success'); toast(it.qr + ' — ' + it.ar); draw();
        if (Object.keys(done).length === items.length) setTimeout(function () {
          finish('Диалоги', 'dialogue', [], 10, startDialogueMatch, items.length + ' ' + plural(items.length, 'пара', 'пары', 'пар'));
        }, 500);
      } else {
        flash = { side: sel.side, id: sel.id, side2: side, id2: it._id }; sel = null; haptic('error'); draw();
        setTimeout(function () { flash = null; draw(); }, 450);
      }
    }
    go('dialogue'); draw();
  }

  /* ---------- список фраз и словосочетаний ---------- */
  function showPhrases() {
    // Сначала примеры слов @newsilkroad_bot (для HSK 2–6 у каждого слова есть предложение),
    // затем наши фразы из content_more, перенесённые на новую программу.
    var ex = scope().filter(function (w) { return w.ex && w.exRu; }).map(function (w) {
      return { z: w.ex, p: w.exPy || '', r: w.exRu, l: (w.ls[0] || 1), lv: w.lv, ex: 1 };
    });
    var seen = {}, ps = [];
    ex.concat(contentScope('phrases').slice()).forEach(function (p) { if (!seen[p.z]) { seen[p.z] = 1; ps.push(p); } });
    ps.sort(function (a, b) { return (a.l || 0) - (b.l || 0); });
    if (!ps.length) {
      toast(S.lesson ? 'В этом уроке пока нет фраз. Выбери «Весь HSK ' + S.level + '».' : 'Для HSK ' + S.level + ' пока нет фраз');
      return;
    }
    var rows = ps.map(function (p) {
      return h('div', { class: 'ph' + (p.ex ? ' ex' : '') },
        h('div', { class: 'phl' }, 'Урок ' + p.l),
        h('div', { class: 'phz' }, p.z),
        h('div', { class: 'php' }, p.p),
        h('div', { class: 'phr' }, p.r),
        window.speechSynthesis ? h('button', { class: 'spk', on: { click: function () { speak(p.z); } } }, '🔊 Произнести') : null);
    });
    render(h('div', {}, header('Тексты и примеры', ps.length + ' ' + plural(ps.length, 'текст', 'текста', 'текстов')),
      h('div', { class: 'sub' }, scopeInfo()), h('div', { class: 'list' }, rows)));
  }

  /* ---------- «Текст урока» и викторина по тексту ---------- */
  function lessonTextEntry(lv, L) {
    var arr = S.texts && (S.texts[String(lv)] || S.texts[lv]);
    return arr && arr[L - 1];
  }
  function openLessonText(lv, L) {
    var tx = lessonTextEntry(lv, L);
    if (!tx) { toast('Текст для этого урока пока не готов'); return; }
    var rows = tx.sentences.map(function (s) {
      return h('div', { class: 'lt-s' },
        h('button', { class: 'lt-z', on: { click: function () { speak(s.z); } } }, s.z),
        s.p ? h('div', { class: 'lt-p' }, s.p) : null,
        h('div', { class: 'lt-r' }, s.r));
    });
    var words = h('div', { class: 'lt-words' }, tx.used.map(function (w) { return h('span', { class: 'lt-word' }, w); }));
    render(h('div', {},
      header('Текст урока · ' + L, 'HSK ' + lv),
      h('div', { class: 'lt-head' }, h('div', { class: 'tk' }, 'HSK ' + lv + ' · УРОК ' + L), h('h1', { class: 'lt-title' }, tx.title || '')),
      h('div', { class: 'lt-newlabel' }, 'НОВЫЕ СЛОВА В ТЕКСТЕ'),
      words,
      h('div', { class: 'lt-body' }, rows),
      window.speechSynthesis ? h('button', { class: 'btn', style: 'margin-bottom:10px', on: { click: function () { speak(tx.sentences.map(function (s) { return s.z; }).join('')); } } }, '🔊 Прослушать текст') : null,
      h('button', { class: 'btn primary', on: { click: function () { startTextQuiz(lv, L); } } }, '🎯 Викторина по тексту · ' + tx.quiz.length + ' ' + plural(tx.quiz.length, 'вопрос', 'вопроса', 'вопросов')),
      h('div', { class: 'note muted' }, 'В каждом вопросе пропущено новое слово из этого текста. Нажми на предложение, чтобы услышать его.')));
  }
  function startTextQuiz(lv, L) {
    var tx = lessonTextEntry(lv, L);
    if (!tx || !tx.quiz || !tx.quiz.length) { toast('Для этого урока пока нет вопросов'); return; }
    var qs = tx.quiz.map(function (q) {
      var w = S.byLvHz[lv + '|' + q.a];
      if (!w) return null;
      var opts = shuffle([q.a].concat(q.o || []));
      return { t: 'gap', gap: { z: q.z, p: '', a: q.a, o: q.o || [], r: q.r }, opts: opts, ans: opts.indexOf(q.a), w: w };
    }).filter(function (q) { return !!q; });
    if (!qs.length) { toast('Для этого урока пока нет вопросов'); return; }
    runQuiz('Викторина по тексту · урок ' + L, 'text', shuffle(qs), function () { startTextQuiz(lv, L); });
  }

  /* ---------- learn (flashcards) ---------- */
  function runLearn(L) {
    var all = L ? (S.lw[L] || []) : scope();
    if (!all.length) { toast('Нет слов для изучения'); return; }
    function rank(w) { var s = S.scores[w.id]; return s == null ? 0 : (s < 2 ? 1 : (s < 4 ? 2 : 3)); }
    // Без ограничения в 10: прокручиваем все слова выбранного урока / всего HSK.
    var ws = shuffle(all).sort(function (a, b) { return rank(a) - rank(b); });
    var i = 0, flipped = false, results = [];
    function draw() {
      var w = ws[i];
      var card = h('div', { class: 'fc' }, h('div', { class: 'hzz' }, w.hz));
      if (flipped) {
        card.appendChild(h('div', { class: 'pyz' }, w.py)); card.appendChild(h('div', { class: 'ruz' }, w.ru));
        if (w.ex) {
          card.appendChild(h('div', { class: 'exz' }, w.ex));
          if (w.exRu) card.appendChild(h('div', { class: 'exr' }, w.exRu));
        }
        if (window.speechSynthesis) card.appendChild(h('button', { class: 'spk', on: { click: function () { speak(w.hz); } } }, '🔊 Произнести'));
      } else card.appendChild(h('div', { class: 'muted', style: 'margin-top:6px' }, 'Вспомни перевод и произношение'));
      var actions = flipped
        ? h('div', { class: 'two' },
            h('button', { class: 'btn again', on: { click: function () { next(false); } } }, '↺  Ещё раз'),
            h('button', { class: 'btn good', on: { click: function () { next(true); } } }, '✓  Знаю'))
        : h('button', { class: 'btn primary', on: { click: function () { flipped = true; draw(); } } }, 'Показать ответ');
      render(h('div', {}, header('Учить' + (L ? ' · урок ' + L : ''), (i + 1) + '/' + ws.length), bar(i / ws.length), card, actions));
    }
    function next(ok) {
      results.push({ id: ws[i].id, ok: ok }); haptic(ok ? 'success' : 'error');
      i++; flipped = false;
      if (i >= ws.length) finish('Учить' + (L ? ' · урок ' + L : ''), 'learn', results, 0, function () { runLearn(L); }); else draw();
    }
    go('learn'); draw();
  }

  /* ---------- match (pairs) ---------- */
  function runMatch() {
    var ws = pickWeak(scope(), 6);
    if (ws.length < 3) { toast('В наборе слишком мало слов'); return; }
    var L = shuffle(ws), R = shuffle(ws), done = {}, miss = {}, sel = null, flash = null;
    function draw() {
      function mk(side, w) {
        var cls = 'm' + (done[w.id] ? ' done' : '') + (sel && sel.side === side && sel.id === w.id ? ' sel' : '') + (flash && ((flash.side === side && flash.id === w.id) || (flash.side2 === side && flash.id2 === w.id)) ? ' err' : '');
        var inner = side === 'L' ? [h('div', { class: 'a' }, w.hz), h('div', { class: 'b' }, w.py)] : h('div', { class: 'c' }, cut(w.ru, 38));
        return h('button', { class: cls, on: { click: function () { tap(side, w); } } }, inner);
      }
      var left = h('div', { class: 'col' }, L.map(function (w) { return mk('L', w); }));
      var right = h('div', { class: 'col' }, R.map(function (w) { return mk('R', w); }));
      var n = Object.keys(done).length;
      render(h('div', {}, header('Пары', n + '/' + ws.length), bar(n / ws.length), h('div', { class: 'prompt' }, h('div', { class: 'q' }, 'Соедини слово и перевод')), h('div', { class: 'cols' }, left, right)));
    }
    function tap(side, w) {
      if (!sel || sel.side === side) { sel = { side: side, id: w.id }; draw(); return; }
      if (sel.id === w.id) {
        done[w.id] = true; sel = null; haptic('success'); draw();
        if (Object.keys(done).length === ws.length) setTimeout(function () {
          finish('Пары', 'match', ws.map(function (x) { return { id: x.id, ok: !miss[x.id] }; }), 0, runMatch);
        }, 450);
      } else {
        miss[sel.id] = true; miss[w.id] = true; haptic('error');
        flash = { side: sel.side, id: sel.id, side2: side, id2: w.id }; sel = null; draw();
        setTimeout(function () { flash = null; draw(); }, 450);
      }
    }
    go('match'); draw();
  }

  /* ---------- memory ---------- */
  function runMemory() {
    var ws = pickWeak(scope(), 6);
    if (ws.length < 3) { toast('В наборе слишком мало слов'); return; }
    var cards = [];
    ws.forEach(function (w) { cards.push({ id: w.id, k: 'hz' }); cards.push({ id: w.id, k: 'ru' }); });
    cards = shuffle(cards);
    var open = [], matched = {}, moves = 0, lock = false;
    function draw() {
      var grid = h('div', { class: 'mem' });
      cards.forEach(function (c, i) {
        var w = S.byId[c.id], isM = matched[c.id], isO = open.indexOf(i) >= 0;
        var inner = '?';
        if (isM || isO) inner = c.k === 'hz' ? [h('div', { class: 'hzc' }, w.hz), h('div', { class: 'pyc' }, w.py)] : h('div', { class: 'ruc' }, cut(w.ru, 30));
        grid.appendChild(h('button', { class: 'card' + (isM ? ' matched' : (isO ? ' open' : '')), on: { click: function () { tap(i); } } }, inner));
      });
      render(h('div', {}, header('Мемори', 'ходов: ' + moves), bar(Object.keys(matched).length / ws.length), grid));
    }
    function tap(i) {
      if (lock || matched[cards[i].id] || open.indexOf(i) >= 0) return;
      open.push(i); draw();
      if (open.length === 2) {
        moves++;
        var a = cards[open[0]], b = cards[open[1]];
        if (a.id === b.id && a.k !== b.k) {
          matched[a.id] = true; open = []; haptic('success'); draw();
          if (Object.keys(matched).length === ws.length) setTimeout(function () { finish('Мемори', 'memory', [], 10, runMemory, moves + ' ходов'); }, 500);
        } else {
          lock = true; haptic('error');
          setTimeout(function () { open = []; lock = false; draw(); }, 850);
        }
      }
    }
    go('memory'); draw();
  }

  /* ---------- build word ---------- */
  function runBuild() {
    var ws = pickWeak(scope().filter(function (w) { return w.hz.length >= 2 && w.hz.length <= 5; }), 8);
    if (!ws.length) { toast('В этом наборе нет составных слов. Выбери «Все».'); return; }
    var i = 0, results = [], slots, chips, wrong, shown, status;
    function setup() {
      var w = ws[i], letters = Array.from(w.hz), idx = letters.map(function (_, k) { return k; }), order = shuffle(idx), t = 0;
      while (letters.length > 1 && order.join() === idx.join() && t++ < 6) order = shuffle(idx);
      chips = order.map(function (k) { return { ch: letters[k], used: false }; });
      slots = []; wrong = false; shown = false; status = '';
    }
    function draw() {
      var w = ws[i], n = Array.from(w.hz).length;
      var slotEls = h('div', { class: 'slots' });
      for (var s = 0; s < n; s++) (function (s) {
        var c = slots[s];
        slotEls.appendChild(h('button', { class: 'slot' + (c ? ' f' : '') + (status === 'ok' ? ' ok' : '') + (status === 'bad' ? ' bad' : ''),
          on: { click: function () { if (status || !c) return; chips[c.ci].used = false; slots.splice(s, 1); draw(); } } }, c ? c.ch : ''));
      })(s);
      var chipEls = h('div', { class: 'chs' });
      chips.forEach(function (c, ci) {
        chipEls.appendChild(h('button', { class: 'ch' + (c.used ? ' used' : ''), on: { click: function () {
          if (status || c.used || slots.length >= n) return;
          c.used = true; slots.push({ ch: c.ch, ci: ci });
          if (slots.length === n) check(); else draw();
        } } }, c.ch));
      });
      var fb = status === 'ok' || shown ? h('div', { class: 'fb ' + (status === 'ok' ? 'ok' : 'bad') }, h('div', { class: 'w' }, w.hz + ' · ' + w.py), h('div', {}, w.ru)) : null;
      var action = status === 'ok' || shown ? h('div', { class: 'foot' }, h('button', { class: 'btn primary', on: { click: next } }, i === ws.length - 1 ? 'Завершить' : 'Дальше')) :
        h('button', { class: 'link', on: { click: skip } }, 'Не знаю, показать ответ');
      render(h('div', {}, header('Собери слово', (i + 1) + '/' + ws.length), bar(i / ws.length),
        h('div', { class: 'prompt' }, h('div', { class: 'q' }, 'Сложи слово из иероглифов'), h('div', { class: 'ru' }, w.ru), h('div', { class: 'py' }, w.py)),
        slotEls, status === 'ok' || shown ? null : chipEls, fb, action));
    }
    function check() {
      var w = ws[i], got = slots.map(function (s) { return s.ch; }).join('');
      if (got === w.hz) { status = 'ok'; results.push({ id: w.id, ok: !wrong }); haptic('success'); draw(); }
      else {
        wrong = true; status = 'bad'; haptic('error'); draw();
        setTimeout(function () { status = ''; slots = []; chips.forEach(function (c) { c.used = false; }); draw(); }, 650);
      }
    }
    function skip() {
      var w = ws[i]; results.push({ id: w.id, ok: false }); shown = true;
      slots = Array.from(w.hz).map(function (c) { return { ch: c, ci: -1 }; }); status = 'ok'; draw();
    }
    function next() { i++; if (i >= ws.length) finish('Собери слово', 'build', results, 0, runBuild); else { setup(); draw(); } }
    go('build'); setup(); draw();
  }

  /* ---------- word detail ---------- */
  function showWord(w) {
    var s = S.scores[w.id];
    var st = s == null ? 'Новое слово' : (s >= 4 ? 'Выучено ✓' : (s === 3 ? 'Помню · закрепляю' : 'Учу · ' + s + ' из 5'));
    var ov = h('div', { class: 'ov', on: { click: function (e) { if (e.target === ov) ov.remove(); } } },
      h('div', { class: 'sheet' },
        h('div', { class: 'hzx' }, w.hz), h('div', { class: 'py2' }, w.py), h('div', { class: 'ru2' }, w.ru),
        Array.from(w.hz).length > 1 ? h('div', { class: 'parts' }, Array.from(w.hz).map(function (c) { return h('span', {}, c); })) : null,
        w.ex ? h('div', { class: 'wdetail' },
          h('div', { class: 'muted', style: 'font-size:12px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px' }, 'Пример'),
          h('div', { style: 'font-size:21px;font-weight:600;line-height:1.5' }, w.ex),
          w.exPy ? h('div', { class: 'muted', style: 'font-size:14px;line-height:1.4;margin-top:4px' }, w.exPy) : null,
          w.exRu ? h('div', { style: 'font-size:15px;line-height:1.4;margin-top:5px' }, w.exRu) : null) : null,
        w.ls.length ? h('div', { class: 'st' }, 'HSK ' + w.lv + ' · ' + (w.ls.length > 1 ? 'уроки: ' : 'урок ') + w.ls.join(', ')) : null,
        h('div', { class: 'st' }, st),
        window.speechSynthesis ? h('button', { class: 'btn', on: { click: function () { speak(w.hz); } } }, '🔊  Произнести') : null,
        h('div', { style: 'height:10px' }),
        h('button', { class: 'btn primary', on: { click: function () { ov.remove(); } } }, 'Закрыть')));
    document.body.appendChild(ov);
  }

  /* ---------- start ---------- */
  try {
    if (tg) {
      tg.ready(); tg.expand();
      if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
      if (tg.colorScheme) document.documentElement.setAttribute('data-theme', tg.colorScheme);
      if (tg.BackButton) tg.BackButton.onClick(function () { home(); });
    }
  } catch (e) {}
  if (!document.documentElement.getAttribute('data-theme') && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  render(h('div', { class: 'center' }, h('div', { class: 'big' }, '📚'), h('div', { class: 'muted' }, 'Загрузка…')));
  load().then(function () { showTab(S.tab || 'course'); }).catch(function () {
    render(h('div', { class: 'center' }, h('div', { class: 'big' }, '😕'), h('h2', {}, 'Не удалось загрузить слова'), h('div', { class: 'muted' }, 'Проверьте интернет и откройте приложение снова.')));
  });
})();
</script>
</body>
</html>
`;
