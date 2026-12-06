/* AURA PETALS, the flower shop mini game: made by Sweetie. This is her own file, wrapped so that it runs inside Fractured Light (see tools/petals.py). */
window.AuraPetals = { css: "\n    :host {\n      --bg-deep: #24192c;\n      --bg-panel: #352440;\n      --bg-card: #473154;\n      --border-gold: #f2c45a;\n      --border-rose: #ff8db8;\n      --text-cream: #fff7ef;\n      --text-muted: #d9c2d4;\n      --accent-pink: #ff6fa5;\n      --accent-mint: #63d488;\n      --accent-gold: #ffd859;\n    }\n\n    * {\n      box-sizing: border-box;\n      user-select: none;\n      -webkit-user-select: none;\n      -webkit-tap-highlight-color: transparent;\n    }\n\n    .pt-body {\n      margin: 0;\n      padding: 0;\n      width: 100%;\n      height: 100%;\n      background: radial-gradient(circle at top, #3b2748 0%, #1d1324 100%);\n      color: var(--text-cream);\n      font-family: \"Courier New\", Courier, monospace;\n      overflow-x: hidden;\n    }\n\n    .app-shell {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: flex-start;\n      min-height: 100vh;\n      max-width: 980px;\n      margin: 0 auto;\n      padding: 8px 10px 14px;\n      gap: 8px;\n    }\n\n    /* Top Pixel HUD Bar */\n    .hud-bar {\n      width: 100%;\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      justify-content: space-between;\n      gap: 6px;\n      background: var(--bg-panel);\n      border: 3px solid var(--border-gold);\n      box-shadow: 0 4px 0 #160d1c, inset 0 2px 0 rgba(255, 255, 255, 0.12);\n      border-radius: 10px;\n      padding: 6px 10px;\n    }\n\n    .hud-brand {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      font-weight: 900;\n      font-size: 15px;\n      letter-spacing: 0.5px;\n      color: var(--accent-gold);\n      text-shadow: 2px 2px 0 #1a0f22;\n    }\n\n    .hud-stats {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 6px;\n    }\n\n    .stat-pill {\n      background: #23162b;\n      border: 2px solid #6e4e80;\n      border-radius: 6px;\n      padding: 3px 8px;\n      font-size: 13px;\n      font-weight: 700;\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n      white-space: nowrap;\n    }\n\n    .stat-pill.gold { border-color: var(--border-gold); color: var(--accent-gold); }\n    .stat-pill.pink { border-color: var(--border-rose); color: #ffb5d2; }\n    .stat-pill.mint { border-color: var(--accent-mint); color: #9df0b6; }\n\n    .hud-actions {\n      display: flex;\n      align-items: center;\n      gap: 5px;\n    }\n\n    .px-btn {\n      font-family: inherit;\n      font-weight: 800;\n      font-size: 12px;\n      color: var(--text-cream);\n      background: var(--bg-card);\n      border: 2px solid var(--border-rose);\n      box-shadow: 0 3px 0 #190f21;\n      border-radius: 6px;\n      padding: 5px 9px;\n      cursor: pointer;\n      transition: transform 0.06s ease, background 0.12s ease;\n    }\n\n    .px-btn:hover { background: #5b3e6b; }\n    .px-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #190f21; }\n    .px-btn.primary {\n      background: #d94882;\n      border-color: #ffc2da;\n      color: #fff;\n    }\n    .px-btn.primary:hover { background: #eb5893; }\n    .px-btn.gold {\n      background: #9c6a1c;\n      border-color: var(--accent-gold);\n      color: #fff9e6;\n    }\n    .px-btn.active-mode {\n      background: #2d7a53;\n      border-color: #9df0b6;\n    }\n\n    /* Canvas Stage Container */\n    .stage-wrap {\n      position: relative;\n      width: 100%;\n      aspect-ratio: 3 / 2;\n      max-height: 66vh;\n      background: #1b1121;\n      border: 4px solid var(--border-gold);\n      border-radius: 12px;\n      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55), 0 4px 0 #130b18;\n      overflow: hidden;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      touch-action: none;\n    }\n\n    canvas#gameCanvas {\n      display: block;\n      width: 100%;\n      height: 100%;\n      image-rendering: pixelated;\n      image-rendering: crisp-edges;\n      cursor: pointer;\n    }\n\n    /* Bottom Tray & Touch Controls */\n    .bottom-bar {\n      width: 100%;\n      display: flex;\n      flex-wrap: wrap;\n      align-items: stretch;\n      justify-content: space-between;\n      gap: 8px;\n    }\n\n    .tray-panel {\n      flex: 1 1 320px;\n      background: var(--bg-panel);\n      border: 3px solid #7a568f;\n      border-radius: 10px;\n      padding: 7px 10px;\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      box-shadow: 0 4px 0 #160d1c;\n    }\n\n    .hand-readout {\n      display: flex;\n      align-items: center;\n      gap: 7px;\n      flex-wrap: wrap;\n    }\n\n    .hand-label {\n      font-size: 12px;\n      font-weight: 800;\n      color: var(--text-muted);\n      text-transform: uppercase;\n    }\n\n    .stem-slots {\n      display: flex;\n      align-items: center;\n      gap: 5px;\n    }\n\n    .stem-chip {\n      min-width: 28px;\n      height: 28px;\n      border-radius: 6px;\n      background: #22152a;\n      border: 2px solid #5d4070;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      font-size: 12px;\n      font-weight: 800;\n      padding: 0 6px;\n      color: #fff;\n    }\n\n    .ribbon-selector {\n      display: flex;\n      align-items: center;\n      gap: 4px;\n    }\n\n    .rib-swatch {\n      width: 26px;\n      height: 26px;\n      border-radius: 6px;\n      border: 2px solid rgba(255, 255, 255, 0.35);\n      cursor: pointer;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      font-size: 11px;\n      font-weight: 900;\n      color: #201126;\n      box-shadow: 0 2px 0 #140b19;\n    }\n\n    .rib-swatch.selected {\n      border: 3px solid #ffffff;\n      transform: scale(1.08);\n    }\n\n    /* Touch / Quick Action Pad */\n    .touch-controls {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      background: var(--bg-panel);\n      border: 3px solid #7a568f;\n      border-radius: 10px;\n      padding: 6px 10px;\n      box-shadow: 0 4px 0 #160d1c;\n    }\n\n    .dpad {\n      display: grid;\n      grid-template-columns: repeat(3, 30px);\n      grid-template-rows: repeat(2, 28px);\n      gap: 3px;\n    }\n\n    .dpad-btn {\n      font-family: inherit;\n      font-size: 13px;\n      font-weight: 900;\n      background: #25172e;\n      color: var(--text-cream);\n      border: 2px solid #6f4d82;\n      border-radius: 5px;\n      cursor: pointer;\n      padding: 0;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n    }\n\n    .dpad-btn:active, .dpad-btn.pressed {\n      background: var(--accent-pink);\n      border-color: #fff;\n    }\n\n    .action-cluster {\n      display: flex;\n      gap: 5px;\n      flex-wrap: wrap;\n    }\n\n    /* In-Canvas Pixel Modals (Zero browser alert/confirm!) */\n    .overlay-modal {\n      position: absolute;\n      inset: 0;\n      background: rgba(20, 11, 28, 0.84);\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 14px;\n      z-index: 20;\n    }\n\n    .overlay-modal.hidden {\n      display: none;\n    }\n\n    .modal-card {\n      width: 100%;\n      max-width: 490px;\n      max-height: 94%;\n      overflow-y: auto;\n      background: #33213e;\n      border: 4px solid var(--border-gold);\n      border-radius: 12px;\n      padding: 16px 18px;\n      box-shadow: 0 10px 0 #140b1a;\n      text-align: center;\n    }\n\n    .modal-title {\n      margin: 0 0 6px;\n      font-size: 21px;\n      color: var(--accent-gold);\n      text-shadow: 2px 2px 0 #160c1d;\n    }\n\n    .modal-sub {\n      margin: 0 0 12px;\n      font-size: 13px;\n      line-height: 1.45;\n      color: var(--text-muted);\n    }\n\n    .howto-grid {\n      display: grid;\n      grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));\n      gap: 8px;\n      margin-bottom: 14px;\n      text-align: left;\n    }\n\n    .howto-step {\n      background: #23152c;\n      border: 2px solid #66467a;\n      border-radius: 8px;\n      padding: 8px;\n      font-size: 12px;\n      line-height: 1.35;\n    }\n\n    .howto-step strong {\n      display: block;\n      color: #ff9ec4;\n      margin-bottom: 3px;\n    }\n\n    .upgrade-list {\n      display: flex;\n      flex-direction: column;\n      gap: 7px;\n      margin: 10px 0 14px;\n      text-align: left;\n    }\n\n    .upgrade-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      background: #24162d;\n      border: 2px solid #6c4b80;\n      border-radius: 8px;\n      padding: 7px 10px;\n      font-size: 12px;\n    }\n\n    .upgrade-info strong {\n      color: var(--accent-gold);\n      display: block;\n      font-size: 13px;\n    }\n\n    .modal-btn-row {\n      display: flex;\n      flex-wrap: wrap;\n      justify-content: center;\n      gap: 8px;\n    }\n\n    .hint-strip {\n      font-size: 11px;\n      color: var(--text-muted);\n      text-align: center;\n    }\n\n    @media (max-width: 640px) {\n      .hud-brand span.sub-tag { display: none; }\n      .stage-wrap { aspect-ratio: 4 / 3; }\n    }\n  ",
  html: "\n  <div class=\"app-shell\">\n    <!-- Top HUD -->\n    <header class=\"hud-bar\">\n      <div class=\"hud-brand\">\n        <span>\u273f AURA PETALS</span>\n        <span class=\"sub-tag\" style=\"font-size:11px;color:#ffb5d2;\">Flower Packer</span>\n      </div>\n\n      <div class=\"hud-stats\">\n        <div class=\"stat-pill pink\">Day <span id=\"hudDay\">1</span></div>\n        <div class=\"stat-pill gold\">Coins: <span id=\"hudCoins\">0</span></div>\n        <div class=\"stat-pill mint\">Combo: <span id=\"hudCombo\">x1</span></div>\n        <div class=\"stat-pill\">Time: <span id=\"hudTimer\">01:30</span></div>\n        <div class=\"stat-pill\" title=\"Best coins saved\">Best: <span id=\"hudBest\">0</span></div>\n      </div>\n\n      <div class=\"hud-actions\">\n        <button type=\"button\" id=\"btnModeToggle\" class=\"px-btn\" title=\"Switch Timed Shift or Cozy Endless\">Cozy Endless: OFF</button>\n        <button type=\"button\" id=\"btnSoundToggle\" class=\"px-btn\" title=\"Toggle Web Audio SFX and Music\">SFX: ON</button>\n        <button type=\"button\" id=\"btnPause\" class=\"px-btn\">Pause</button>\n        <button type=\"button\" id=\"btnHelp\" class=\"px-btn\">?</button>\n      </div>\n    </header>\n\n    <!-- Pixel Canvas Stage -->\n    <div class=\"stage-wrap\" id=\"stageWrap\">\n      <canvas id=\"gameCanvas\" width=\"420\" height=\"280\"></canvas>\n\n      <!-- Start / How-To-Play Modal -->\n      <div class=\"overlay-modal\" id=\"startModal\">\n        <div class=\"modal-card\">\n          <h1 class=\"modal-title\">\u273f Aura Village Flower Shop \u273f</h1>\n          <p class=\"modal-sub\">\n            Help Kitty pluck fresh blossoms, wrap ribbon bouquets, and serve Lilac, Luke, Peregrine, Mary &amp; Father Grace!\n          </p>\n          <div class=\"howto-grid\">\n            <div class=\"howto-step\">\n              <strong>1. Grab Flowers</strong>\n              Walk to or click/tap any flower bucket on the left shelves to pluck stems!\n            </div>\n            <div class=\"howto-step\">\n              <strong>2. Pack Bouquet</strong>\n              Pick a ribbon colour and tap the Packing Table to tie a crisp bouquet!\n            </div>\n            <div class=\"howto-step\">\n              <strong>3. Serve &amp; Water</strong>\n              Tap the matching customer at the front counter! Refill buckets with the Pink Watering Can.\n            </div>\n          </div>\n          <div class=\"modal-btn-row\">\n            <button type=\"button\" id=\"btnStartShift\" class=\"px-btn primary\" style=\"font-size:14px;padding:8px 16px;\">Start Shift!</button>\n            <button type=\"button\" id=\"btnStartCozy\" class=\"px-btn gold\" style=\"font-size:14px;padding:8px 14px;\">Play Cozy Endless</button>\n            <button type=\"button\" id=\"btnCloseHelp\" class=\"px-btn hidden\" style=\"font-size:14px;padding:8px 14px;display:none;\">Back to Shop</button>\n          </div>\n        </div>\n      </div>\n\n      <!-- Between-Day / Shop Upgrade Modal -->\n      <div class=\"overlay-modal hidden\" id=\"dayModal\">\n        <div class=\"modal-card\">\n          <h2 class=\"modal-title\" id=\"dayModalTitle\">Day 1 Complete!</h2>\n          <p class=\"modal-sub\" id=\"dayModalSummary\">You served 0 villagers and earned 0 coins!</p>\n          <div class=\"upgrade-list\" id=\"upgradeList\">\n            <div class=\"upgrade-row\">\n              <div class=\"upgrade-info\">\n                <strong>Platform Boots (+28% Walk Speed)</strong>\n                <span>Zip between flower buckets and the counter faster!</span>\n              </div>\n              <button type=\"button\" id=\"btnBuyBoots\" class=\"px-btn gold\">45c</button>\n            </div>\n            <div class=\"upgrade-row\">\n              <div class=\"upgrade-info\">\n                <strong>4-Stem Harvest Basket</strong>\n                <span>Carry &amp; wrap up to 4 flower stems per bouquet!</span>\n              </div>\n              <button type=\"button\" id=\"btnBuyBasket\" class=\"px-btn gold\">60c</button>\n            </div>\n            <div class=\"upgrade-row\">\n              <div class=\"upgrade-info\">\n                <strong>Aphrodite's Gold Ribbon (+40% Tips)</strong>\n                <span>Extra sparkle and generous tips on every wrapped order!</span>\n              </div>\n              <button type=\"button\" id=\"btnBuyRibbon\" class=\"px-btn gold\">75c</button>\n            </div>\n            <div class=\"upgrade-row\">\n              <div class=\"upgrade-info\">\n                <strong>Auto-Dew Mister (Self-Refilling Buckets)</strong>\n                <span>Flower buckets gently replenish themselves over time!</span>\n              </div>\n              <button type=\"button\" id=\"btnBuyMister\" class=\"px-btn gold\">80c</button>\n            </div>\n          </div>\n          <div class=\"modal-btn-row\">\n            <button type=\"button\" id=\"btnNextDay\" class=\"px-btn primary\" style=\"font-size:14px;padding:8px 18px;\">Open Shop \u2014 Next Day!</button>\n            <button type=\"button\" id=\"btnRestartRun\" class=\"px-btn\">New Run</button>\n          </div>\n        </div>\n      </div>\n\n      <!-- Pause Modal -->\n      <div class=\"overlay-modal hidden\" id=\"pauseModal\">\n        <div class=\"modal-card\" style=\"max-width:340px;\">\n          <h2 class=\"modal-title\">Shop Paused</h2>\n          <p class=\"modal-sub\">Take a breather! Tip: Clicking directly on any flower bucket, table, or customer walks Kitty right there.</p>\n          <div class=\"modal-btn-row\">\n            <button type=\"button\" id=\"btnResume\" class=\"px-btn primary\">Resume</button>\n            <button type=\"button\" id=\"btnResetFromPause\" class=\"px-btn\">Restart Shift</button>\n          </div>\n        </div>\n      </div>\n    </div>\n\n    <!-- Bottom Tray & On-Screen Controls -->\n    <div class=\"bottom-bar\">\n      <div class=\"tray-panel\">\n        <div class=\"hand-readout\">\n          <span class=\"hand-label\" id=\"carryLabel\">Carrying:</span>\n          <div class=\"stem-slots\" id=\"stemSlots\"></div>\n        </div>\n\n        <div class=\"ribbon-selector\" title=\"Choose wrapping ribbon colour (Keys 1, 2, 3)\">\n          <span class=\"hand-label\">Ribbon:</span>\n          <button type=\"button\" id=\"ribPink\" class=\"rib-swatch selected\" style=\"background:#ff7eb3;\" title=\"Pink Satin (Key 1)\">1</button>\n          <button type=\"button\" id=\"ribCream\" class=\"rib-swatch\" style=\"background:#fff3d6;\" title=\"Cream Lace (Key 2)\">2</button>\n          <button type=\"button\" id=\"ribGold\" class=\"rib-swatch\" style=\"background:#ffd24c;\" title=\"Star Gold (Key 3)\">3</button>\n        </div>\n      </div>\n\n      <div class=\"touch-controls\">\n        <div class=\"dpad\" aria-label=\"Movement D-Pad\">\n          <span></span>\n          <button type=\"button\" id=\"dpadUp\" class=\"dpad-btn\" aria-label=\"Walk Up\">\u25b2</button>\n          <span></span>\n          <button type=\"button\" id=\"dpadLeft\" class=\"dpad-btn\" aria-label=\"Walk Left\">\u25c0</button>\n          <button type=\"button\" id=\"dpadDown\" class=\"dpad-btn\" aria-label=\"Walk Down\">\u25bc</button>\n          <button type=\"button\" id=\"dpadRight\" class=\"dpad-btn\" aria-label=\"Walk Right\">\u25b6</button>\n        </div>\n        <div class=\"action-cluster\">\n          <button type=\"button\" id=\"btnAct\" class=\"px-btn primary\" style=\"padding:8px 12px;font-size:13px;\">Grab / Pack / Serve</button>\n          <button type=\"button\" id=\"btnWaterQuick\" class=\"px-btn gold\" style=\"padding:8px 9px;\">Water All</button>\n          <button type=\"button\" id=\"btnClearHand\" class=\"px-btn\" style=\"padding:8px 9px;\">Compost</button>\n        </div>\n      </div>\n    </div>\n\n    <div class=\"hint-strip\">\n      Click/tap any station or customer to auto-walk &amp; interact! Or use WASD / Arrows + Space (Act), 1-3 (Ribbon), Q (Compost).\n    </div>\n  </div>\n\n  ",
  run: function (window, document, localStorage, requestAnimationFrame, cancelAnimationFrame) {

    (function () {
      "use strict";

      // =========================================================================
      // 1.VIRTUAL PIXEL CANVAS & FLOWER / CHARACTER DEFINITIONS
      // =========================================================================
      var VW = 420;
      var VH = 280;
      var canvas = document.getElementById("gameCanvas");
      var ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;

      var FLOWERS = [
        { id: "rose",      name: "Rose",      short: "R", petal: "#f2385a", shade: "#b81d3a", center: "#ffd84d", unlockDay: 1 },
        { id: "sunflower", name: "Sunflower", short: "S", petal: "#ffd23f", shade: "#d99b1e", center: "#5c341d", unlockDay: 1 },
        { id: "lavender",  name: "Lavender",  short: "L", petal: "#bd8aff", shade: "#8952d9", center: "#e8d4ff", unlockDay: 1 },
        { id: "tulip",     name: "Tulip",     short: "T", petal: "#ff7eb3", shade: "#d64d86", center: "#fff3b0", unlockDay: 1 },
        { id: "lily",      name: "Moon Lily", short: "M", petal: "#f5f8ff", shade: "#bfd0eb", center: "#ffd24c", unlockDay: 1 },
        { id: "bluebell",  name: "Bluebell",  short: "B", petal: "#63c5ff", shade: "#328cc9", center: "#fff9d6", unlockDay: 2 }
      ];

      var RIBBONS = [
        { id: "pink",  name: "Pink Satin", hex: "#ff7eb3", dark: "#cf4880", paper: "#ffe6f0", paperShade: "#f2bfd4" },
        { id: "cream", name: "Cream Lace", hex: "#fff3d6", dark: "#d4be8c", paper: "#fffaf0", paperShade: "#e3d6be" },
        { id: "gold",  name: "Star Gold",  hex: "#ffd24c", dark: "#cc961b", paper: "#3c2b4d", paperShade: "#261a33" }
      ];

      var CAST = [
        { name: "Lilac",     hair: "#7a5038", outfit: "#d7a8ff", skin: "#ffe2d1", horn: false, fav: "lavender" },
        { name: "Luke",      hair: "#4d3423", outfit: "#f2f4f8", skin: "#f7d4be", horn: false, fav: "sunflower" },
        { name: "Peregrine", hair: "#2b2433", outfit: "#543866", skin: "#fce4d6", horn: false, fav: "rose" },
        { name: "Penelope",  hair: "#2b2433", outfit: "#3a5a78", skin: "#fce4d6", horn: false, fav: "tulip" },
        { name: "Mary",      hair: "#b86f39", outfit: "#ff94b8", skin: "#ffe4d4", horn: false, fav: "tulip" },
        { name: "John",      hair: "#7a4a2b", outfit: "#f4f4f6", skin: "#f7d9c4", horn: false, fav: "sunflower" },
        { name: "Fr. Grace", hair: "#1a1621", outfit: "#231f2e", skin: "#f5dfd3", horn: false, fav: "lily" }
      ];

      // =========================================================================
      // 2. SYNTHESIZED WEB AUDIO CHIPTUNE & TOY-BOX SFX (ZERO EXTERNAL FILES!)
      // =========================================================================
      var audioCtx = null;
      var soundEnabled = true;
      var bgmStep = 0;
      var bgmTimer = 0;
      // Gentle 96-BPM cozy music-box notes (Hz)
      var BGM_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46, 493.88, 587.33, 783.99, 587.33, 523.25, 659.25, 783.99, 1046.5];

      function ensureAudio() {
        if (!soundEnabled) return;
        try {
          if (!audioCtx) {
            var AC = window.AudioContext || window.webkitAudioContext;
            if (AC) audioCtx = new AC();
          }
          if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume();
          }
        } catch (e) {
          audioCtx = null;
        }
      }

      function playTone(freq, dur, type, vol, slideTo) {
        if (!soundEnabled || !audioCtx) return;
        try {
          var now = audioCtx.currentTime;
          var osc = audioCtx.createOscillator();
          var gain = audioCtx.createGain();
          osc.type = type || "triangle";
          osc.frequency.setValueAtTime(freq, now);
          if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
          }
          gain.gain.setValueAtTime(vol || 0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.01);
        } catch (e) {}
      }

      function sfxPluck(idx) {
        var base = 440 + (idx % 6) * 65;
        playTone(base, 0.09, "triangle", 0.11, base * 1.35);
      }

      function sfxWrap() {
        playTone(392, 0.08, "square", 0.06, 523.25);
        setTimeout(function () { playTone(659.25, 0.12, "triangle", 0.10, 783.99); }, 65);
      }

      function sfxServe(goodRibbon) {
        var notes = goodRibbon ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
        notes.forEach(function (n, i) {
          setTimeout(function () { playTone(n, 0.13, "triangle", 0.11); }, i * 55);
        });
      }

      function sfxWater() {
        playTone(320, 0.14, "sine", 0.09, 620);
        setTimeout(function () { playTone(480, 0.14, "sine", 0.08, 760); }, 80);
      }

      function sfxError() {
        playTone(210, 0.14, "sawtooth", 0.07, 150);
      }

      // =========================================================================
      // 3. SAFE PERSISTENCE & GAME STATE
      // =========================================================================
      function loadBestScore() {
        try {
          var v = parseInt(localStorage.getItem("aura_petals_best_v1") || "0", 10);
          return isFinite(v) && v > 0 ? v : 0;
        } catch (e) {
          return 0;
        }
      }

      function saveBestScore(val) {
        try {
          localStorage.setItem("aura_petals_best_v1", String(val));
        } catch (e) {}
      }

      var state = {
        running: false,
        paused: false,
        cozyEndless: false,
        day: 1,
        coins: 0,
        bestCoins: loadBestScore(),
        combo: 1,
        servedToday: 0,
        earnedToday: 0,
        timeLeft: 90.0,
        selectedRibbon: "pink",

        // Upgrades
        upBoots: false,
        upBasket: false,
        upGoldRibbon: false,
        upMister: false,

        // Kitty player state
        kitty: {
          x: 205,
          y: 168,
          dir: 0, // 0 down, 1 up, 2 left, 3 right
          walkFrame: 0,
          targetX: null,
          targetY: null,
          pendingStation: null,
          stems: [],      // list of flower ids when holding loose stems
          wrapped: null   // { stems: [...], ribbon: 'pink' } when wrapped!
        },

        // Stations & Shop Objects
        buckets: [],
        packTable: { x: 292, y: 184, w: 72, h: 38 },
        waterWell: { x: 162, y: 236, w: 54, h: 32 },
        compostBin: { x: 378, y: 186, w: 30, h: 34 },

        // Customer Slots along the top service counter
        slots: [
          { idx: 0, x: 152, y: 74, cust: null },
          { idx: 1, x: 242, y: 74, cust: null },
          { idx: 2, x: 332, y: 74, cust: null }
        ],
        spawnCooldown: 1.2,
        particles: [],
        popups: []
      };

      function maxCarryStems() {
        return state.upBasket ? 4 : 3;
      }

      function initBuckets() {
        // 6 neat greenhouse buckets along the left & upper-left timber shelves!
        var coords = [
          { x: 42, y: 98 },
          { x: 96, y: 98 },
          { x: 42, y: 154 },
          { x: 96, y: 154 },
          { x: 42, y: 210 },
          { x: 96, y: 210 }
        ];
        state.buckets = FLOWERS.map(function (fl, i) {
          return {
            flower: fl,
            x: coords[i].x,
            y: coords[i].y,
            stock: 6,
            maxStock: 6,
            shake: 0
          };
        });
      }
      initBuckets();

      // =========================================================================
      // 4. CUSTOMER ORDER GENERATION & INTERACTION LOGIC
      // =========================================================================
      function unlockedFlowers() {
        if (state.cozyEndless) return FLOWERS;
        return FLOWERS.filter(function (f) { return f.unlockDay <= state.day; });
      }

      function spawnCustomer() {
        var freeSlots = state.slots.filter(function (s) { return !s.cust; });
        if (freeSlots.length === 0) return;
        var slot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
        var villager = CAST[Math.floor(Math.random() * CAST.length)];
        var pool = unlockedFlowers();

        var maxCount = state.day === 1 ? 2 : 3;
        if (state.upBasket && Math.random() < 0.35) maxCount = 4;
        var count = 1 + Math.floor(Math.random() * maxCount);
        var wanted = [];
        for (var i = 0; i < count; i++) {
          // Bias slightly toward the villager's favourite blossom if unlocked!
          var pick = pool[Math.floor(Math.random() * pool.length)].id;
          if (i === 0 && pool.some(function (p) { return p.id === villager.fav; }) && Math.random() < 0.55) {
            pick = villager.fav;
          }
          wanted.push(pick);
        }
        wanted.sort();

        var ribPick = RIBBONS[Math.floor(Math.random() * RIBBONS.length)].id;
        var maxPatience = state.cozyEndless ? 9999 : Math.max(24, 38 - state.day * 2 + count * 4);

        slot.cust = {
          villager: villager,
          wanted: wanted,
          prefRibbon: ribPick,
          patience: maxPatience,
          maxPatience: maxPatience,
          enterAnim: 1.0,
          bobPhase: Math.random() * 6.28
        };
      }

      function addPopup(x, y, text, color) {
        state.popups.push({ x: x, y: y, text: text, color: color || "#ffd859", life: 1.15 });
      }

      function burstParticles(x, y, color, count) {
        for (var i = 0; i < count; i++) {
          var ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
          var spd = 22 + Math.random() * 38;
          state.particles.push({
            x: x,
            y: y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 14,
            color: color,
            life: 0.55 + Math.random() * 0.35,
            heart: Math.random() < 0.45
          });
        }
      }

      function arraysMatchSorted(a, b) {
        if (a.length !== b.length) return false;
        var sa = a.slice().sort();
        var sb = b.slice().sort();
        for (var i = 0; i < sa.length; i++) {
          if (sa[i] !== sb[i]) return false;
        }
        return true;
      }

      function interactWithBucket(b, idx) {
        var k = state.kitty;
        var unlocked = state.cozyEndless || b.flower.unlockDay <= state.day;
        if (!unlocked) {
          sfxError();
          addPopup(b.x, b.y - 16, "Unlocks Day " + b.flower.unlockDay + "!", "#ffb5d2");
          return;
        }
        if (k.wrapped) {
          sfxError();
          addPopup(k.x, k.y - 18, "Hands full (Bouquet)!", "#ff9ec4");
          return;
        }
        if (b.stock <= 0) {
          sfxError();
          addPopup(b.x, b.y - 16, "Empty! Tap Water Can!", "#8ad6ff");
          return;
        }
        if (k.stems.length >= maxCarryStems()) {
          sfxError();
          addPopup(k.x, k.y - 18, "Tray full! Pack it!", "#ffd859");
          return;
        }
        b.stock -= 1;
        b.shake = 0.25;
        k.stems.push(b.flower.id);
        sfxPluck(idx);
        burstParticles(b.x, b.y - 8, b.flower.petal, 6);
        syncTrayUI();
      }

      function interactWithPackTable() {
        var k = state.kitty;
        if (k.wrapped) {
          // Re-wrap with currently selected ribbon!
          if (k.wrapped.ribbon !== state.selectedRibbon) {
            k.wrapped.ribbon = state.selectedRibbon;
            sfxWrap();
            addPopup(state.packTable.x, state.packTable.y - 18, "Re-tied Ribbon!", "#ff9ec4");
            syncTrayUI();
          } else {
            addPopup(state.packTable.x, state.packTable.y - 18, "Ready to Serve!", "#ffd859");
          }
          return;
        }
        if (k.stems.length === 0) {
          sfxError();
          addPopup(state.packTable.x, state.packTable.y - 18, "Grab flowers first!", "#ffb5d2");
          return;
        }
        k.wrapped = {
          stems: k.stems.slice(),
          ribbon: state.selectedRibbon
        };
        k.stems = [];
        sfxWrap();
        var ribObj = RIBBONS.find(function (r) { return r.id === state.selectedRibbon; }) || RIBBONS[0];
        burstParticles(state.packTable.x, state.packTable.y - 10, ribObj.hex, 10);
        addPopup(state.packTable.x, state.packTable.y - 20, "Wrapped Bouquet!", "#9df0b6");
        syncTrayUI();
      }

      function interactWithWater() {
        var refilled = 0;
        state.buckets.forEach(function (b) {
          if (b.stock < b.maxStock) {
            b.stock = b.maxStock;
            b.shake = 0.22;
            refilled++;
          }
        });
        sfxWater();
        burstParticles(state.waterWell.x, state.waterWell.y - 10, "#63c5ff", 12);
        addPopup(state.waterWell.x, state.waterWell.y - 18, refilled > 0 ? "All Buckets Fresh!" : "Sparkling Full!", "#7cd4ff");
      }

      function interactWithCompost() {
        var k = state.kitty;
        if (k.stems.length === 0 && !k.wrapped) {
          addPopup(state.compostBin.x - 16, state.compostBin.y - 16, "Hands empty", "#d9c2d4");
          return;
        }
        k.stems = [];
        k.wrapped = null;
        playTone(280, 0.08, "triangle", 0.07, 190);
        burstParticles(state.compostBin.x, state.compostBin.y - 8, "#63d488", 6);
        addPopup(state.compostBin.x - 18, state.compostBin.y - 18, "Composted!", "#9df0b6");
        syncTrayUI();
      }

      function interactWithSlot(slot) {
        if (!slot.cust) return;
        var k = state.kitty;
        var c = slot.cust;
        var heldStems = k.wrapped ? k.wrapped.stems : k.stems;
        var isWrapped = Boolean(k.wrapped);

        if (heldStems.length === 0) {
          sfxError();
          addPopup(slot.x, slot.y + 18, c.villager.name + " wants flowers!", "#ffb5d2");
          return;
        }

        if (!arraysMatchSorted(heldStems, c.wanted)) {
          sfxError();
          addPopup(slot.x, slot.y + 18, "Wrong flower mix!", "#ff6b8b");
          return;
        }

        if (!isWrapped) {
          sfxError();
          addPopup(slot.x, slot.y + 18, "Wrap at Packing Table!", "#ffd859");
          return;
        }

        // Exact bouquet match! Compute cozy reward + bonuses:
        var basePay = 10 + heldStems.length * 8;
        var ribMatch = k.wrapped.ribbon === c.prefRibbon;
        var ribBonus = ribMatch ? 8 : 0;
        var speedRatio = state.cozyEndless ? 1.0 : (c.patience / c.maxPatience);
        var tip = Math.round(speedRatio * 6);
        var total = Math.round((basePay + ribBonus + tip) * (1 + (state.combo - 1) * 0.15) * (state.upGoldRibbon ? 1.4 : 1.0));

        state.coins += total;
        state.earnedToday += total;
        state.servedToday += 1;
        state.combo = Math.min(5, state.combo + 1);
        if (state.coins > state.bestCoins) {
          state.bestCoins = state.coins;
          saveBestScore(state.bestCoins);
        }

        k.wrapped = null;
        k.stems = [];
        sfxServe(ribMatch);
        burstParticles(slot.x, slot.y, ribMatch ? "#ffd859" : "#ff7eb3", 16);
        addPopup(slot.x, slot.y - 6, "+" + total + "c" + (ribMatch ? " ★RIBBON!" : "!"), "#ffd859");
        slot.cust = null;
        syncTrayUI();
        syncHudUI();
      }

      // Trigger nearest station when pressing Space / Action button
      function triggerNearestStation() {
        if (!state.running || state.paused) return;
        ensureAudio();
        var k = state.kitty;
        var bestDist = 52;
        var bestAction = null;

        state.buckets.forEach(function (b, idx) {
          var d = Math.hypot(k.x - (b.x + 20), k.y - b.y);
          if (d < bestDist) {
            bestDist = d;
            bestAction = function () { interactWithBucket(b, idx); };
          }
        });

        state.slots.forEach(function (s) {
          if (!s.cust) return;
          var d = Math.hypot(k.x - s.x, k.y - (s.y + 38));
          if (d < bestDist + 8) {
            bestDist = d;
            bestAction = function () { interactWithSlot(s); };
          }
        });

        var dPack = Math.hypot(k.x - state.packTable.x, k.y - (state.packTable.y - 16));
        if (dPack < bestDist + 8) {
          bestDist = dPack;
          bestAction = interactWithPackTable;
        }

        var dWater = Math.hypot(k.x - state.waterWell.x, k.y - (state.waterWell.y - 12));
        if (dWater < bestDist) {
          bestDist = dWater;
          bestAction = interactWithWater;
        }

        var dComp = Math.hypot(k.x - state.compostBin.x, k.y - (state.compostBin.y - 12));
        if (dComp < bestDist) {
          bestDist = dComp;
          bestAction = interactWithCompost;
        }

        if (bestAction) {
          bestAction();
        } else {
          addPopup(k.x, k.y - 20, "Walk closer or tap a station!", "#d9c2d4");
        }
      }

      // =========================================================================
      // 5. INPUT HANDLING (CLICK-TO-WALK + KEYBOARD + TOUCH D-PAD)
      // =========================================================================
      var keys = {};
      var touchDir = { up: false, down: false, left: false, right: false };

      window.addEventListener("keydown", function (e) {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].indexOf(e.key) !== -1) {
          if (state.running && !state.paused) e.preventDefault();
        }
        keys[e.key.toLowerCase()] = true;
        if (e.key === "1") selectRibbon("pink");
        if (e.key === "2") selectRibbon("cream");
        if (e.key === "3") selectRibbon("gold");
        if (e.key === " " || e.key.toLowerCase() === "e" || e.key === "Enter") {
          if (state.running && !state.paused) triggerNearestStation();
        }
        if (e.key.toLowerCase() === "q" || e.key === "Backspace") {
          if (state.running && !state.paused) interactWithCompost();
        }
        if (e.key.toLowerCase() === "p") {
          if (state.running) togglePause();
        }
      });

      window.addEventListener("keyup", function (e) {
        keys[e.key.toLowerCase()] = false;
      });

      canvas.addEventListener("pointerdown", function (e) {
        if (!state.running || state.paused) return;
        ensureAudio();
        var rect = canvas.getBoundingClientRect();
        var mx = ((e.clientX - rect.left) / rect.width) * VW;
        var my = ((e.clientY - rect.top) / rect.height) * VH;

        // Check if player tapped a flower bucket
        for (var i = 0; i < state.buckets.length; i++) {
          var b = state.buckets[i];
          if (Math.abs(mx - b.x) <= 24 && Math.abs(my - b.y) <= 24) {
             (function (bucketRef, idxRef) {
              state.kitty.targetX = bucketRef.x + 18;
              state.kitty.targetY = Math.max(102, bucketRef.y + 6);
              state.kitty.pendingStation = function () { interactWithBucket(bucketRef, idxRef); };
            })(b, i);
            return;
          }
        }

        // Check if player tapped a waiting customer or counter slot
        for (var s = 0; s < state.slots.length; s++) {
          var sl = state.slots[s];
          if (Math.abs(mx - sl.x) <= 36 && my >= 24 && my <= 116) {
            (function (slotRef) {
              state.kitty.targetX = slotRef.x;
              state.kitty.targetY = 114;
              state.kitty.pendingStation = function () { interactWithSlot(slotRef); };
            })(sl);
            return;
          }
        }

        // Check ribbon spools on the packing table
        if (my >= state.packTable.y - 22 && my <= state.packTable.y + 22 && Math.abs(mx - state.packTable.x) <= 40) {
          state.kitty.targetX = state.packTable.x;
          state.kitty.targetY = state.packTable.y - 22;
          state.kitty.pendingStation = interactWithPackTable;
          return;
        }

        // Check Pink Watering Can refill station
        if (Math.abs(mx - state.waterWell.x) <= 32 && Math.abs(my - state.waterWell.y) <= 22) {
          state.kitty.targetX = state.waterWell.x;
          state.kitty.targetY = state.waterWell.y - 18;
          state.kitty.pendingStation = interactWithWater;
          return;
        }

        // Check Compost Basket
        if (Math.abs(mx - state.compostBin.x) <= 22 && Math.abs(my - state.compostBin.y) <= 22) {
          state.kitty.targetX = state.compostBin.x - 16;
          state.kitty.targetY = state.compostBin.y - 14;
          state.kitty.pendingStation = interactWithCompost;
          return;
        }

        // Otherwise walk cleanly to clicked floor spot
        state.kitty.targetX = Math.max(24, Math.min(400, mx));
        state.kitty.targetY = Math.max(102, Math.min(250, my));
        state.kitty.pendingStation = null;
      });

      function wireDpadBtn(btnId, dirKey) {
        var el = document.getElementById(btnId);
        function press(ev) {
          ev.preventDefault();
          ensureAudio();
          touchDir[dirKey] = true;
          el.classList.add("pressed");
        }
        function release() {
          touchDir[dirKey] = false;
          el.classList.remove("pressed");
        }
        el.addEventListener("pointerdown", press);
        el.addEventListener("pointerup", release);
        el.addEventListener("pointerleave", release);
        el.addEventListener("pointercancel", release);
      }
      wireDpadBtn("dpadUp", "up");
      wireDpadBtn("dpadDown", "down");
      wireDpadBtn("dpadLeft", "left");
      wireDpadBtn("dpadRight", "right");

      // =========================================================================
      // 6. UI BUTTONS & MODAL WIRING
      // =========================================================================
      var startModal = document.getElementById("startModal");
      var dayModal = document.getElementById("dayModal");
      var pauseModal = document.getElementById("pauseModal");

      function selectRibbon(ribId) {
        state.selectedRibbon = ribId;
        document.getElementById("ribPink").classList.toggle("selected", ribId === "pink");
        document.getElementById("ribCream").classList.toggle("selected", ribId === "cream");
        document.getElementById("ribGold").classList.toggle("selected", ribId === "gold");
      }

      document.getElementById("ribPink").addEventListener("click", function () { ensureAudio(); selectRibbon("pink"); });
      document.getElementById("ribCream").addEventListener("click", function () { ensureAudio(); selectRibbon("cream"); });
      document.getElementById("ribGold").addEventListener("click", function () { ensureAudio(); selectRibbon("gold"); });

      document.getElementById("btnAct").addEventListener("click", function () { triggerNearestStation(); });
      document.getElementById("btnWaterQuick").addEventListener("click", function () {
        if (!state.running || state.paused) return;
        ensureAudio();
        state.kitty.targetX = state.waterWell.x;
        state.kitty.targetY = state.waterWell.y - 18;
        state.kitty.pendingStation = interactWithWater;
      });
      document.getElementById("btnClearHand").addEventListener("click", function () {
        if (!state.running || state.paused) return;
        ensureAudio();
        interactWithCompost();
      });

      function syncHudUI() {
        document.getElementById("hudDay").textContent = state.cozyEndless ? "∞" : String(state.day);
        document.getElementById("hudCoins").textContent = String(state.coins);
        document.getElementById("hudCombo").textContent = "x" + state.combo;
        document.getElementById("hudBest").textContent = String(state.bestCoins);
        if (state.cozyEndless) {
          document.getElementById("hudTimer").textContent = "COZY";
        } else {
          var sec = Math.max(0, Math.ceil(state.timeLeft));
          var m = Math.floor(sec / 60);
          var s = sec % 60;
          document.getElementById("hudTimer").textContent =
            (m < 10 ? "0" + m : String(m)) + ":" + (s < 10 ? "0" + s : String(s));
        }
        var modeBtn = document.getElementById("btnModeToggle");
        modeBtn.textContent = state.cozyEndless ? "Cozy Endless: ON" : "Cozy Endless: OFF";
        modeBtn.classList.toggle("active-mode", state.cozyEndless);
      }

      function syncTrayUI() {
        var container = document.getElementById("stemSlots");
        var label = document.getElementById("carryLabel");
        container.innerHTML = "";
        var k = state.kitty;

        if (k.wrapped) {
          label.textContent = "Wrapped Bouquet:";
          var ribObj = RIBBONS.find(function (r) { return r.id === k.wrapped.ribbon; }) || RIBBONS[0];
          var badge = document.createElement("span");
          badge.className = "stem-chip";
          badge.style.background = ribObj.hex;
          badge.style.color = "#221229";
          badge.style.borderColor = "#ffffff";
          badge.textContent = "✿ " + k.wrapped.stems.map(function (id) {
            var f = FLOWERS.find(function (fl) { return fl.id === id; });
            return f ? f.name : id;
          }).join(" + ") + " (" + ribObj.name + ")";
          container.appendChild(badge);
          return;
        }

        label.textContent = "Stems (" + k.stems.length + "/" + maxCarryStems() + "):";
        for (var i = 0; i < maxCarryStems(); i++) {
          var chip = document.createElement("span");
          chip.className = "stem-chip";
          if (i < k.stems.length) {
            var fl = FLOWERS.find(function (f) { return f.id === k.stems[i]; });
            chip.style.background = fl ? fl.petal : "#ff7eb3";
            chip.style.color = fl && fl.id === "lily" ? "#22152a" : "#ffffff";
            chip.style.borderColor = "#ffffff";
            chip.textContent = fl ? fl.name : k.stems[i];
          } else {
            chip.textContent = "·";
          }
          container.appendChild(chip);
        }
      }

      function syncUpgradeButtons() {
        var bBoots = document.getElementById("btnBuyBoots");
        bBoots.textContent = state.upBoots ? "Owned ✓" : "45c";
        bBoots.disabled = state.upBoots || state.coins < 45;

        var bBasket = document.getElementById("btnBuyBasket");
        bBasket.textContent = state.upBasket ? "Owned ✓" : "60c";
        bBasket.disabled = state.upBasket || state.coins < 60;

        var bRibbon = document.getElementById("btnBuyRibbon");
        bRibbon.textContent = state.upGoldRibbon ? "Owned ✓" : "75c";
        bRibbon.disabled = state.upGoldRibbon || state.coins < 75;

        var bMister = document.getElementById("btnBuyMister");
        bMister.textContent = state.upMister ? "Owned ✓" : "80c";
        bMister.disabled = state.upMister || state.coins < 80;
      }

      function beginDay(resetAll, endlessMode) {
        ensureAudio();
        if (resetAll) {
          state.day = 1;
          state.coins = 0;
          state.combo = 1;
          state.upBoots = false;
          state.upBasket = false;
          state.upGoldRibbon = false;
          state.upMister = false;
        }
        if (typeof endlessMode === "boolean") {
          state.cozyEndless = endlessMode;
        }
        state.servedToday = 0;
        state.earnedToday = 0;
        state.timeLeft = 90.0;
        state.kitty.x = 205;
        state.kitty.y = 168;
        state.kitty.targetX = null;
        state.kitty.targetY = null;
        state.kitty.pendingStation = null;
        state.kitty.stems = [];
        state.kitty.wrapped = null;
        state.slots.forEach(function (s) { s.cust = null; });
        initBuckets();
        state.spawnCooldown = 0.6;
        state.running = true;
        state.paused = false;

        startModal.classList.add("hidden");
        dayModal.classList.add("hidden");
        pauseModal.classList.add("hidden");
        syncHudUI();
        syncTrayUI();
      }

      function openDaySummary() {
        state.running = false;
        document.getElementById("dayModalTitle").textContent = "Day " + state.day + " Shift Complete!";
        document.getElementById("dayModalSummary").textContent =
          "Kitty served " + state.servedToday + " Aura villagers and earned " + state.earnedToday +
          " coins today! (Total purse: " + state.coins + "c)";
        syncUpgradeButtons();
        dayModal.classList.remove("hidden");
        if (window.petalsDayDone) window.petalsDayDone(state);
      }

      function togglePause() {
        if (!state.running) return;
        state.paused = !state.paused;
        pauseModal.classList.toggle("hidden", !state.paused);
      }

      document.getElementById("btnStartShift").addEventListener("click", function () { beginDay(true, false); });
      document.getElementById("btnStartCozy").addEventListener("click", function () { beginDay(true, true); });
      document.getElementById("btnNextDay").addEventListener("click", function () {
        state.day += 1;
        beginDay(false, state.cozyEndless);
      });
      document.getElementById("btnRestartRun").addEventListener("click", function () { beginDay(true, false); });

      document.getElementById("btnPause").addEventListener("click", function () {
        ensureAudio();
        togglePause();
      });
      document.getElementById("btnResume").addEventListener("click", function () { togglePause(); });
      document.getElementById("btnResetFromPause").addEventListener("click", function () { beginDay(false, state.cozyEndless); });
      document.getElementById("btnHelp").addEventListener("click", function () {
        ensureAudio();
        if (state.running) {
          state.paused = true;
          document.getElementById("btnCloseHelp").style.display = "inline-block";
        }
        startModal.classList.remove("hidden");
      });
      document.getElementById("btnCloseHelp").addEventListener("click", function () {
        startModal.classList.add("hidden");
        if (state.running) state.paused = false;
      });

      document.getElementById("btnModeToggle").addEventListener("click", function () {
        ensureAudio();
        state.cozyEndless = !state.cozyEndless;
        if (state.cozyEndless) {
          state.slots.forEach(function (s) {
            if (s.cust) {
              s.cust.maxPatience = 9999;
              s.cust.patience = 9999;
            }
          });
        } else {
          state.slots.forEach(function (s) {
            if (s.cust && s.cust.maxPatience > 200) {
              s.cust.maxPatience = 35;
              s.cust.patience = 35;
            }
          });
        }
        syncHudUI();
      });

      document.getElementById("btnSoundToggle").addEventListener("click", function () {
        soundEnabled = !soundEnabled;
        if (soundEnabled) ensureAudio();
        document.getElementById("btnSoundToggle").textContent = soundEnabled ? "SFX: ON" : "SFX: MUTE";
      });

      document.getElementById("btnBuyBoots").addEventListener("click", function () {
        if (!state.upBoots && state.coins >= 45) {
          state.coins -= 45;
          state.upBoots = true;
          sfxServe(true);
          syncHudUI();
          syncUpgradeButtons();
          document.getElementById("dayModalSummary").textContent = "Bought Platform Boots! Purse: " + state.coins + "c";
        }
      });
      document.getElementById("btnBuyBasket").addEventListener("click", function () {
        if (!state.upBasket && state.coins >= 60) {
          state.coins -= 60;
          state.upBasket = true;
          sfxServe(true);
          syncHudUI();
          syncTrayUI();
          syncUpgradeButtons();
          document.getElementById("dayModalSummary").textContent = "Bought 4-Stem Basket! Purse: " + state.coins + "c";
        }
      });
      document.getElementById("btnBuyRibbon").addEventListener("click", function () {
        if (!state.upGoldRibbon && state.coins >= 75) {
          state.coins -= 75;
          state.upGoldRibbon = true;
          sfxServe(true);
          syncHudUI();
          syncUpgradeButtons();
          document.getElementById("dayModalSummary").textContent = "Bought Aphrodite's Gold Ribbon! Purse: " + state.coins + "c";
        }
      });
      document.getElementById("btnBuyMister").addEventListener("click", function () {
        if (!state.upMister && state.coins >= 80) {
          state.coins -= 80;
          state.upMister = true;
          sfxServe(true);
          syncHudUI();
          syncUpgradeButtons();
          document.getElementById("dayModalSummary").textContent = "Bought Auto-Dew Mister! Purse: " + state.coins + "c";
        }
      });

      // =========================================================================
      // 7. PIXEL-ART DRAWING ROUTINES (SHOP, FLOWERS, BOUQUETS, KITTY & CAST!)
      // =========================================================================
      function pxRect(x, y, w, h, col) {
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      }

      function drawPixelFlowerIcon(cx, cy, flowerObj, scale) {
        var s = scale || 1;
        var x = Math.round(cx);
        var y = Math.round(cy);
        // Stem
        pxRect(x - 1 * s, y + 2 * s, 2 * s, 5 * s, "#4da85b");
        // Petals
        pxRect(x - 4 * s, y - 2 * s, 8 * s, 4 * s, flowerObj.petal);
        pxRect(x - 2 * s, y - 4 * s, 4 * s, 8 * s, flowerObj.petal);
        pxRect(x - 3 * s, y + 1 * s, 6 * s, 2 * s, flowerObj.shade);
        // Center pip
        pxRect(x - 1 * s, y - 1 * s, 2 * s, 2 * s, flowerObj.center);
      }

      function drawWrappedBouquet(cx, cy, stems, ribbonId) {
        var rib = RIBBONS.find(function (r) { return r.id === ribbonId; }) || RIBBONS[0];
        var x = Math.round(cx);
        var y = Math.round(cy);
        // Paper cone
        pxRect(x - 7, y - 2, 14, 6, rib.paper);
        pxRect(x - 5, y + 4, 10, 5, rib.paper);
        pxRect(x - 3, y + 9, 6, 4, rib.paperShade);
        // Flower heads peeking out top
        stems.forEach(function (fid, idx) {
          var fl = FLOWERS.find(function (f) { return f.id === fid; }) || FLOWERS[0];
          var ox = (idx - (stems.length - 1) * 0.5) * 6;
          var oy = idx % 2 === 0 ? -5 : -7;
          drawPixelFlowerIcon(x + ox, y + oy, fl, 1);
        });
        // Cute pixel ribbon bow at waist of cone
        pxRect(x - 5, y + 4, 10, 3, rib.hex);
        pxRect(x - 2, y + 3, 4, 5, rib.dark);
      }

      function drawCharacterSprite(x, y, cfg, walkPhase, isKitty) {
        var px = Math.round(x);
        var py = Math.round(y + Math.sin(walkPhase) * 1.4);

        // Ground shadow
        pxRect(px - 8, Math.round(y) + 12, 16, 4, "rgba(22, 11, 28, 0.38)");

        if (isKitty) {
          // Segmented black tail swaying right
          var tailWag = Math.round(Math.sin(walkPhase * 0.7) * 2);
          pxRect(px + 6, py + 4, 5, 2, "#1c1724");
          pxRect(px + 10, py + 2 + tailWag, 3, 3, "#1c1724");

          // Legs + slouchy white leg warmers + chunky platform shoes
          var lOff = Math.round(Math.sin(walkPhase) * 2);
          pxRect(px - 5, py + 7 + lOff, 4, 4, "#f5f7fc");
          pxRect(px + 1, py + 7 - lOff, 4, 4, "#f5f7fc");
          pxRect(px - 5, py + 11 + lOff, 4, 3, "#1b1624");
          pxRect(px + 1, py + 11 - lOff, 4, 3, "#1b1624");

          // White puff sleeves + black pinafore mini dress
          pxRect(px - 9, py - 2, 18, 5, "#ffffff");
          pxRect(px - 7, py - 2, 14, 10, "#241d30");
          pxRect(px - 8, py + 5, 16, 3, "#362b47");
          // White apron / blouse V-neck
          pxRect(px - 3, py - 2, 6, 4, "#fff6fa");

          // Head & face
          pxRect(px - 6, py - 13, 12, 11, "#ffe3d3");
          // Curly jet-black twin-tails!
          pxRect(px - 11, py - 12, 5, 11, "#181421");
          pxRect(px - 12, py - 6, 4, 6, "#251f33");
          pxRect(px + 6, py - 12, 5, 11, "#181421");
          pxRect(px + 8, py - 6, 4, 6, "#251f33");
          // Top hair bangs
          pxRect(px - 7, py - 15, 14, 5, "#181421");
          // Cute curved black horns!
          pxRect(px - 6, py - 18, 3, 3, "#2b2238");
          pxRect(px - 7, py - 20, 2, 2, "#2b2238");
          pxRect(px + 3, py - 18, 3, 3, "#2b2238");
          pxRect(px + 5, py - 20, 2, 2, "#2b2238");
          // Pink cat barrette on bangs!
          pxRect(px + 2, py - 13, 3, 2, "#ff7eb3");
          // Big anime eyes + rosy blush
          pxRect(px - 4, py - 8, 2, 3, "#2d1e38");
          pxRect(px + 2, py - 8, 2, 3, "#2d1e38");
          pxRect(px - 4, py - 8, 1, 1, "#ffffff");
          pxRect(px + 2, py - 8, 1, 1, "#ffffff");
          pxRect(px - 5, py - 5, 2, 1, "#ff94b8");
          pxRect(px + 3, py - 5, 2, 1, "#ff94b8");
        } else {
          // Town cast villager behind counter
          pxRect(px - 7, py - 2, 14, 11, cfg.outfit);
          if (cfg.name === "Fr. Grace") {
            // White stole with gold crosses
            pxRect(px - 4, py - 1, 2, 9, "#f5f7fc");
            pxRect(px + 2, py - 1, 2, 9, "#f5f7fc");
            pxRect(px - 4, py + 4, 2, 2, "#ffd24c");
            pxRect(px + 2, py + 4, 2, 2, "#ffd24c");
          } else if (cfg.name === "John") {
            // (John Brown: a white collar and his striped tie)
            pxRect(px - 3, py - 2, 6, 3, "#fff8f2");
            pxRect(px - 1, py - 1, 2, 9, "#b5412f");
            pxRect(px - 1, py + 1, 2, 2, "#f2e2b0");
            pxRect(px - 1, py + 5, 2, 2, "#f2e2b0");
          } else {
            pxRect(px - 3, py - 2, 6, 3, "#fff8f2");
          }
          pxRect(px - 6, py - 13, 12, 11, cfg.skin);
          pxRect(px - 7, py - 15, 14, 5, cfg.hair);
          pxRect(px - 8, py - 12, 3, 9, cfg.hair);
          pxRect(px + 5, py - 12, 3, 9, cfg.hair);
          pxRect(px - 4, py - 8, 2, 3, "#261a30");
          pxRect(px + 2, py - 8, 2, 3, "#261a30");
          pxRect(px - 4, py - 8, 1, 1, "#ffffff");
          pxRect(px + 2, py - 8, 1, 1, "#ffffff");
        }
      }

      function drawShopScene(timeSec) {
        // 1. Cozy 1980s Pine-Woodland Greenhouse Wall & Checkerboard Floor
        pxRect(0, 0, VW, 86, "#46304f");
        // Greenhouse sunlit glass windows along top wall
        for (var wx = 128; wx <= 348; wx += 90) {
          pxRect(wx, 8, 66, 46, "#8fd6ff");
          pxRect(wx + 4, 12, 58, 38, "#bce8ff");
          // Distant Aura pine silhouettes
          pxRect(wx + 12, 30, 12, 20, "#5da37e");
          pxRect(wx + 32, 24, 16, 26, "#4b8c6b");
          // Window mullions
          pxRect(wx + 31, 8, 4, 46, "#6e4632");
          pxRect(wx, 29, 66, 4, "#6e4632");
        }
        // Left greenhouse botanical shelving backdrop
        pxRect(8, 8, 108, 76, "#5c3928");
        pxRect(12, 12, 100, 68, "#3e261b");
        pxRect(16, 22, 92, 5, "#87563c");
        pxRect(16, 48, 92, 5, "#87563c");
        // Decorative hanging vines & pots on top shelf
        for (var vx = 24; vx <= 96; vx += 24) {
          pxRect(vx, 13, 10, 9, "#d97548");
          pxRect(vx - 2, 9, 14, 5, "#5ec26e");
        }

        // Warm cream & blush checkerboard shop floor (y = 86..280)
        var tile = 20;
        for (var fy = 86; fy < VH; fy += tile) {
          for (var fx = 0; fx < VW; fx += tile) {
            var even = ((Math.floor(fx / tile) + Math.floor(fy / tile)) % 2) === 0;
            pxRect(fx, fy, tile, tile, even ? "#f7ead9" : "#edd8c7");
          }
        }
        // Subtle green woven rug under flower buckets
        pxRect(16, 86, 104, 152, "#cfe6cc");
        pxRect(20, 90, 96, 144, "#dfF0dc");

        // 2. Waiting Customers Behind Service Counter
        state.slots.forEach(function (slot) {
          // Floor mat marker
          pxRect(slot.x - 18, 96, 36, 6, "#e0b8c8");
          if (!slot.cust) return;
          var c = slot.cust;
          var slideY = slot.y - Math.round(c.enterAnim * 18);
          drawCharacterSprite(slot.x, slideY, c.villager, timeSec * 3.0 + c.bobPhase, false);
        });

        // 3. Long Timber Service Counter (y = 76..98)
        pxRect(118, 76, 292, 22, "#7d4930");
        pxRect(118, 74, 292, 6, "#b5744c");
        pxRect(122, 82, 284, 12, "#633823");
        // Brass cash register on left corner of counter
        pxRect(378, 58, 24, 18, "#f2c45a");
        pxRect(381, 61, 18, 7, "#fff8e6");

        // Draw Customer Order Bubbles ABOVE Counter
        state.slots.forEach(function (slot) {
          if (!slot.cust) return;
          var c = slot.cust;
          var bw = Math.max(46, c.wanted.length * 14 + 22);
          var bx = Math.round(slot.x - bw * 0.5);
          var by = 12;

          // Speech bubble box + pointer
          pxRect(bx - 2, by - 2, bw + 4, 34, "#3b234a");
          pxRect(bx, by, bw, 30, "#fffdf9");
          pxRect(slot.x - 3, by + 30, 6, 4, "#fffdf9");

          // Preferred ribbon colour tab on right side of bubble!
          var prefRib = RIBBONS.find(function (r) { return r.id === c.prefRibbon; }) || RIBBONS[0];
          pxRect(bx + bw - 13, by + 3, 10, 18, prefRib.hex);
          pxRect(bx + bw - 11, by + 10, 6, 4, prefRib.dark);

          // Wanted flower icons inside bubble
          c.wanted.forEach(function (fid, idx) {
            var fl = FLOWERS.find(function (f) { return f.id === fid; }) || FLOWERS[0];
            drawPixelFlowerIcon(bx + 9 + idx * 13, by + 12, fl, 1);
          });

          // Patience bar + villager name
          if (!state.cozyEndless) {
            var ratio = Math.max(0, c.patience / c.maxPatience);
            pxRect(bx + 3, by + 24, bw - 6, 4, "#e6dce8");
            var barCol = ratio > 0.5 ? "#56c978" : (ratio > 0.25 ? "#f5b841" : "#f2385a");
            pxRect(bx + 3, by + 24, Math.round((bw - 6) * ratio), 4, barCol);
          } else {
            ctx.fillStyle = "#7a5085";
            ctx.font = "bold 8px monospace";
            ctx.fillText(c.villager.name, bx + 4, by + 28);
          }
        });

        // 4. Six Flower Buckets on Left Greenhouse Floor
        state.buckets.forEach(function (b) {
          var unlocked = state.cozyEndless || b.flower.unlockDay <= state.day;
          var sx = b.shake > 0 ? Math.round(Math.sin(timeSec * 50) * 2) : 0;
          var bx = b.x + sx;
          var by = b.y;

          // Wooden stand + bucket
          pxRect(bx - 16, by - 4, 32, 22, unlocked ? "#9c6240" : "#5e5366");
          pxRect(bx - 14, by + 2, 28, 3, "#d4a84f");
          pxRect(bx - 14, by + 12, 28, 3, "#d4a84f");
          pxRect(bx - 13, by - 6, 26, 5, "#4a8cd4");

          if (unlocked) {
            // Render remaining flower blossoms in bucket!
            for (var s = 0; s < b.stock; s++) {
              var ox = ((s % 3) - 1) * 8;
              var oy = s < 3 ? -12 : -6;
              drawPixelFlowerIcon(bx + ox, by + oy, b.flower, 1);
            }
            // Stock dots along bottom of bucket
            for (var d = 0; d < b.maxStock; d++) {
              pxRect(bx - 12 + d * 4, by + 20, 3, 3, d < b.stock ? "#47b868" : "#c9b8b8");
            }
          } else {
            ctx.fillStyle = "#e6d8eb";
            ctx.font = "bold 8px monospace";
            ctx.fillText("D" + b.flower.unlockDay, bx - 6, by + 9);
          }
        });

        // 5. Bouquet Packing Table (bottom-right craft bench)
        var pt = state.packTable;
        pxRect(pt.x - 36, pt.y - 16, 72, 34, "#8c5235");
        pxRect(pt.x - 34, pt.y - 14, 68, 24, "#b8744f");
        // Craft wrapping sheet + 3 ribbon spools on table
        var activeRib = RIBBONS.find(function (r) { return r.id === state.selectedRibbon; }) || RIBBONS[0];
        pxRect(pt.x - 28, pt.y - 11, 30, 18, activeRib.paper);
        pxRect(pt.x - 24, pt.y - 4, 22, 3, activeRib.hex);
        RIBBONS.forEach(function (r, idx) {
          var rx = pt.x + 8 + idx * 9;
          var ry = pt.y - 9;
          pxRect(rx, ry, 7, 12, r.hex);
          if (r.id === state.selectedRibbon) {
            pxRect(rx - 1, ry - 3, 9, 2, "#ffffff");
          }
        });
        ctx.fillStyle = "#42243d";
        ctx.font = "bold 8px monospace";
        ctx.fillText("PACK TABLE", pt.x - 26, pt.y + 27);

        // 6. Kitty's Pink Fillable Watering Can Station
        var ww = state.waterWell;
        pxRect(ww.x - 24, ww.y - 12, 48, 24, "#7ca8cf");
        pxRect(ww.x - 20, ww.y - 9, 40, 16, "#5798db");
        // Cute pink watering can perched beside tub!
        pxRect(ww.x + 4, ww.y - 18, 14, 12, "#ff85b3");
        pxRect(ww.x + 18, ww.y - 15, 6, 3, "#ff85b3");
        pxRect(ww.x + 1, ww.y - 16, 4, 8, "#ffd24c");
        ctx.fillStyle = "#2f577d";
        ctx.font = "bold 8px monospace";
        ctx.fillText("WATER REFILL", ww.x - 28, ww.y + 21);

        // 7. Compost Basket
        var cb = state.compostBin;
        pxRect(cb.x - 12, cb.y - 12, 24, 24, "#7a9e56");
        pxRect(cb.x - 10, cb.y - 8, 20, 4, "#567838");
        ctx.fillStyle = "#4d6934";
        ctx.font = "bold 8px monospace";
        ctx.fillText("BIN", cb.x - 8, cb.y + 21);

        // 8. Target Walk Marker (if click-walking)
        if (state.kitty.targetX !== null) {
          pxRect(state.kitty.targetX - 4, state.kitty.targetY - 2, 8, 4, "rgba(255, 111, 165, 0.65)");
        }

        // 9. Kitty Player + Carried Flowers / Wrapped Bouquet!
        var k = state.kitty;
        drawCharacterSprite(k.x, k.y, null, k.walkFrame, true);
        if (k.wrapped) {
          drawWrappedBouquet(k.x, k.y - 2, k.wrapped.stems, k.wrapped.ribbon);
        } else if (k.stems.length > 0) {
          k.stems.forEach(function (fid, i) {
            var fl = FLOWERS.find(function (f) { return f.id === fid; }) || FLOWERS[0];
            drawPixelFlowerIcon(k.x - 6 + i * 6, k.y + 1, fl, 1);
          });
        }

        // 10. Floating Sparkles, Hearts & Score Popups
        state.particles.forEach(function (p) {
          if (p.heart) {
            pxRect(p.x - 2, p.y - 1, 2, 2, p.color);
            pxRect(p.x + 1, p.y - 1, 2, 2, p.color);
            pxRect(p.x - 1, p.y + 1, 3, 2, p.color);
          } else {
            pxRect(p.x - 1, p.y - 1, 3, 3, p.color);
          }
        });

        state.popups.forEach(function (pp) {
          ctx.fillStyle = "#211229";
          ctx.font = "bold 9px monospace";
          var tw = ctx.measureText(pp.text).width;
          var tx = Math.max(6, Math.min(VW - tw - 6, pp.x - tw * 0.5));
          var ty = Math.max(14, pp.y);
          ctx.fillText(pp.text, tx + 1, ty + 1);
          ctx.fillStyle = pp.color;
          ctx.fillText(pp.text, tx, ty);
        });
      }

      // =========================================================================
      // 8. MAIN UPDATE & ANIMATION LOOP
      // =========================================================================
      var lastTs = 0;
      var misterAccum = 0;

      function updateGame(dt) {
        // Gentle cozy music-box pulse while playing
        if (state.running && !state.paused && soundEnabled && audioCtx) {
          bgmTimer += dt;
          if (bgmTimer >= 0.625) { // 96 BPM!
            bgmTimer -= 0.625;
            var n = BGM_NOTES[bgmStep % BGM_NOTES.length];
            bgmStep++;
            playTone(n, 0.22, "sine", 0.025);
          }
        }

        if (!state.running || state.paused) return;

        // Shift timer
        if (!state.cozyEndless) {
          state.timeLeft -= dt;
          if (state.timeLeft <= 0) {
            state.timeLeft = 0;
            syncHudUI();
            openDaySummary();
            return;
          }
        }

        // Auto-Dew Mister upgrade
        if (state.upMister) {
          misterAccum += dt;
          if (misterAccum >= 5.0) {
            misterAccum = 0;
            state.buckets.forEach(function (b) {
              if (b.stock < b.maxStock) b.stock += 1;
            });
          }
        }

        // Bucket shake decay
        state.buckets.forEach(function (b) {
          if (b.shake > 0) b.shake = Math.max(0, b.shake - dt);
        });

        // Customer spawning & patience
        state.spawnCooldown -= dt;
        if (state.spawnCooldown <= 0) {
          spawnCustomer();
          state.spawnCooldown = Math.max(2.6, 5.2 - state.day * 0.4);
        }

        state.slots.forEach(function (s) {
          if (!s.cust) return;
          var c = s.cust;
          if (c.enterAnim > 0) c.enterAnim = Math.max(0, c.enterAnim - dt * 3.5);
          if (!state.cozyEndless) {
            c.patience -= dt;
            if (c.patience <= 0) {
              state.combo = 1;
              sfxError();
              addPopup(s.x, s.y + 14, c.villager.name + " left...", "#ff6b8b");
              s.cust = null;
              syncHudUI();
            }
          }
        });

        // Kitty movement (Keyboard / Touch D-pad overrides click target)
        var k = state.kitty;
        var dx = 0;
        var dy = 0;
        if (keys["w"] || keys["arrowup"] || touchDir.up) dy -= 1;
        if (keys["s"] || keys["arrowdown"] || touchDir.down) dy += 1;
        if (keys["a"] || keys["arrowleft"] || touchDir.left) dx -= 1;
        if (keys["d"] || keys["arrowright"] || touchDir.right) dx += 1;

        var speed = state.upBoots ? 148 : 115;

        if (dx !== 0 || dy !== 0) {
          k.targetX = null;
          k.targetY = null;
          k.pendingStation = null;
          var len = Math.hypot(dx, dy);
          k.x += (dx / len) * speed * dt;
          k.y += (dy / len) * speed * dt;
          k.walkFrame += dt * 13;
        } else if (k.targetX !== null && k.targetY !== null) {
          var tx = k.targetX - k.x;
          var ty = k.targetY - k.y;
          var dist = Math.hypot(tx, ty);
          if (dist <= 4.5) {
            k.x = k.targetX;
            k.y = k.targetY;
            k.targetX = null;
            k.targetY = null;
            if (k.pendingStation) {
              var fn = k.pendingStation;
              k.pendingStation = null;
              fn();
            }
          } else {
            k.x += (tx / dist) * speed * dt;
            k.y += (ty / dist) * speed * dt;
            k.walkFrame += dt * 13;
          }
        } else {
          k.walkFrame += dt * 2.2;
        }

        // Clamp Kitty inside walkable shop floor
        k.x = Math.max(24, Math.min(400, k.x));
        k.y = Math.max(100, Math.min(252, k.y));

        // Update particles & floating popups
        for (var i = state.particles.length - 1; i >= 0; i--) {
          var p = state.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 45 * dt;
          p.life -= dt;
          if (p.life <= 0) state.particles.splice(i, 1);
        }
        for (var j = state.popups.length - 1; j >= 0; j--) {
          var pp = state.popups[j];
          pp.y -= 18 * dt;
          pp.life -= dt;
          if (pp.life <= 0) state.popups.splice(j, 1);
        }

        syncHudUI();
      }

      var rafId = null;
      function frameLoop(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        updateGame(dt);
        drawShopScene(ts / 1000);
        rafId = requestAnimationFrame(frameLoop);
      }

      function handleResize() {
        // Keep internal virtual pixel grid exact (420x280) for razor-sharp pixel scaling
        ctx.imageSmoothingEnabled = false;
        drawShopScene(performance.now() / 1000);
      }

      window.addEventListener("resize", handleResize);

      window.onload = function () {
        syncHudUI();
        syncTrayUI();
        spawnCustomer();
        handleResize();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(frameLoop);
      };
      if (window.petalsReady) window.petalsReady({ state: state, beginDay: beginDay, frameLoop: frameLoop, syncHudUI: syncHudUI, syncTrayUI: syncTrayUI, syncUpgradeButtons: syncUpgradeButtons });
    })();
  } };
