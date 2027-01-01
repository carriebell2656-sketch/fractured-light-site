// The game listens for codes on window, including capture listeners for combat.
(() => {
  const touch = matchMedia('(any-pointer: coarse)');
  if (!touch.matches && !navigator.maxTouchPoints) return;

  const pad = document.createElement('div');
  pad.id = 'touchPad';
  pad.innerHTML = `
    <div id="movePad" aria-label="Drag to move"><i></i></div>
    <div id="touchActions">
      <button data-code="Enter">Chat</button>
      <button data-code="Space">Jump</button>
      <button data-code="KeyE">Use</button>
      <button data-code="KeyQ">Attack</button>
    </div>`;
  document.body.append(pad);
  const stick = pad.firstElementChild;
  const held = new Map();
  const physical = new Set();
  const typing = () => document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
  const active = () => pad.getClientRects().length && !typing();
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
  pad.onpointerdown = e => {
    const target = e.target.closest('button,#movePad');
    if (!target || !active() || e.button !== 0) return;
    e.preventDefault();
    if (target === stick && moving !== null) return;
    target.setPointerCapture(e.pointerId);
    if (target === stick) {
      moving = e.pointerId;
      move(e);
    } else {
      if (document.activeElement?.matches('button')) document.activeElement.blur();
      change(e.pointerId, [target.dataset.code]);
      // Focus during the gesture so mobile keyboards can open.
      if (target.dataset.code === 'Enter') document.querySelector('#pc.typing #pcIn')?.focus();
    }
  };
  stick.onpointermove = move;
  for (const type of ['pointerup','pointercancel','lostpointercapture'])
    pad.addEventListener(type, e => release(e.pointerId));
  for (const type of ['blur','pagehide','visibilitychange','resize'])
    addEventListener(type, () => { physical.clear(); reset(); });
  document.addEventListener('focusin', () => { if (typing()) reset(); });
  const sync = () => {
    pad.querySelector('[data-code=Space]').textContent =
      document.body.classList.contains('armed') ? 'Dodge' : 'Jump';
    if (!active()) reset();
  };
  const observer = new MutationObserver(sync);
  for (const el of document.querySelectorAll('body,#lp,#panel,#pc'))
    observer.observe(el, { attributes:true, attributeFilter:['class'] });
  sync();

  // The original spell buttons cast on pointerdown. Let a swipe scroll
  // the tray and invoke the existing handler only on a completed tap.
  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && e.target.closest('#fSp .s')) e.stopPropagation();
  }, true);
  document.addEventListener('click', e => {
    const slot = e.target.closest('#fSp .s');
    if (slot && (e.pointerType === "touch" || e.sourceCapabilities?.firesTouchEvents || !("pointerType" in e)))
      slot.onpointerdown?.(e);
  }, true);
})();
