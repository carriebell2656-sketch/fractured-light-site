// Website only. The existing Satan actor owns all in-world actions and rewards.
(() => {
  'use strict'
  const d = window.Life?.debug, net = window.__mpRoom
  if (!d?.OL || !net?.presence || !window.FLSeatChannel) return
  const room = d.OL, actor = d.STN, turn = d.STP
  const pace = 90000, byId = id => document.getElementById('fls-'+id)
  let session = null, lastTurn = -Infinity, note = '', busy = false
  const valid = () => room.rt && !room.ro && /^[0-9a-f]{20}$/i.test(room.rk)
    && d.olTag(room.rk) === room.rt && !room.dir.some(r => r.rt === room.rt && r.k)
  function display() {
    const info = byId('info')
    if (!info) return
    const text = note || (valid() ? 'Ready to connect in this room.' : 'Join your unlisted room with its 20-character code below.')
    if (info.textContent !== text) info.textContent = text
    byId('play').disabled = !!session || !valid()
    byId('pause').hidden = !session
    byId('job').hidden = !session?.online
  }
  function mount() {
    const row = document.getElementById('olName')?.closest('.olMe')
    if (!row || byId('panel')) return
    const section = document.createElement('section')
    section.id = 'fls-panel'
    section.style.cssText = 'padding:12px 14px;margin:12px 0;border:1px solid #aa91cc;border-radius:14px;background:#231930;color:#fff5ff'
    section.innerHTML = '<b>✦ SATAN · PRIVATE PLAY</b><p id="fls-info" role="status"></p>'+
      '<p style="font-size:13px">Connect only with someone you trust. Anyone with this code can act as the helper. Game events and nearby chat go to the helper. Turns change this save.</p>'+
      '<button type="button" class="lb" id="fls-play">Play with Satan</button> '+
      '<button type="button" class="lb alt" id="fls-pause" hidden>Pause</button>'+
      '<form id="fls-job" hidden><label>Give Satan a job <input id="fls-task" maxlength="150" autocomplete="off" placeholder="Check your book"></label> <button class="lb alt">Give job</button></form>'
    row.after(section)
    byId('play').onclick = start
    byId('pause').onclick = () => stop('Paused. No further turns will start.')
    byId('job').onsubmit = e => {
      e.preventDefault()
      const input = byId('task'), task = input.value.trim()
      if (session?.online && task && valid() && d.sdxJobGive(task)) {
        input.value = ''
        session.request = null
        note = 'Job updated. Waiting for his next turn.'
        display()
      }
    }
    display()
  }
  function stop(reason) {
    const s = session
    session = null
    if (s) {
      if (turn.pend === s.guard) turn.pend = null
      if (s.owns) actor.reach = s.previous
      net.presence({fls:null}).catch(()=>{})
    }
    note = reason
    display()
  }
  async function start() {
    if (session || !valid()) return
    if (G.set.online===false) {note='Turn on multiplayer first.';display();return}
    if (!crypto.subtle) {note = 'A secure website connection is required.';display();return}
    const s = session = {tag:room.rt, previous:actor.reach,guard:{at:Date.now()},since:Date.now()}
    note = 'Connecting to the private helper…'
    display()
    try {
      s.link = await FLSeatChannel(room.rk, s.tag)
      if (s!==session) return
      s.id = s.link.id()
      await send(s,'hello')
    } catch { if (s===session) stop('Unable to connect. Try again.') }
  }
  async function send(s,type,data={}) {
    // Reserve space for the site's normal presence in the 4,000-character relay frame.
    const seal = () => s.link.seal({type,host:s.id,...data})
    let packet = await seal()
    if (type==='turn' && packet.length>1750) {
      const w=data.world
      w.surroundings=''
      w.activities=w.activities.slice(0,2).map(a=>a.slice(0,60))
      w.heard=w.heard.slice(-1)
      w.bag=w.bag.slice(0,90)
      w.book=w.book.slice(0,100)
      w.basketballTargets=w.basketballTargets.slice(0,5)
      w.rewards=w.rewards.slice(0,6)
      w.turn=w.turn.slice(0,220)
      packet=await seal()
      if (packet.length>1750) {
        w.heard=[]
        w.activities=[]
        w.turn='Choose one legal game action or stay.'
        w.book=w.book.slice(0,48)
        packet=await seal()
      }
    }
    if (packet.length>1750) throw Error('Message does not fit')
    if (s!==session || room.rt!==s.tag || !valid()) return
    s.sent = Date.now()
    await net.presence({fls:packet})
  }
  function available(s) {
    return s===session && valid() && room.rt===s.tag && net.state().on && !document.hidden &&
      typeof mode!=='undefined' && mode==='room' && actor.on && Chapel.has('satan') &&
      !document.body.classList.contains('asleep') && !document.querySelector('#stnIn') &&
      (!turn.pend || turn.pend===s.guard) && !(turn.restUntil>Date.now()) &&
      !(turn.act && !turn.act.done && !['follow','followk'].includes(turn.act.k) && Date.now()-turn.act.t0<200000)
  }
  function snapshot() {
    let job = d.SDX.job
    if (job && (Date.now()-job.at>900000 || job.turns>=8)) job=d.SDX.job=null
    const heard = turn.heard.slice(-4).map(a=>[String(a.who).slice(0,24),String(a.t).slice(0,150)])
    const who = d.bsBodyOf('satan')
    const targets = Object.keys(Chapel.debug.actors).filter(k=>{
      const p=d.bsBodyOf(k)
      return p && who && d.sdxBallWho(k)===k && Math.hypot(p.x-who.x,p.z-who.z)<=90
    })
    return {turn:d.stpTurnText('seat'), job:job?.t || null, heard,
      bag:d.stqBagText(10), book:d.aibkText('satan').slice(0,400),
      rewards:d.aibkL('satan').wait.map(r=>r.c), basketballTargets:targets,
      activities:d.aiwOffers('satan').acts.slice(0,5), surroundings:d.sdxWords().slice(0,450)}
  }
  function apply(s,m) {
    const req = s.request
    if (!req || req.id!==m.id || req.peer!==m.peer) return
    s.request = null
    if (!available(s) || performance.now()-lastTurn<pace || Date.now()-req.at>70000 ||
        req.job!==d.SDX.job || turn.heard.length || typeof m.reply!=='string') return
    const match = /^DO: ([a-z0-9][a-z0-9 .,'’-]{0,99})\r?\nSAY: ([^\r\n<>]{1,200})$/i.exec(m.reply.trim())
    if (!match || /\b(then|also|plus)\b/i.test(match[1])) return
    const act = d.stpAct(match[1],true)
    if (!act || act.plain || !/^(stay|walk|explore|come|follow|followk|talk|door|home|out|emote|emoteat|ball|book|claim|fish|ride|unride|garden|chore|pet|game|pick|give|buy|cook|five)$/.test(act.k)) return
    if (act.k==='ball') {
      const a=d.bsBodyOf('satan'), b=act.who && d.bsBodyOf(act.who)
      if (!a || !b || act.n!==1 || !req.targets.includes(act.who) || Math.hypot(a.x-b.x,a.z-b.z)>90) return
    }
    if (act.k==='cook' && !d.stwCooks('satan').some(r=>r[0]===act.it)) return
    lastTurn = performance.now()
    if (req.job) req.job.turns++
    try { d.stpGot({kind:'turn',mind:true,tag:'seat'},m.reply.trim()) }
    finally { if (session===s) turn.pend=s.guard }
  }
  async function step(s) {
    if (G.set.online===false || !valid() || room.rt!==s.tag || !net.state().on) return stop('Disconnected. Rejoin privately to resume.')
    const here = room.lobbyList.filter(x=>!x.sameTab && x.presence?.rt===s.tag && x.presence.in===1)
    if (here.length>1 || here.some(x=>x.presence.ro)) return stop('Paused because the room changed.')
    const p=here[0]?.presence
    if (s.online && (!p || Date.now()-s.seen>65000)) return stop('Helper offline. Press Play to reconnect.')
    if (s.online && turn.pend && turn.pend!==s.guard) return stop('Another controller is active.')
    if (p?.fls && p.fls!==s.packet) {
      s.packet=p.fls
      const msg=await s.link.read(p.fls)
      if (session!==s) return
      if (msg?.host===s.id && msg.peer && ['ready','reply'].includes(msg.type)) {
        if (s.peer && s.peer!==msg.peer) return stop('Helper changed. Reconnect to continue.')
        s.peer=msg.peer;s.seen=msg.at;s.online=true
        if (msg.type==='reply') apply(s,msg)
      }
    }
    if (!s.online) {
      if (Date.now()-s.since>65000) return stop('No verified helper answered. Check the helper and relay.')
      if (Date.now()-s.sent>16000) await send(s,'hello')
      return
    }
    if (!s.owns && (turn.pend || actor.reach===true)) return stop('Another player controller is active.')
    s.owns=true
    actor.reach=true
    s.guard.at=Date.now()
    turn.pend=s.guard
    if (s.request && Date.now()-s.request.at>70000) s.request=null
    const remaining=Math.ceil((pace-(performance.now()-Math.max(lastTurn,s.asked??-Infinity)))/1000)
    note='Satan online · '+(s.request?'thinking':remaining>0?'next turn in '+remaining+'s':'waiting for the game')
    if (!s.request && remaining<=0 && available(s)) {
      const world=snapshot()
      const id=s.link.id()
      s.request={id,at:Date.now(),job:d.SDX.job,targets:world.basketballTargets,peer:s.peer}
      s.asked=performance.now()
      await send(s,'turn',{peer:s.peer,id,world})
    } else if (!s.request && Date.now()-s.sent>18000) await send(s,'hello')
  }
  setInterval(async()=>{
    mount();display()
    if (!session?.id || busy) return
    busy=true
    try {await step(session)} catch {stop('Paused after a connection or game error.')}
    finally {busy=false;display()}
  },750)
  document.addEventListener('visibilitychange',()=>{if(document.hidden && session?.request)session.request=null})
  window.addEventListener('pagehide',()=>{if(session)stop('Paused.')})
})()
