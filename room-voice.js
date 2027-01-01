// Room push-to-talk. Each IMA ADPCM frame starts with a fresh predictor, so
// losing a packet never corrupts the following speech. Mono, 8 kHz, 100 ms.
(() => {
 "use strict";
 const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
 const change=[-1,-1,-1,-1,2,4,6,8];
 function codec(source,encode){
  const out=encode?new Uint8Array(400):new Float32Array(800);
  let index=32,value=0;
  for(let i=0;i<800;i++){
   const step=steps[index];
   let nibble;
   if(encode){
    const diff=source[i]*32767-value;
    nibble=(diff<0?8:0)|Math.min(7,Math.floor(4*Math.abs(diff)/step));
    out[i>>1]|=nibble<<((i&1)*4);
   }else nibble=(source[i>>1]>>((i&1)*4))&15;
   const delta=(step>>3)+(nibble&4?step:0)+(nibble&2?step>>1:0)+(nibble&1?step>>2:0);
   value=Math.min(32767,Math.max(-32768,value+(nibble&8?-delta:delta)));
   index=Math.min(88,Math.max(0,index+change[nibble&7]));
   if(!encode)out[i]=value/32768;
  }
  return out;
 }
 if(typeof AudioWorkletProcessor!=="undefined"){
  class RoomMic extends AudioWorkletProcessor {
   constructor(){
    super();
    this.samples=new Float32Array(800);
    this.port.onmessage=e=>{
     this.token=e.data;
     this.offset=this.count=this.sum=this.phase=0;
    };
   }
   process(inputs){
    const input=inputs[0]?.[0];
    if(!input||!this.token)return true;
    for(const sample of input){
     this.sum+=sample;this.count++;this.phase+=8000;
     if(this.phase>=sampleRate){
      this.phase-=sampleRate;
      this.samples[this.offset++]=this.sum/this.count;
      this.sum=this.count=0;
      if(this.offset===800){
       this.port.postMessage([this.token,codec(this.samples,true)]);
       this.offset=0;
      }
     }
    }
    return true;
   }
  }
  registerProcessor("fl-room-mic",RoomMic);
  return;
 }
 const script=document.currentScript?.src||"room-voice.js";
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const base64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const code=()=>base64(random(9));
 const idOK=s=>typeof s==="string"&&/^[a-zA-Z0-9+/]{12}$/.test(s);
 const keyOpts={name:"ECDH",namedCurve:"P-256"};
 const cipher={name:"AES-GCM",length:256};
 const supported=()=>!!(window.isSecureContext&&window.AudioWorkletNode&&window.AudioContext&&navigator.mediaDevices?.getUserMedia&&window.crypto?.subtle);
 async function derive(pair,pub){
  const key=await crypto.subtle.importKey("raw",bytes(pub),keyOpts,false,[]);
  return crypto.subtle.deriveKey({name:"ECDH",public:key},pair.privateKey,cipher,false,["encrypt","decrypt"]);
 }
 function spec(iv,context){return {name:"AES-GCM",iv,additionalData:new TextEncoder().encode(context)}}
 async function seal(key,data,context){
  const iv=random(12);
  return base64(iv)+base64(await crypto.subtle.encrypt(spec(iv,context),key,data));
 }
 async function open(key,s,context){
  return crypto.subtle.decrypt(spec(bytes(s.slice(0,16)),context),key,bytes(s.slice(16)));
 }
 function create({room,online,peers,muted,notify}){
  let session=null,pending=null,status="",held="",dock=null,talk=null,line=null;
  const links=new Map();
  function update(){
   const label=document.getElementById("flVoiceJoin");
   if(label){
    label.disabled=!!pending||!supported()||!online();
    label.textContent=session?"LEAVE VOICE":pending?"JOINING…":"JOIN VOICE";
   }
   const note=document.getElementById("flVoiceNote");
   const speaking=[...links.values()].filter(l=>l.until>Date.now()).map(l=>l.name);
   const text=status||(speaking.length?speaking.join(", "):links.size?links.size+" in voice with you":"Waiting for others");
   if(note)note.textContent=!supported()?"Voice needs a secure browser with microphone access.":!online()?"Voice needs a live multiplayer connection.":session?text:status||"Microphone off";
   if(dock){
    dock.hidden=!session;
    talk.textContent=held?"● Talking":"Hold to talk · U";
    talk.setAttribute("aria-pressed",String(!!held));
    talk.style.background=held?"#a4235a":"#432443";
    if(line.textContent!==text)line.textContent=text;
   }
  }
  function release(source){
   if(source&&source!==held)return;
   if(session){
    for(const t of session.stream.getAudioTracks())t.enabled=false;
    session.mic.port.postMessage(null);
    session.token=null;
   }
   held="";update();
  }
  function press(source){
   const s=session;
   if(!s||held||!online()||document.hidden||s.room!==room())return;
   held=source;
   s.ctx.resume().catch(()=>{});
   s.token=code();s.mic.port.postMessage(s.token);
   for(const t of s.stream.getAudioTracks())t.enabled=true;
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
  function remove(l){
   links.delete(l.id);
   for(const src of l.playing)try{src.stop()}catch{}
   l.playing.clear();
  }
  function stop(s){
   if(!s)return;
   for(const t of s.stream?.getTracks()||[]){t.onended=null;t.stop()}
   s.mic?.disconnect();
   if(s.ctx?.state!=="closed")s.ctx?.close().catch(()=>{});
  }
  function leave(){
   release();
   stop(pending);stop(session);
   pending=session=null;
   for(const l of links.values())remove(l);
   status="";update();
  }
  async function join(){
   if(pending||session||!online()||!supported())return;
   const s=pending={room:room(),id:code(),frames:[],seq:0};
   status="";update();
   try{
    s.ctx=new AudioContext({latencyHint:"interactive"});
    s.ctx.resume().catch(()=>{});
    s.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    for(const t of s.stream.getTracks())t.enabled=false;
    if(pending!==s){stop(s);return}
    await s.ctx.audioWorklet.addModule(script);
    s.pair=await crypto.subtle.generateKey(keyOpts,false,["deriveKey"]);
    s.pub=base64(await crypto.subtle.exportKey("raw",s.pair.publicKey));
    if(pending!==s||!online()||room()!==s.room||document.hidden){stop(s);return}
    s.mic=new AudioWorkletNode(s.ctx,"fl-room-mic",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});
    const source=s.ctx.createMediaStreamSource(s.stream);
    source.connect(s.mic);s.mic.connect(s.ctx.destination);
    s.mic.port.onmessage=e=>sendFrame(s,...e.data);
    makeDock();session=s;
    for(const t of s.stream.getTracks())t.onended=leave;
    notify("Voice joined. Hold U or the talk button to speak.");
   }catch{
    stop(s);
    if(pending===s)status="Could not join. Check microphone permissions.";
   }finally{if(pending===s)pending=null;update()}
  }
  // A new media key for every listener change. Only current, unmuted
  // participants get a copy, individually sealed with their session key.
  async function rotate(s){
   const group=s.group={id:code(),ready:false};
   s.frames=[];
   try{
    const raw=random(32);
    group.key=await crypto.subtle.importKey("raw",raw,cipher,false,["encrypt"]);
    group.keys=await Promise.all([...links.values()].map(async l=>
     [l.other,await seal(await l.key,raw,s.id+group.id+l.other)]));
    group.ready=true;
   }catch{if(session===s&&s.group===group){status="Voice link failed. Rejoin to retry.";update()}}
  }
  async function sendFrame(s,token,data){
   const group=s.group;
   if(session!==s||!token||s.token!==token||!held||!online()||s.room!==room()||!group?.ready||!links.size)return;
   const n=++s.seq;
   try{
    const packet=await seal(group.key,data,s.id+group.id+n);
    if(session!==s||group!==s.group)return;
    s.frames.push({n,packet,at:performance.now()});
    s.frames=s.frames.sort((a,b)=>a.n-b.n).slice(-4);
   }catch{release()}
  }
  function play(s,l,frame){
   if(s!==session||links.get(l.id)!==l||muted(l.id)||s.room!==room()||document.hidden)return;
   const ctx=s.ctx;
   if(ctx.state!=="running"){status="Tap to hear voice";update();return}
   const now=ctx.currentTime;
   if(l.next>now+.72)return;
   const buf=ctx.createBuffer(1,800,8000);
   buf.getChannelData(0).set(codec(new Uint8Array(frame),false));
   const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);
   l.playing.add(src);src.onended=()=>l.playing.delete(src);
   const at=l.next>now?l.next:now+.16;
   src.start(at);l.next=at+.1;l.until=Date.now()+(l.next-now)*1000;update();
  }
  async function receive(s,l,packet){
   if(!idOK(packet.g)||!Array.isArray(packet.f)||!Array.isArray(packet.r))return;
   const wrap=packet.r.slice(0,6).find(row=>Array.isArray(row)&&row[0]===s.id)?.[1];
   if(typeof wrap!=="string"||wrap.length!==80)return;
   if(l.group!==packet.g){
    const raw=await open(await l.key,wrap,l.other+packet.g+s.id);
    l.media=await crypto.subtle.importKey("raw",raw,cipher,false,["decrypt"]);
    l.group=packet.g;
   }
   for(const row of packet.f.slice(-4)){
    if(!Array.isArray(row))continue;
    const [n,body]=row;
    if(!Number.isSafeInteger(n)||n<=l.last||typeof body!=="string"||body.length!==572)continue;
    const data=await open(l.media,body,l.other+packet.g+n);
    if(data.byteLength===400){l.last=n;play(s,l,data)}
   }
  }
  function sync(){
   if(!online()||(session||pending)?.room!==room()){
    if(session||pending)leave();
    return null;
   }
   const s=session;if(!s)return null;
   const players=peers();
   const blocked=players.filter(p=>muted(p.id)&&idOK(p.info?.i)).map(p=>p.info.i).slice(0,24);
   const candidates=players.filter(p=>!muted(p.id)&&idOK(p.info?.i)&&p.info.i!==s.id&&
    !(Array.isArray(p.info.x)&&p.info.x.includes(s.id))&&typeof p.info.k==="string"&&/^[a-zA-Z0-9+/]{87}=$/.test(p.info.k)).slice(0,6);
   let changed=false;
   for(const l of links.values()){
    if(!candidates.some(p=>p.id===l.id&&p.info.i===l.other&&p.info.k===l.pub)){remove(l);changed=true}
   }
   for(const p of candidates){
    let l=links.get(p.id);
    if(!l){
     l={id:p.id,other:p.info.i,pub:p.info.k,name:p.name,playing:new Set(),key:derive(s.pair,p.info.k),next:0,last:0,queue:Promise.resolve()};
     l.key.catch(()=>{});links.set(p.id,l);changed=true;
    }
    if(p.info.g&&p.info.f&&l.packet!==p.info){
     l.packet=p.info;
     l.queue=l.queue.then(()=>receive(s,l,p.info)).catch(()=>{});
    }
   }
   if(changed)rotate(s);
   if(changed||links.size)update();
   const packet={i:s.id,k:s.pub,x:blocked.length?blocked:undefined};
   s.frames=s.frames.filter(f=>performance.now()-f.at<460);
   if(s.frames.length&&s.group?.ready){
    packet.g=s.group.id;packet.r=s.group.keys;packet.f=s.frames.map(f=>[f.n,f.packet]);
   }
   return packet;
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
    addEventListener('pointerdown',()=>{if(session&&session.ctx.state!=="running")session.ctx.resume().then(()=>{status="";update()}).catch(()=>{})},true);
    addEventListener('blur',()=>release());
    addEventListener('visibilitychange',()=>{if(document.hidden)release()});
    addEventListener('pagehide',leave);
    return {sync,bind,leave};
  }
  window.FLRoomVoice = {create};
})();
