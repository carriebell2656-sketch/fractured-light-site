// Keep the game’s input, menu and chat handlers as the single source of actions.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('touchUI')) {
    if (!navigator.maxTouchPoints && !matchMedia('(any-pointer: coarse)').matches) return;
    // On hybrids, simply owning a touchscreen should not cover the keyboard HUD.
    addEventListener('pointerdown', function firstTouch(e) {
      if (e.pointerType !== 'touch') return;
      removeEventListener('pointerdown', firstTouch, true);
      root.classList.add('touchUI');
      mount();
    }, true);
  } else mount();

  function mount() {
    const get = id => document.getElementById(id);
    const pad = document.createElement('div');
    pad.id = 'touchPad';
    pad.innerHTML = `
      <button id="touchUpdates" aria-controls="touchMenu" aria-haspopup="dialog" aria-live="polite">Journal</button>
      <div id="movePad" role="group" aria-label="Drag to move or turn"><i></i></div>
      <div id="touchActions">
        <button data-code="Enter">Chat</button>
        <button data-code="Space">Jump</button>
        <button data-code="KeyE">Use</button>
        <button data-code="KeyQ">Attack</button>
        <button data-code="KeyC">Down</button>
      </div>
      <nav id="touchBar" aria-label="Game shortcuts">
        <button data-for="lBag"><span aria-hidden="true">🎒</span>Bag</button>
        <button data-for="lMoves"><span aria-hidden="true">💃</span>Moves</button>
        <button data-for="lMap"><span aria-hidden="true">🗺️</span>Map</button>
        <button data-for="lOnline"><span aria-hidden="true">🌐</span>Online</button>
        <button id="touchMore" aria-haspopup="dialog" aria-controls="touchMenu"><span aria-hidden="true">•••</span>More</button>
      </nav>`;
    const menu = document.createElement('dialog');
    menu.id = 'touchMenu';
    menu.setAttribute('aria-labelledby', 'touchHeading');
    menu.innerHTML = `<header><h2 id="touchHeading">More actions</h2>
        <button type="button" aria-label="Close" autofocus>✕</button></header>
      <div id="touchReading" hidden>
        <button id="touchJournal">Open journal</button>
        <div id="touchStories"></div>
      </div>
      <div id="touchList"></div>
      <p>Drag the left stick to walk or turn. Push forward twice and hold to run. Swipe the scene to look around.</p>
      <p>Tap Use to talk or interact. In combat, hold Attack to charge and swipe across your spells to see more.</p>`;
    document.body.append(pad, menu);
    const stick = get('movePad');
    const bar = get('touchBar');
    const held = new Map();
    const physical = new Set();
    const typing = () => document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
    const active = () => !menu.open && pad.getClientRects().length && !typing();
    const owns = code => [...held.values()].some(keys => keys.includes(code));
    function send(code, down) {
      const key = code === 'Enter' ? code : code === 'Space' ? ' ' : code.slice(3).toLowerCase();
      window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup',
        { code, key, bubbles: true, cancelable: true }));
    }
    function change(id, next) {
      const old = held.get(id) || [];
      held.set(id, next);
      for (const code of old) if (!owns(code) && !physical.has(code)) send(code, false);
      for (const code of next) if (!old.includes(code) && !physical.has(code)) send(code, true);
    }
    // A hardware key and the stick can both hold the same direction.
    addEventListener('keydown', e => { if (e.isTrusted && !typing()) physical.add(e.code); }, true);
    addEventListener('keyup', e => {
      if (e.isTrusted && physical.delete(e.code) && owns(e.code))
        queueMicrotask(() => { if (owns(e.code) && active()) send(e.code, true); });
    }, true);

    let moving = null;
    function move(e) {
      if (moving !== e.pointerId) return;
      const r = stick.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      const scale = Math.min(1, r.width * .31 / Math.max(1, Math.hypot(x,y)));
      stick.firstElementChild.style.transform = `translate(${x*scale}px,${y*scale}px)`;
      const keys = [];
      if (Math.abs(x) > Math.max(9, Math.abs(y)*.41)) keys.push(x < 0 ? 'KeyA' : 'KeyD');
      if (Math.abs(y) > Math.max(9, Math.abs(x)*.41)) keys.push(y < 0 ? 'KeyW' : 'KeyS');
      change(moving, keys);
    }
    function release(id) {
      if (!held.has(id)) return;
      if (moving === id) {
        moving = null;
        stick.firstElementChild.style.transform = '';
      }
      change(id, []);
      held.delete(id);
    }
    function reset() { for (const id of [...held.keys()]) release(id); }
    function press(id, code) {
      if (document.activeElement?.matches('button')) document.activeElement.blur();
      change(id, [code]);
      // Focus within the original gesture so iOS may show the keyboard.
      if (code === 'Enter') document.querySelector('#pc.typing #pcIn')?.focus();
    }
    pad.onpointerdown = e => {
      const target = e.target.closest('[data-code],#movePad');
      if (!target || !active() || e.button !== 0) return;
      e.preventDefault();
      if (target === stick && moving !== null) return;
      target.setPointerCapture(e.pointerId);
      if (target === stick) {
        moving = e.pointerId;
        move(e);
      } else press(e.pointerId, target.dataset.code);
    };
    // VoiceOver and keyboard activation can generate a click without a pointer.
    get('touchActions').onclick = e => {
      const key = e.target.closest('[data-code]');
      if (e.detail === 0 && key && active()) { press('tap', key.dataset.code); release('tap'); }
    };
    stick.onpointermove = move;
    for (const type of ['pointerup','pointercancel','lostpointercapture'])
      pad.addEventListener(type, e => release(e.pointerId));
    for (const type of ['blur','pagehide','visibilitychange','resize'])
      addEventListener(type, () => { physical.clear(); reset(); });
    document.addEventListener('focusin', () => { if (typing()) reset(); });

    // Forward to the existing controls, including buttons added as the game
    // progresses. Read their current state whenever More opens.
    const shortcuts = [...bar.querySelectorAll('[data-for]')];
    const primary = new Set(shortcuts.map(b => b.dataset.for));
    const syncBar = () => {
      for (const b of shortcuts) {
        const src = get(b.dataset.for);
        b.disabled = !src || src.disabled || src.hidden;
        if (src && b.dataset.for === 'lOnline') {
          b.title = src.title;
          b.classList.toggle('online', src.classList.contains('olHas'));
        }
      }
      get('touchMore').classList.toggle('reward', !!get('lAch')?.classList.contains('has'));
    };
    for (const b of shortcuts) b.onclick = () => { reset(); get(b.dataset.for)?.click(); };
    const extraLabels = {lFam:'Familiar', lAch:'Trophies', lBook:'Collection', lSkills:'Skills',
      lClaude:'Claude', lSleep:'Sleep', lProxy:'Proxy', lRep:'Reputation'};
    // Several tutorials can fire together during the first two seconds.
    // Keep each one until it can be read, without intercepting movement or
    // marking any quest mail as read. Never mix games or persist chat text.
    const updates = get('touchUpdates');
    const reading = get('touchReading');
    const stories = get('touchStories');
    const notices = new Map();
    let currentLife = window.game.G?.life;
    let unread = 0;
    function updateChip() {
      updates.textContent = unread ? 'Tips & mail · ' + unread : 'Journal';
      updates.classList.toggle('new', unread > 0);
    }
    function checkSave() {
      const life = window.game.G?.life;
      if (life === currentLife) return;
      currentLife = life;
      notices.clear();
      stories.replaceChildren();
      unread = 0;
      updateChip();
    }
    function article(title, text) {
      const entry = document.createElement('article');
      const h = document.createElement('h3');
      const p = document.createElement('p');
      h.textContent = title;
      p.textContent = text;
      entry.append(h, p);
      stories.append(entry);
    }
    function renderStories() {
      stories.replaceChildren();
      for (const [title, text] of [...notices].reverse()) article(title, text);
      const goals = [...document.querySelectorAll('#goals.on > div span')];
      if (goals.length) article('Current goals', goals.map(g => g.textContent.replace(/ \(press J\)/gi, '').replace(/ \(J\)/g, '')).join('\n'));
    }
    window.game.touchNotice = (head, message) => {
      let title, text = String(message);
      if (head === null) {
        const letter = text.match(/^📬 A letter from (.+?) is in your mailbox by the front door: "(.+)"\./);
        if (!letter) return false;
        title = 'Mail · ' + letter[2];
        text = letter[1] + ' left you a letter in the mailbox by the front door. Open your journal and tap Quests to find it.';
      } else if (head === 'WHAT YOU WEAR') title = 'What you wear';
      else if (head === 'HOME') {
        title = 'Welcome home';
        text = text.replace('press E to use them. B opens your bag.', 'tap Use. Tap Bag to see your items.');
      } else if (head === 'ACHIEVEMENTS') {
        title = 'Achievements';
        text = text.replace('(press J, or the cup at the top)', '(tap More, then Trophies)');
      } else return false;
      checkSave();
      const fresh = !notices.has(title);
      notices.set(title, text);
      if (menu.open && !reading.hidden) renderStories();
      else if (fresh) { unread++; updateChip(); }
      return true;
    };
    function openJournal() {
      reset();
      if (menu.open) menu.close();
      press('journal', 'KeyJ');
      release('journal');
    }
    function showInbox() {
      reset();
      checkSave();
      renderStories();
      unread = 0;
      updateChip();
      get('touchHeading').textContent = 'Tips & mail';
      reading.hidden = false;
      menu.showModal();
      menu.scrollTop = 0;
    }
    updates.onclick = () => unread ? showInbox() : openJournal();
    get('touchJournal').onclick = openJournal;
    function showMore() {
      reset();
      checkSave();
      reading.hidden = true;
      get('touchHeading').textContent = 'More actions';
      const list = get('touchList');
      list.replaceChildren();
      function item(label, run, disabled = false) {
        const button = document.createElement('button');
        button.textContent = label;
        button.disabled = disabled;
        button.onclick = () => { menu.close(); run(); };
        list.append(button);
      }
      for (const src of document.querySelectorAll('#lhud button')) {
        if (primary.has(src.id) || src.id === 'uixKeyBtn' || src.hidden || src.style.display === 'none') continue;
        const label = extraLabels[src.id] || src.dataset.lbl || src.textContent.trim() || src.title;
        item(label, () => src.click(), src.disabled);
      }
      const keyAction = (label,code) => item(label, () => { press('shortcut', code); release('shortcut'); });
      item('Journal', openJournal);
      if (notices.size) item('Tips & mail', showInbox);
      if (window.Chapel?.flying?.()) {
        keyAction('Land', 'KeyF');
        keyAction('Twirl', 'KeyR');
      } else keyAction('Bike', 'KeyR');
      if (get('keys')?.textContent.includes('transform')) keyAction('Transform', 'KeyT');
      item('Settings', () => window.game.panel('set'));
      menu.showModal();
      menu.scrollTop = 0;
    }
    get('touchMore').onclick = showMore;
    menu.querySelector('header button').onclick = () => menu.close();
    menu.addEventListener('click', e => {
      if (e.target !== menu) return;
      const r = menu.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) menu.close();
    });
    whenAdded('lhud', hud => {
      new MutationObserver(syncBar).observe(hud, {childList:true,subtree:true,
        attributes:true,attributeFilter:['class','title','disabled','hidden']});
      syncBar();
    });

    // Chat is created on first use. Route Send/Close through the input's
    // existing handlers, keeping the field focused while tapping a button.
    function setupChat() {
      const input = get('pcIn');
      if (!input || get('touchSend')) return;
      input.enterKeyHint = 'send';
      input.setAttribute('aria-label','Chat message');
      for (const [id,key,label] of [['touchSend','Enter','Send'],['touchClose','Escape','Close chat']]) {
        const b = document.createElement('button');
        b.id = id;
        b.textContent = key === 'Enter' ? label : '✕';
        b.setAttribute('aria-label',label);
        b.onpointerdown = e => e.preventDefault();
        b.onclick = () => input.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}));
        input.parentElement.append(b);
      }
      // Additional chat tools are inserted lazily by the game.
      const tools = document.createElement('div');
      tools.className = 'touchTools';
      const row = input.parentElement;
      row.append(tools);
      const groupTools = () => {
        for (const child of [...row.children]) {
          if (child.tagName === 'BUTTON' && child.id !== 'touchSend' && child.id !== 'touchClose') tools.append(child);
        }
      };
      groupTools();
      new MutationObserver(groupTools).observe(row, {childList:true});
      observer.observe(get('pc'), {attributes:true,attributeFilter:['class']});
    }
    const syncActions = () => {
      const flying = !!get('flyHud')?.classList.contains('on');
      const combat = document.body.classList.contains('armed');
      const jump = pad.querySelector('[data-code=Space]');
      const use = pad.querySelector('[data-code=KeyE]');
      const label = flying ? 'Up' : combat ? 'Dodge' : window.game?.G?.life?.wings ? 'Fly' : 'Jump';
      if (jump.textContent !== label) jump.textContent = label;
      if (use.textContent !== (flying ? 'Roll' : 'Use')) use.textContent = flying ? 'Roll' : 'Use';
      pad.classList.toggle('inFlight', flying);
    };
    new MutationObserver(syncActions).observe(get('keys'), {childList:true});
    const sync = () => {
      checkSave();
      syncActions();
      if (menu.open && (!document.body.classList.contains('room') || document.querySelector('#lp.on,#panel.on,#pc.typing'))) menu.close();
      if (held.size && !active()) reset();
    };
    const observer = new MutationObserver(sync);
    for (const el of document.querySelectorAll('body,#lp,#panel,#cook,#draw'))
      observer.observe(el, {attributes:true,attributeFilter:['class']});
    // These panels are created on demand, possibly after the first room opens.
    function whenAdded(id, init) {
      if (get(id)) return init(get(id));
      const watcher = new MutationObserver(() => {
        if (!get(id)) return;
        watcher.disconnect();
        init(get(id));
        sync();
      });
      watcher.observe(document.body, {childList:true});
    }
    whenAdded('pcIn', setupChat);
    whenAdded('flyHud', el => new MutationObserver(syncActions).observe(el, {attributes:true,attributeFilter:['class']}));
    sync();
    get('cType').placeholder = 'Type a message…';
    get('cType').enterKeyHint = 'send';
    get('say').enterKeyHint = 'send';

    // Safari can pan the visual viewport instead of resizing the layout box.
    // Only shift the text UI, never resize the 3D canvas on keyboard events.
    const vv = window.visualViewport;
    function fitKeyboard() {
      if (!vv || vv.scale !== 1 || !typing()) {
        root.style.removeProperty('--visible-h');
        root.style.removeProperty('--visible-y');
        return;
      }
      root.style.setProperty('--visible-h', vv.height + 'px');
      root.style.setProperty('--visible-y', vv.offsetTop + 'px');
    }
    for (const type of ['resize','scroll']) vv?.addEventListener(type, fitKeyboard);
    for (const type of ['focusin','focusout']) document.addEventListener(type, () => requestAnimationFrame(fitKeyboard));

    // A swipe scrolls the spell tray. Only a completed tap casts a spell.
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && e.target.closest('#fSp .s')) e.stopPropagation();
    }, true);
    document.addEventListener('click', e => {
      const slot = e.target.closest('#fSp .s');
      if (slot && (e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents || !('pointerType' in e)))
        slot.onpointerdown?.(e);
    }, true);
  }
})();
