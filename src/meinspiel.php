<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mein Spiel</title>
<style>
  :root{color-scheme:light;--deep:#1f3d5a;--court:#3d6488;--ink:#16293b;--muted:#5f7689;--rule:#d9e3ea;--paper:#fff;--tint:#e4eef6}
  *{box-sizing:border-box}
  body{margin:0;background:#eef3f7;color:var(--ink);font:16px/1.5 "Segoe UI",Arial,sans-serif}
  header{background:var(--deep);color:#fff;padding:22px max(16px,calc((100% - 900px)/2))}
  header p{margin:0;color:#d3e2ee;font-size:14px}
  h1{margin:2px 0 0;font-size:clamp(26px,5vw,36px);line-height:1.2}
  main{max-width:900px;margin:20px auto;padding:0 16px 40px}
  .panel,.card{background:var(--paper);border:1px solid var(--rule);border-radius:8px;box-shadow:0 3px 12px rgba(12,26,40,.07)}
  .panel{padding:18px}
  label{display:block;font-weight:600;margin-bottom:5px}
  input,select{width:100%;min-height:44px;padding:8px 10px;border:1px solid #aebfc9;border-radius:4px;background:#fff;color:var(--ink);font:inherit}
  input:focus-visible,select:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  .hdr{display:flex;justify-content:space-between;align-items:center;gap:12px}
  .hdr>div:first-child{min-width:0}
  .tools{display:flex;gap:8px;flex:none}
  .icon-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:44px;min-width:44px;margin:0;padding:0 10px;border:1px solid rgba(255,255,255,.35);border-radius:6px;background:rgba(255,255,255,.08);color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1;cursor:pointer}
  .icon-btn:hover{background:rgba(255,255,255,.18)}
  .icon-btn:focus-visible,.icon-btn:focus-within{outline:3px solid #82b8e4;outline-offset:2px}
  .icon-btn svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .lang select{width:auto;min-height:0;padding:0 2px;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;appearance:none;-webkit-appearance:none}
  .lang select:focus-visible{outline:none}
  .lang select option{color:var(--ink)}
  #reload.spin svg{animation:spin .6s linear infinite}
  footer{max-width:900px;margin:0 auto;padding:0 16px 32px}
  .fb{display:flex;align-items:center;gap:14px;min-height:64px;padding:14px 16px;border:1px solid var(--rule);border-left:4px solid #1877f2;border-radius:8px;background:var(--paper);color:var(--ink);text-decoration:none;box-shadow:0 3px 12px rgba(12,26,40,.07)}
  .fb:hover{background:#f0f5ff}
  .fb:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  .fb svg{width:40px;height:40px;flex:none}
  .fb span{display:flex;flex-direction:column;min-width:0}
  .fb strong{color:#1877f2;font-size:17px}
  .fb small{color:var(--muted);font-size:14px;overflow-wrap:anywhere}
  @keyframes spin{to{transform:rotate(360deg)}}
  .combobox{position:relative}
  .options{position:absolute;z-index:10;top:100%;left:0;right:0;max-height:min(280px,45vh);overflow-y:auto;margin:2px 0 0;padding:4px 0;list-style:none;background:#fff;border:1px solid #aebfc9;border-radius:4px;box-shadow:0 6px 16px rgba(12,26,40,.16)}
  .options[hidden]{display:none}
  .options li{padding:10px 12px;min-height:44px;cursor:pointer;overflow-wrap:anywhere}
  .options li[aria-selected=true],.options li:hover{background:var(--tint)}
  .options small{display:block;color:var(--muted)}
  .hint,.empty{color:var(--muted)}
  .hint{font-size:14px;margin:8px 0 0}
  .rule-legend{margin-top:20px;padding:14px 16px;border:1px solid var(--rule);border-radius:8px;background:#fff;color:var(--ink)}
  .rule-legend strong{display:block;margin-bottom:5px}
  .rule-legend p{margin:0;color:var(--muted);font-size:14px}
  .error{background:#fbe6e8;color:#8b1c28;border-left:4px solid #c22e3c;padding:12px}
  h2{font-size:22px;margin:24px 0 10px}
  .selected{margin:22px 0 0;font-size:24px;overflow-wrap:anywhere}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px}
  .card{padding:14px;min-width:0;overflow-wrap:anywhere}
  .card h3{margin:0 0 6px;font-size:17px}
  .card p{margin:4px 0}
  .meta{font-size:14px;color:var(--muted)}
  .badge{display:inline-block;background:var(--tint);color:var(--deep);border-radius:4px;padding:2px 7px;font-size:13px;font-weight:600}
  .match-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
  .score{font-size:28px;font-weight:700;line-height:1.1;color:var(--deep);font-variant-numeric:tabular-nums}
  .card.upcoming{border-left:4px solid var(--court)}
  .time{font-size:28px;font-weight:700;line-height:1.1;color:var(--deep);font-variant-numeric:tabular-nums}
  .time.none{font-size:16px;font-weight:600;color:var(--muted)}
  .when{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;min-width:0}
  .when .court{font-size:18px;font-weight:600;color:var(--court)}
  .when .court.none{font-size:16px;color:var(--muted)}
  .teams{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;margin-top:8px}
  .teams span:last-child{text-align:right}
  .teams .versus{color:var(--muted);font-size:13px}
  .teams .opp{font-weight:700;font-size:18px;line-height:1.35}
  .card.won{background:#fff6cc;border-color:#ecd98a}
  .card.lost{background:#eceff2;border-color:#d3dae0}
  .person{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px}
  .person .partner-name{color:var(--ink);font-weight:700}
  .av{display:inline-block;flex:none;width:24px;height:24px;border-radius:50%;overflow:hidden;vertical-align:middle}
  h3.person .av{width:28px;height:28px}
  .av svg,.av img{display:block;width:100%;height:100%;fill:currentColor;object-fit:contain}
  .av-m{background:#d3e2ef;color:#3d6488}
  .av-w{background:#f6dadd;color:#c22e3c}
  .av-m,.av-w{background:transparent}
  .av-d{background:#e3e7ea;color:#5f7689}
  @media(max-width:600px){
    header{padding:18px 16px}
    main{margin:14px auto;padding:0 10px 30px}
    .panel{padding:14px}
    .cards{grid-template-columns:1fr}
    .teams{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
    .teams .versus{display:none}
    .teams span:last-child{text-align:right}
  }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="ic-m" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M10 64c0-15 10-24 22-24s22 9 22 24z"/></symbol>
  <symbol id="ic-w" viewBox="0 0 64 64"><path d="M18 30c0-14 6-20 14-20s14 6 14 20c0 7 2 11 5 14H13c3-3 5-7 5-14z" opacity=".55"/><circle cx="32" cy="25" r="10"/><path d="M13 64c0-14 8-22 19-22s19 8 19 22z"/></symbol>
  <symbol id="ic-d" viewBox="0 0 64 64"><circle cx="32" cy="25" r="11"/><path d="M12 64c0-14 9-23 20-23s20 9 20 23z"/></symbol>
</defs></svg>
<header>
  <div class="hdr">
    <div><p id="subtitle">Pickleball-Turnier</p><h1 id="title">Mein Spiel</h1></div>
    <div class="tools">
      <label class="icon-btn lang" title="Sprache / Ngôn ngữ">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9M12 3c-2.5 2.7-3.8 5.7-3.8 9s1.3 6.3 3.8 9"/></svg>
        <select id="language" aria-label="Sprache / Ngôn ngữ"><option value="de">DE</option><option value="vn">VN</option></select>
      </label>
      <button id="reload" class="icon-btn" type="button" title="Aktualisieren" aria-label="Aktualisieren">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>
      </button>
    </div>
  </div>
</header>
<main>
  <div id="error" class="error" role="alert" hidden></div>
  <section class="panel">
    <label id="player-label" for="player">Person auswählen</label>
    <div class="combobox">
      <input id="player" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="player-options" aria-describedby="search-hint" placeholder="Name eingeben oder auswählen" autocomplete="off">
      <ul id="player-options" class="options" role="listbox" hidden></ul>
    </div>
    <p id="search-hint" class="hint" aria-live="polite">Name eingeben oder eine Person aus der Liste auswählen.</p>
  </section>
  <div id="result" aria-live="polite">
    <p class="empty">Wähle eine Person aus, um ihre Paarungen, Gruppen und Spiele zu sehen.</p>
  </div>
  <aside class="rule-legend">
    <strong id="ranking-rule-title">Wertung der Gruppen</strong>
    <p id="ranking-rule-text">2 Punkte je Sieg, 0 je Niederlage. Bei Gleichstand entscheiden Direktvergleich, Punktedifferenz und anschließend die erzielten Punkte. Ohne manuelle Änderung wird der Rang automatisch so berechnet.</p>
  </aside>
  <noscript><p class="error">Für die Anzeige wird JavaScript benötigt. / Cần bật JavaScript để hiển thị.</p></noscript>
</main>
<footer id="footer" hidden>
  <a id="fb" class="fb" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877f2"/><path fill="#fff" d="M13.4 19.5v-6.1h2.1l.3-2.4h-2.4V9.5c0-.7.2-1.2 1.2-1.2h1.3V6.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3V11H8.7v2.4h2.1v6.1z"/></svg>
    <span><strong id="fb-title">Besuche uns auf Facebook</strong><small id="fb-text"></small></span>
  </a>
</footer>
<script>
  ['data/turnier.js', 'data/spieler.js', 'data/paare.js', 'data/gruppen.js', 'data/spiele.js', 'data/courts.js', 'meinspiel.js']
    .forEach(f => document.write('<script src="' + f + '?v=' + Date.now() + '"><\/script>'));
</script>
</body>
</html>
