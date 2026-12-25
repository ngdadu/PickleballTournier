<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="favicon.ico" type="image/x-icon">
<script src="admin/turnier-configsreader.php"></script>
<script src="turnier-routing.js"></script>
<title>Mein Spiel</title>
<style>
  :root{color-scheme:light;--deep:#1f3d5a;--court:#3d6488;--ink:#16293b;--muted:#5f7689;--rule:#d9e3ea;--paper:#fff;--tint:#e4eef6}
  *{box-sizing:border-box}
  body{margin:0;background:#eef3f7;color:var(--ink);font:16px/1.5 "Segoe UI",Arial,sans-serif}
  header{position:sticky;top:0;z-index:30;background:var(--deep);color:#fff;padding:22px max(16px,calc((100% - 900px)/2));box-shadow:0 2px 10px rgba(12,26,40,.25)}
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
  #help{background:#ffdf72;border-color:#ffe9a3;color:#263b4c}
  #help:hover{background:#ffecaa}
  a.icon-btn{text-decoration:none}
  .icon-btn:focus-visible,.icon-btn:focus-within{outline:3px solid #82b8e4;outline-offset:2px}
  .icon-btn svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  /* Sprachauswahl: das Auswahlfeld liegt unsichtbar über dem ganzen Knopf, damit die Liste so breit ist wie der Knopf */
  .lang-wrap{position:relative}
  .lang{min-width:84px}
  .lang-list{position:absolute;z-index:40;top:calc(100% + 4px);left:0;right:0;margin:0;padding:4px 0;list-style:none;background:#fff;border:1px solid var(--rule);border-radius:6px;box-shadow:0 8px 20px rgba(12,26,40,.25)}
  .lang-list[hidden]{display:none}
  .lang-list li{display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 10px;color:var(--ink);font-size:16px;font-weight:600;cursor:pointer}
  .lang-list li:hover,.lang-list li:focus{background:var(--tint);outline:none}
  .lang-list li[aria-selected=true]{color:var(--court)}
  .lang-list li[aria-selected=true]::before{content:"✓";margin-right:6px}
  #reload.spin svg{animation:spin .6s linear infinite}
  footer{max-width:900px;margin:0 auto;padding:0 16px 32px}
  .fb{display:flex;align-items:center;gap:14px;min-height:64px;padding:14px 16px;border:1px solid var(--rule);border-left:4px solid #1877f2;border-radius:8px;background:var(--paper);color:var(--ink);text-decoration:none;box-shadow:0 3px 12px rgba(12,26,40,.07)}
  /* 3D wie die Karten: helle Oberkante, gestaffelte Schatten, beim Zeigen leicht angehoben */
  .fb{border-color:#d3dee6;border-left-color:#1877f2;
    background-image:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,0) 42%);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 1px 1px rgba(12,26,40,.08),0 3px 5px rgba(12,26,40,.08),0 10px 22px -6px rgba(12,26,40,.22),0 22px 40px -18px rgba(12,26,40,.28);
    transition:transform .18s ease,box-shadow .18s ease}
  .fb:hover{background-color:#f0f5ff}
  @media (hover:hover){
    .fb:hover{transform:translateY(-3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 2px 3px rgba(12,26,40,.08),0 6px 10px rgba(12,26,40,.1),0 18px 32px -8px rgba(12,26,40,.28),0 32px 56px -22px rgba(12,26,40,.32)}
  }
  .fb:active{transform:translateY(0)}
  @media (prefers-reduced-motion:reduce){ .fb{transition:none} .fb:hover{transform:none} }
  .fb:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  .fb svg{width:40px;height:40px;flex:none}
  .fb span{display:flex;flex-direction:column;min-width:0}
  .fb strong{color:#1877f2;font-size:17px}
  .fb small{color:var(--muted);font-size:14px;overflow-wrap:anywhere}
  @keyframes spin{to{transform:rotate(360deg)}}
  .combobox{position:relative}
  #player:focus{border-color:#145da0;background:#fff9db;box-shadow:0 0 0 3px #145da0}
  .options{position:absolute;z-index:10;top:100%;left:0;right:0;max-height:min(280px,45vh);overflow-y:auto;margin:2px 0 0;padding:4px 0;list-style:none;background:#fff;border:1px solid #aebfc9;border-radius:4px;box-shadow:0 6px 16px rgba(12,26,40,.16)}
  .options[hidden]{display:none}
  .options li{padding:10px 12px;min-height:44px;cursor:pointer;overflow-wrap:anywhere}
  .options li[aria-selected=true],.options li:hover{background:var(--tint)}
  .options small{display:block;color:var(--muted)}
  .hint,.empty{color:var(--muted)}
  .hint{font-size:14px;margin:8px 0 0}
  /* Hinweis: Paare, Gruppen und Spiele legt die Turnierleitung fest */
  .admin-note{display:flex;gap:10px;align-items:flex-start;margin-top:12px;padding:12px 14px;border:1px solid #c9d9e8;border-left:4px solid var(--court);border-radius:8px;background:#f3f8fc;color:var(--ink);font-size:14px}
  .admin-note svg{width:20px;height:20px;flex:none;margin-top:1px;fill:none;stroke:var(--court);stroke-width:2;stroke-linecap:round}
  .admin-note p{margin:0}
  .rule-legend{position:relative;margin-top:20px;padding:14px 18px 16px 40px;border:1px solid #d6c9a8;border-radius:4px;background-color:#fffdf1;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 27px,#d8e3e7 28px,#d8e3e7 29px);color:var(--ink);box-shadow:0 3px 8px rgba(58,48,25,.12)}
  .rule-legend::before{position:absolute;top:0;bottom:0;left:25px;width:1px;background:#e6aaaa;content:""}
  .rule-legend strong{display:block;margin-bottom:5px}
  .rule-legend ul{margin:0;padding-left:20px;color:var(--muted);font-size:14px}
  .rule-legend li{margin:2px 0}
  .error{background:#fbe6e8;color:#8b1c28;border-left:4px solid #c22e3c;padding:12px}
  h2{font-size:22px;margin:24px 0 10px}
  .selected{margin:22px 0 0;font-size:24px;overflow-wrap:anywhere}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px}
  .game-day{margin-top:14px}
  .game-date{margin:0 0 8px;padding:7px 10px;border-left:4px solid var(--court);border-radius:4px;background:var(--tint);color:var(--deep);font-size:17px}
  .game-day.flat .card{background-image:none;box-shadow:0 1px 2px rgba(12,26,40,.08)}
  .game-day.flat .card:hover{transform:none;box-shadow:0 1px 2px rgba(12,26,40,.08)}
  .card{padding:14px;min-width:0;overflow-wrap:anywhere}
  /* Karten 3D-mäßig hervorheben: helle Oberkante, gestaffelte Schatten, beim Zeigen leicht angehoben */
  .card{position:relative;border-color:#d3dee6;
    background-image:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,0) 42%);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 1px 1px rgba(12,26,40,.08),0 3px 5px rgba(12,26,40,.08),0 10px 22px -6px rgba(12,26,40,.22),0 22px 40px -18px rgba(12,26,40,.28);
    transition:transform .18s ease,box-shadow .18s ease}
  @media (hover:hover){
    .card:hover{transform:translateY(-3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 2px 3px rgba(12,26,40,.08),0 6px 10px rgba(12,26,40,.1),0 18px 32px -8px rgba(12,26,40,.28),0 32px 56px -22px rgba(12,26,40,.32)}
  }
  @media (prefers-reduced-motion:reduce){ .card{transition:none} .card:hover{transform:none} }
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
  /* Tabellenplatz in der Gruppe vor dem Namen (beendete Gruppenspiele) */
  .teams .rank{display:inline-grid;place-items:center;min-width:22px;height:22px;margin-right:6px;padding:0 4px;border:2px solid #b8c8cf;border-radius:5px;color:#4d6575;font-size:13px;font-weight:800;line-height:1;vertical-align:2px}
  /* Meine Gruppen: Name links, Platz groß rechts */
  .group-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
  .group-head h3{flex:1;min-width:0}
  .rank.big{flex:none;display:grid;place-items:center;width:52px;height:52px;border:3px solid #b8c8cf;border-radius:8px;color:#4d6575;font-size:30px;font-weight:800;line-height:1}
  /* Platz 1 gold, Platz 2 silber (Farben der Präsentation) */
  .rank.r1{background:#d9a35a;border-color:#f2d18e;color:#fff;box-shadow:inset 0 0 0 2px rgb(255 255 255 / .28),0 4px 10px rgb(217 163 90 / .28)}
  .rank.r2{background:#aebbc5;border-color:#e2e8ed;color:#fff;box-shadow:inset 0 0 0 2px rgb(255 255 255 / .3),0 4px 10px rgb(126 145 158 / .22)}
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
  /* Name mit Stift zum Ändern und Bearbeiten-Fenster */
  .who{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:22px 0 0}
  .who .selected{margin:0}
  .edit-btn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border:1px solid var(--rule);border-radius:50%;background:#fff;color:var(--court);cursor:pointer}
  .edit-btn:hover{background:var(--tint)}
  .edit-btn:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  .edit-btn svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .desc{margin:6px 0 0;color:var(--muted)}
  .draft-note{display:inline-block;margin-top:8px;padding:4px 10px;border-radius:4px;background:#fff6cc;color:#6b5600;font-size:14px}
  dialog.edit{width:min(520px,calc(100% - 24px));max-height:calc(100% - 24px);padding:0;border:0;border-radius:10px;box-shadow:0 20px 60px rgba(12,26,40,.35)}
  dialog.edit::backdrop{background:rgba(12,26,40,.45)}
  dialog.edit form{display:flex;flex-direction:column;gap:14px;padding:20px}
  dialog.edit h2{margin:0;font-size:20px}
  dialog.edit .row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  dialog.edit input[readonly]{background:#f1f4f6;color:var(--muted)}
  dialog.edit .gender{margin:0;padding:0;border:0}
  dialog.edit .gender legend{font-weight:600;margin-bottom:5px;padding:0}
  dialog.edit .gender label{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-right:20px;font-weight:400;cursor:pointer}
  dialog.edit .gender input{width:22px;height:22px;min-height:0;margin:0}
  .new-link{display:inline;margin:0;padding:0;border:0;background:none;color:var(--court);font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}
  .new-link:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  dialog.edit .count{display:block;text-align:right;font-size:13px;color:var(--muted)}
  dialog.edit .note{margin:0;font-size:14px;color:var(--muted)}
  dialog.edit .msg{margin:0;padding:8px 10px;border-radius:4px;font-size:14px}
  dialog.edit .msg.err{background:#fbe6e8;color:#8b1c28}
  dialog.edit .msg.ok{background:#e6f4ea;color:#1d5e33}
  dialog.edit .actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}
  dialog.edit .actions button{min-height:44px;padding:0 16px;border-radius:6px;font:inherit;font-weight:600;cursor:pointer}
  dialog.edit .welcome-help{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border:1px solid #aebfc9;border-radius:6px;color:var(--ink);font-weight:600;text-decoration:none}
  dialog.edit .welcome-help svg,dialog.edit #welcome-text svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  dialog.edit #welcome-text svg{vertical-align:-4px}
  dialog.edit .welcome-help:focus-visible,dialog.edit .actions button:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  dialog.edit .cancel{border:1px solid #aebfc9;background:#fff;color:var(--ink)}
  dialog.edit .delete{margin-right:auto;border:1px solid #e3a3aa;background:#fff;color:#a3202f}
  dialog.edit .save{border:0;background:var(--court);color:#fff}
  dialog.edit .save:hover{background:var(--deep)}
  dialog.edit button:disabled{opacity:.5;cursor:default}
  /* Punkte eintragen: Knopf auf der Spielkarte und Fenster mit Gruppe, Zählweise, Court und zwei Zeilen */
  .score-foot{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:10px}
  .score-foot .draft-note{margin:0 auto 0 0}
  .score-btn{min-height:40px;padding:0 14px;border:1px solid var(--court);border-radius:6px;background:#fff;color:var(--court);font:inherit;font-weight:600;cursor:pointer}
  .score-btn:hover{background:var(--tint)}
  .score-btn:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  dialog.edit .score-info{margin:0;padding:8px 10px;border-radius:4px;background:var(--tint);color:var(--deep);font-weight:600;font-size:15px}
  dialog.edit .score-row{display:grid;grid-template-columns:minmax(0,1fr) 44px 64px 44px;align-items:center;gap:6px}
  dialog.edit .score-row .step{width:44px;height:44px;padding:0;border:1px solid #aebfc9;border-radius:6px;background:#fff;color:var(--court);font-family:inherit;font-size:24px;font-weight:700;line-height:1;cursor:pointer}
  dialog.edit .score-row .step:hover{background:var(--tint)}
  dialog.edit .score-row .step:focus-visible{outline:3px solid #82b8e4;outline-offset:2px}
  dialog.edit .score-row input{-moz-appearance:textfield;appearance:textfield}
  dialog.edit .score-row input::-webkit-inner-spin-button,dialog.edit .score-row input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
  .score-foot .later{margin-right:auto;font-size:13px;color:var(--muted)}
  dialog.edit .score-row label{margin:0;font-weight:700;overflow-wrap:anywhere}
  dialog.edit .score-row input{text-align:center;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}
  dialog.edit .score-row input.bad{border-color:#c22e3c;background:#f7c9cd;color:#a3101e}
  @media(max-width:600px){
    header{padding:18px 16px}
    main{margin:14px auto;padding:0 10px 30px}
    .panel{padding:14px}
    .cards{grid-template-columns:1fr}
    .teams{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
    .teams .versus{display:none}
    .teams span:last-child{text-align:right}
    dialog.edit .row2{grid-template-columns:1fr}
    dialog.edit .actions button{flex:1 1 auto}
    dialog.edit .delete{margin-right:0}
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
      <!-- Sprachauswahl: eigene Liste statt Browser-Auswahl, damit die Einträge so breit wie der Knopf
           und hoch genug zum Antippen sind. Das versteckte select hält den Wert. -->
      <div class="lang-wrap">
        <button id="lang-btn" class="icon-btn lang" type="button" title="Sprache / Ngôn ngữ" aria-label="Sprache / Ngôn ngữ" aria-haspopup="listbox" aria-expanded="false" aria-controls="lang-list">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9M12 3c-2.5 2.7-3.8 5.7-3.8 9s1.3 6.3 3.8 9"/></svg>
          <span id="language-text">VN</span>
        </button>
        <ul id="lang-list" class="lang-list" role="listbox" aria-label="Sprache / Ngôn ngữ" hidden>
          <li role="option" data-value="de" tabindex="-1">DE</li>
          <li role="option" data-value="vn" tabindex="-1">VN</li>
        </ul>
        <select id="language" hidden><option value="de">DE</option><option value="vn">VN</option></select>
      </div>
      <a id="help" class="icon-btn" href="docs/meinspiel.html" title="Anleitung" aria-label="Anleitung">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6"/><path d="M12 16.8v.4"/></svg>
      </a>
      <button id="reload" class="icon-btn" type="button" title="Aktualisieren" aria-label="Aktualisieren">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>
      </button>
    </div>
  </div>
</header>
<main>
  <div id="error" class="error" role="alert" hidden></div>
  <section class="panel">
    <label id="player-label" for="player">Bitte Deinen Namen eingeben</label>
    <div class="combobox">
      <input id="player" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="player-options" aria-describedby="search-hint" placeholder="Name eingeben oder auswählen" autocomplete="off">
      <ul id="player-options" class="options" role="listbox" hidden></ul>
    </div>
    <p id="search-hint" class="hint" aria-live="polite">Name eingeben oder eine Person aus der Liste auswählen.</p>
  </section>
  <aside class="admin-note" role="note">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>
    <p id="admin-note">Paare, Gruppen und Spiele werden von der Turnierleitung festgelegt und können hier nicht selbst geändert werden.</p>
  </aside>
  <div id="result" aria-live="polite">
    <p class="empty">Wähle eine Person aus, um ihre Paarungen, Gruppen und Spiele zu sehen.</p>
  </div>
  <aside class="rule-legend">
    <strong id="ranking-rule-title">Spielregeln</strong>
    <ul id="ranking-rule-list">
      <li>Gespielt wird mit Side-Out-Zählweise bis 11 Punkte.</li>
      <li>Sieg: 2 Punkte, Niederlage: 0 Punkte.</li>
      <li>Bei Gleichstand entscheiden nacheinander: mehr Siege, bessere Punktedifferenz (alle Spiele), mehr erzielte Punkte und der direkte Vergleich.</li>
      <li>Bleibt es danach gleich, entscheidet das Los.</li>
      <li>Bei Wettbewerben ohne K.-o.-Runde entscheidet die Abschlusstabelle über die Platzierung.</li>
    </ul>
  </aside>
  <noscript><p class="error">Für die Anzeige wird JavaScript benötigt. / Cần bật JavaScript để hiển thị.</p></noscript>
</main>
<dialog id="welcome" class="edit" aria-labelledby="welcome-title" aria-describedby="welcome-text">
  <form method="dialog">
    <h2 id="welcome-title">Zum ersten Mal hier?</h2>
    <p id="welcome-text">Gib Deinen Namen ein und wähle ihn aus der Liste. Brauchst Du Hilfe? Öffne die Anleitung.</p>
    <div class="actions">
      <a id="welcome-help" class="welcome-help" href="docs/meinspiel.html">Hilfe</a>
      <button id="welcome-start" class="save" type="submit">Namen eingeben</button>
    </div>
  </form>
</dialog>
<dialog id="edit" class="edit" aria-labelledby="edit-title">
  <form method="dialog" id="edit-form" novalidate>
    <h2 id="edit-title">Meine Angaben ändern</h2>
    <p class="note" id="edit-note"></p>
    <div><label for="edit-name" id="edit-name-label">Name</label><input id="edit-name" type="text" maxlength="40" autocomplete="name" required></div>
    <div><label for="edit-desc" id="edit-desc-label">Selbstbeschreibung</label><input id="edit-desc" type="text" maxlength="60"><span class="count" id="edit-count"></span></div>
    <fieldset class="gender" id="edit-g-row" hidden>
      <legend id="edit-g-label">Geschlecht</legend>
      <label><input type="radio" name="edit-g" value="w"> <span id="edit-g-w">Frau</span></label>
      <label><input type="radio" name="edit-g" value="m"> <span id="edit-g-m">Mann</span></label>
    </fieldset>
    <div class="row2">
      <div><label for="edit-ak" id="edit-ak-label">Altersklasse (Selbsteinschätzung)</label><select id="edit-ak"></select></div>
      <div><label for="edit-sk" id="edit-sk-label">Skill (Selbsteinschätzung)</label><select id="edit-sk"></select></div>
    </div>
    <p class="msg" id="edit-msg" role="status" hidden></p>
    <div class="actions">
      <button type="button" class="delete" id="edit-delete">Entwurf löschen</button>
      <button type="button" class="cancel" id="edit-cancel">Abbrechen</button>
      <button type="submit" class="save" id="edit-save">Speichern</button>
    </div>
  </form>
</dialog>
<dialog id="score" class="edit" aria-labelledby="score-title">
  <form method="dialog" id="score-form" novalidate>
    <h2 id="score-title">Punkte eintragen</h2>
    <p class="score-info" id="score-info"></p>
    <div class="score-row"><label for="score-a" id="score-name-a"></label><button type="button" class="step" data-for="score-a" data-d="-1" aria-label="−1">−</button><input id="score-a" type="number" min="0" max="99" step="1" inputmode="numeric" autocomplete="off"><button type="button" class="step" data-for="score-a" data-d="1" aria-label="+1">+</button></div>
    <div class="score-row"><label for="score-b" id="score-name-b"></label><button type="button" class="step" data-for="score-b" data-d="-1" aria-label="−1">−</button><input id="score-b" type="number" min="0" max="99" step="1" inputmode="numeric" autocomplete="off"><button type="button" class="step" data-for="score-b" data-d="1" aria-label="+1">+</button></div>
    <p class="note" id="score-note"></p>
    <p class="msg" id="score-msg" role="status" hidden></p>
    <div class="actions">
      <button type="button" class="delete" id="score-delete">Entwurf löschen</button>
      <button type="button" class="cancel" id="score-cancel">Abbrechen</button>
      <button type="submit" class="save" id="score-save">Speichern</button>
    </div>
  </form>
</dialog>
<footer id="footer" hidden>
  <a id="fb" class="fb" target="_blank" rel="noopener">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877f2"/><path fill="#fff" d="M13.4 19.5v-6.1h2.1l.3-2.4h-2.4V9.5c0-.7.2-1.2 1.2-1.2h1.3V6.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3V11H8.7v2.4h2.1v6.1z"/></svg>
    <span><strong id="fb-title">Besuche uns auf Facebook</strong><small id="fb-text"></small></span>
  </a>
</footer>
<script>
  ['turnier.js', 'spieler.js', 'paare.js', 'gruppen.js', 'spiele.js', 'courts.js']
    .map(f => turnierDataUrl(f))
    .forEach(f => document.write('<script src="' + f + '?v=' + Date.now() + '"><\/script>'));
</script>
<script>
  turnierPrepareData();
  document.write('<script src="meinspiel.js?v=' + Date.now() + '"><\/script>');
</script>
</body>
</html>
