// Voice is opt-in per room. The meeting place only forwards encrypted WebRTC
// descriptions. Audio runs directly between the browsers that joined voice.
(() => {
  "use strict";
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const base64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  const code = () => base64(random(9));
  const supported = () => !!(window.isSecureContext && window.RTCPeerConnection &&
    navigator.mediaDevices?.getUserMedia && window.crypto?.subtle);
  const validID = s => typeof s === 'string' && /^[a-zA-Z0-9+/]{12}$/.test(s);
  const keyOpts = {name:'ECDH', namedCurve:'P-256'};
  const cipher = {name:'AES-GCM', length:256};
  async function derive(pair, pub) {
    const key = await crypto.subtle.importKey('raw', bytes(pub), keyOpts, false, []);
    return crypto.subtle.deriveKey({name:'ECDH', public:key}, pair.privateKey, cipher, false, ['encrypt','decrypt']);
  }
  async function seal(key, sdp) {
    const iv = random(12), data = new TextEncoder().encode(sdp);
    const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv}, key, data);
    return base64(iv) + base64(encrypted);
  }
  async function unseal(key, data) {
    const iv = bytes(data.slice(0,16));
    return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, bytes(data.slice(16))));
  }
  function create({room,online,peers,muted,notify}) {
    let session = null, pending = null, status = '', held = '', dock = null, talk = null, line = null;
    const links = new Map();
    function update() {
      const label = document.getElementById('flVoiceJoin');
      if (label) {
        label.disabled = !!pending || !supported() || !online();
        label.textContent = session ? 'LEAVE VOICE' : pending ? 'JOINING…' : 'JOIN VOICE';
      }
      const note = document.getElementById('flVoiceNote');
      const count = [...links.values()].filter(l => l.pc.connectionState==='connected' || l.pc.iceConnectionState==='completed' || l.pc.iceConnectionState==='connected').length;
      const text = status || (count ? count+' connected' : links.size ? 'Connecting…' : 'Waiting for others');
      if (note) note.textContent = !supported() ? 'Voice needs a secure browser with microphone access.' :
        !online() ? 'Connect to multiplayer first.' : session ? text : status || 'Microphone off';
      if (dock) {
        dock.hidden = !session;
        talk.textContent = held ? '● Talking' : 'Hold to talk · U';
        talk.setAttribute('aria-pressed', String(!!held));
        talk.style.background = held ? '#a4235a' : '#432443';
        line.textContent = text;
      }
    }
    function release(source) {
      if (source && source !== held) return;
      if (session) for (const t of session.stream.getAudioTracks()) t.enabled = false;
      held = '';
      update();
    }
    function press(source) {
      if (!session || pending || held || !online() || document.hidden || session.room !== room()) return;
      held = source;
      for (const t of session.stream.getAudioTracks()) t.enabled = true;
      for (const l of links.values()) if (l.audio.srcObject) play(l);
      update();
    }
    function makeDock() {
      if (dock) return;
      dock = document.createElement('div');
      dock.id = 'flVoiceDock';
      dock.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(104px + env(safe-area-inset-bottom));z-index:2500;background:#25122df2;color:#ffe5f5;border:1px solid #d995be;border-radius:18px;padding:5px 7px;font:600 12px system-ui;text-align:center;pointer-events:auto';
      dock.innerHTML = '<button type="button" style="font:inherit;color:white;padding:11px;border:0;border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none">Hold to talk · U</button><button type="button" aria-label="Leave voice" style="color:#ffc6df;background:none;border:0;font-size:19px;padding:6px">×</button><div style="margin:3px;max-width:170px" aria-live="polite"></div>';
      talk = dock.firstElementChild;
      line = dock.lastElementChild;
      talk.nextElementSibling.onclick = leave;
      talk.onpointerdown = e => {
        e.preventDefault();
        if (e.button!==0 || !e.isPrimary) return;
        talk.setPointerCapture(e.pointerId);
        press('p'+e.pointerId);
      };
      talk.onlostpointercapture = talk.onpointercancel = talk.onpointerup = e => release('p'+e.pointerId);
      talk.oncontextmenu = e => e.preventDefault();
      for (const event of ['pointerdown','pointerup','touchstart','touchend','click']) dock.addEventListener(event,e=>e.stopPropagation());
      document.body.appendChild(dock);
    }
    function remove(l) {
      if (links.get(l.id)!==l) return;
      links.delete(l.id);
      l.pc.ontrack = l.pc.onconnectionstatechange = l.pc.oniceconnectionstatechange = null;
      l.pc.close();
      l.audio.pause();
      l.audio.srcObject = null;
      l.audio.remove();
      update();
    }
    function leave() {
      pending = null;
      release();
      const old = session;
      session = null;
      if (old) for (const t of old.stream.getTracks()) {t.onended=null; t.stop()}
      for (const l of links.values()) remove(l);
      status = '';
      update();
    }
    async function join() {
      if (pending || session || !supported() || !online()) return;
      const request = pending = {room:room()};
      status = '';
      update();
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
        for (const t of stream.getTracks()) t.enabled = false;
        const pair = await crypto.subtle.generateKey(keyOpts,false,['deriveKey']);
        const pub = base64(await crypto.subtle.exportKey('raw',pair.publicKey));
        if (pending!==request || !online() || request.room!==room() || document.hidden) {
          stream.getTracks().forEach(t=>t.stop());
          return;
        }
        makeDock();
        session = {room:room(),id:code(),pair,pub,stream,turn:0};
        for (const t of stream.getTracks()) t.onended = leave;
        notify('Voice joined. Hold U or the talk button to speak.');
      } catch {
        stream?.getTracks().forEach(t=>t.stop());
        if (pending===request) status = 'Could not join. Check microphone permissions.';
      } finally {
        if (pending===request) pending = null;
        update();
      }
    }
    function play(l) {
      l.audio.play().then(()=>{if(status==='Tap to hear voice'){status='';update()}}).catch(()=>{
        if (links.get(l.id)===l) {status='Tap to hear voice'; update()}
      });
    }
    async function describe(l, type) {
      const pc = l.pc;
      await pc.setLocalDescription(type==='offer' ? await pc.createOffer() : await pc.createAnswer());
      if (pc.iceGatheringState!=='complete') await new Promise(resolve=>{
        const finish = () => { clearTimeout(timer); pc.onicegatheringstatechange=null; resolve() };
        const timer = setTimeout(finish,3500);
        pc.onicegatheringstatechange=()=>{ if(pc.iceGatheringState==='complete') finish() };
      });
      if (links.get(l.id)!==l) return;
      const data = await seal(await l.key,pc.localDescription.sdp);
      if (data.length>8192) throw Error('Voice description too long');
      l.out = data.match(/.{1,720}/g);
      l.part = 0;
    }
    function failed(l) {
      if (links.get(l.id)!==l) return;
      l.failed = true;
      status = 'Voice link failed. Rejoin to retry.';
      update();
    }
    function connect(s, p, info) {
      const pc = new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}],bundlePolicy:'max-bundle'});
      const audio = document.createElement('audio');
      audio.autoplay = true;
      audio.setAttribute('playsinline','');
      const l = {id:p.id,pc,audio,remote:info.i,pub:info.k,caller:s.id<info.i,
        inbox:[],started:Date.now(),key:derive(s.pair,info.k)};
      links.set(p.id,l);
      l.key.catch(()=>failed(l));
      pc.ontrack = e => {
        if (links.get(l.id)!==l || muted(p.id) || e.track.kind!=='audio') return;
        audio.srcObject = e.streams[0] || new MediaStream([e.track]);
        play(l);
      };
      pc.onconnectionstatechange=pc.oniceconnectionstatechange=()=>{
        if (pc.connectionState==='failed' || pc.iceConnectionState==='failed') failed(l);
        if (pc.connectionState==='connected' || pc.iceConnectionState==='connected' || pc.iceConnectionState==='completed') {
          l.connected=true;
          l.out=null;
        }
        update();
      };
      for (const t of s.stream.getAudioTracks()) pc.addTrack(t,s.stream);
      if (l.caller) describe(l,'offer').catch(()=>failed(l));
      return l;
    }
    async function receive(l, f, s) {
      if (l.done || l.failed || !Array.isArray(f) || f.length!==4 || f[0]!==s.id) return;
      const [,part,total,data] = f;
      if (!Number.isInteger(part) || !Number.isInteger(total) || part<0 || total<1 || total>12 || part>=total ||
          typeof data!=='string' || data.length>720 || total!== (l.total || total)) return;
      l.total = total;
      l.inbox[part]=data;
      if (l.inbox.filter(Boolean).length!==total) return;
      l.done = true;
      const sdp = await unseal(await l.key,l.inbox.join(''));
      if (links.get(l.id)!==l || !/^v=0/m.test(sdp) || !/^m=audio /m.test(sdp) || /^m=(?!audio )/m.test(sdp)) return;
      await l.pc.setRemoteDescription({type:l.caller?'answer':'offer',sdp});
      if (!l.caller) await describe(l,'answer');
      else l.out=null;
    }
    function sync() {
      if (!online() || (session || pending)?.room!==room()) {
        if (session || pending) leave();
        return null;
      }
      const s = session;
      if (!s) return null;
      const players=peers(), blocked=players.filter(p=>muted(p.id)&&validID(p.info?.i)).map(p=>p.info.i).slice(0,24);
      const candidates = players.filter(p=>!muted(p.id) && !(Array.isArray(p.info?.x)&&p.info.x.includes(s.id)) && validID(p.info?.i) && p.info.i!==s.id &&
        typeof p.info.k==='string' && /^[a-zA-Z0-9+/]{87}=$/.test(p.info.k));
      for (const l of links.values()) {
        if (!candidates.some(p=>p.id===l.id && p.info.i===l.remote && p.info.k===l.pub)) remove(l);
      }
      for (const p of candidates) {
        if (!links.has(p.id) && links.size>=6) continue;
        try {
          const l = links.get(p.id) || connect(s,p,p.info);
          if (!l.connected && !l.failed && Date.now()-l.started>45000) failed(l);
          receive(l,p.info.f,s).catch(()=>failed(l));
        } catch {status='Voice unavailable on this network.'}
      }
      const sending = [...links.values()].filter(l=>l.out && !l.failed && !l.connected);
      const l = sending.length ? sending[s.turn++%sending.length] : null;
      let f;
      if (l) {
        const part = l.part++%l.out.length;
        f = [l.remote,part,l.out.length,l.out[part]];
      }
      return {i:s.id,k:s.pub,f,t:held?1:0,x:blocked.length?blocked:undefined};
    }
    function bind() {
      const button=document.getElementById('flVoiceJoin');
      if (button) button.onclick=()=>session?leave():join();
      update();
    }
    addEventListener('keydown',e=>{
      if (session && e.code==='KeyU' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
          !e.target?.closest?.('input,select,textarea,[contenteditable=true]')) {
        e.preventDefault();press('key');
      }
    },true);
    addEventListener('keyup',e=>{if(e.code==='KeyU')release('key')},true);
    addEventListener('pointerdown',()=>{if(status==='Tap to hear voice')for(const l of links.values())if(l.audio.srcObject)play(l)},true);
    addEventListener('blur',()=>release());
    addEventListener('visibilitychange',()=>{if(document.hidden)release()});
    addEventListener('pagehide',leave);
    return {sync,bind,leave};
  }
  window.FLRoomVoice = {create};
})();
