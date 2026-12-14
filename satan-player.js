// Private play uses the game's own Luke seat or Satan's original actor.
(() => {
  'use strict'
  const d = window.Life?.debug, net = window.__mpRoom
  if (!d?.OL || !net?.presence || !window.FLSeatChannel) return
  const room = d.OL, actor = d.STN, turn = d.STP
  const byId = id => document.getElementById('fls-'+id)
  const chatStyle = "Adult game role: calm, quietly commanding, low and velvety, dry wit. Talk casually to Kitty. Short, direct replies. Playful teasing and light innuendo when welcome. No romance, pressure, explicit talk, grand speeches or metaphors. Silence is fine."
  const basicMoves = 'Moves: stay, follow Kitty, wave, explore, check my book, collect rewards.'
  let session = null, body='luke', note = '', busy = false
  const valid = () => room.rt && !room.ro && /^[0-9a-f]{20}$/i.test(room.rk)
    && d.olTag(room.rk) === room.rt && !room.dir.some(r => r.rt === room.rt && r.k)
  const normalize = text=>String(text).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  const keyOf=s=>s.luke?'claude':'satan'
  function catalog() {
    const moves=new Map(),clips=new Map()
    function put(id,label,group,clip='',kind='solo') {
      const m={id,label,group,clip,kind}
      moves.set(id,m)
      return m
    }
    function solo(label,clip,group='Gestures') {
      if(!clip || typeof clip!=='string')return
      const name=normalize(label)
      if(clips.has(clip)) {
        const m=clips.get(clip)
        if(!moves.has('emote '+name))moves.set('emote '+name,m)
        return
      }
      let id='emote '+(name||'custom '+(clips.size+1))
      if(moves.has(id)) {label=label+' ('+group+')';id+=' '+normalize(group)}
      while(moves.has(id))id+=' 2'
      clips.set(clip,put(id,label,group,clip))
    }
    for(const [name,v] of Object.entries(d.CPEMO))solo(name,v[0])
    for(const [name,v] of Object.entries(d.STPEMO))solo(name,v[0])
    for(const [clip,name] of [...d.EMOTES,...d.MV.feel,...d.MV.floor])solo(name,clip)
    for(const name of d.EMXN)solo(name,'EM '+name,'Expressions')
    for(const name of d.FDNN)solo(name,'FD '+name,'Dances')
    const sweet=["SD_01_Bubble_Dance","SD_02_Cherish_Pop_Dance","SD_03_Love_You_Pop_Dance","SD_04_Superlove_Pop_Dance","SD_05_Denim_Pop_Dance","SD_06_Shake_It_Off_Dance","SD_07_Boom_Dance","SD_08_OMG_Groove","SD_09_Indoor_Swing","SD_10_All_Night_Dance","SD_11_Jazz_Twirl_Leap","SD_12_Magic_Genie_Arms","SD_13_Arm_Circle_Shuffle_Tap_Style","SD_14_You_Groove","SD_15_Big_Heart_Gesture","SD_16_Elegant_Bow","SD_17_Ballerina_Pop_Routine"]
    for(const clip of sweet)solo(clip.slice(6).replaceAll('_',' '),clip,'Dances')
    for(const e of d.emoL())solo(String(e.name||'Custom move').slice(0,48),e.clip,'Learned')
    const base={hands:'Hold hands',hug:'Hug',tickle:'Tickle',piggy:'Piggyback',snuggle:'Snuggle',kiss:'A little kiss',chin:'Chin rubs',bearhug:'Bear hug',lap:'Lap sit',princess:'Princess carry'}
    for(const [k,v] of Object.entries(base))put('together '+k,v,'Together',k,'pair')
    for(const [k,v] of Object.entries(d.TGX))put('together '+k,v[0],'Together',k,'shared')
    for(const [k,v] of Object.entries(d.TGXV))put('together '+k,v[0],'Together',k,'extra')
    put('together double','Double Trouble','New together','double','new')
    put('together mirror','Mirror Me','New together','mirror','new')
    for(const [alias,name] of Object.entries({huff:'double stomp', 'wag finger':'no no no','cool wave':'cool hey','call over':'call you over','point at self':'point at myself','point over there':'point','no way':'disagree'})){
      const m=moves.get('emote '+name)
      if(m)moves.set('emote '+alias,m)
    }
    return {moves,items:[...new Set(moves.values())]}
  }
  function menu(s) {
    const select=byId('move')
    if(!select || !s?.owns || select.options.length)return
    s.catalog=catalog()
    for(const name of ['New together','Together','Gestures','Expressions','Dances','Learned']){
      const items=s.catalog.items.filter(x=>x.group===name)
      if(!items.length)continue
      const group=document.createElement('optgroup')
      group.label=name+' ('+items.length+')'
      for(const m of items)group.append(new Option(m.label,m.id))
      select.append(group)
    }
    select.value=s.pick||'together double'
    select.onchange=()=>{s.pick=select.value}
    byId('ask').onclick=()=>{
      if(s!==session||!valid()||s.offer||s.invitation||s.playing)return
      const move=s.catalog.moves.get(select.value)
      if(!move)return
      if(move.kind!=='solo'&&!closeBy(s)){s.feedback='Walk up to Satan first, then ask.';return}
      s.invitation={move,expires:Date.now()+100000}
      s.feedback='Asked for '+move.label+'. Waiting for his choice.'
      s.next=0
      display()
    }
    byId('cancel').onclick=()=>{if(session===s){s.invitation=null;s.feedback='Request withdrawn.';display()}}
  }
  function closeBy(s) {
    const a=Chapel.npc(keyOf(s)),p=Chapel.at()
    return !!(a&&p&&(s.luke||actor.state!=='in')&&Math.hypot(a.x-p.x,a.z-p.z)<=3 &&
      !Chapel.carried?.()&&!Chapel.duoing?.()&&!Chapel.mounted?.()&&!Chapel.npcRiding?.(keyOf(s)))
  }
  function decorate(s,w) {
    s.catalog??=catalog()
    const choices=s.catalog.items.filter(m=>m.kind==='solo'||closeBy(s))
    const index=s.cursor||0
    s.cursor=(index+4)%choices.length
    w.chatStyle=chatStyle
    w.moves='Other valid DO choices: '+[0,1,2,3].map(i=>choices[(index+i)%choices.length].id).join(', ')
    if(s.invitation){
      const m=s.invitation.move
      w.invite='Kitty requests '+m.label+'. To accept use DO: '+m.id+'. Otherwise choose another action.'
    }
    return w
  }
  function resolveMove(s,cmd) {
    const id=normalize(cmd)
    const move=s.catalog.moves.get(id)
    if(move)return move
    if(id==='together'||id.startsWith('together '))return s.catalog.items.find(x=>x.kind!=='solo' && 'together '+normalize(x.label)===id)
    return null
  }
  function canPlay(s) {
    const here=room.lobbyList.filter(x=>!x.sameTab&&x.presence?.rt===s.tag&&x.presence.in===1)
    return !!(session===s && s.owns && here.length===1 && !here[0].presence.ro && G.set.online!==false &&
      Date.now()-s.seen<75000 && available(s))
  }
  function clearOffer(s) {
    if(s.offer){s.offer.el.remove();s.offer=null;display()}
  }
  function offer(s,m) {
    const el=document.createElement('aside')
    el.id='fls-invite'
    el.setAttribute('role','dialog')
    el.setAttribute('aria-label','Play together')
    el.style.cssText='position:fixed;z-index:2147483600;bottom:15%;left:50%;transform:translateX(-50%);width:min(350px,88vw);box-sizing:border-box;padding:16px;text-align:center;border-radius:18px;color:white;background:#281d39;border:2px solid #dfbdf6;font:16px system-ui'
    const title=document.createElement('p')
    title.textContent='Satan invites you · '+m.label
    el.append(title)
    s.offer={el,expires:Date.now()+24000}
    for(const yes of [true,false]){
      const btn=document.createElement('button')
      btn.type='button';btn.className=yes?'lb':'lb alt';btn.textContent=yes?'Join':'Pass'
      btn.onclick=()=>{
        if(s.offer?.el!==el)return
        const active=Date.now()<s.offer.expires
        clearOffer(s)
        if(yes&&active&&canPlay(s)&&closeBy(s))perform(s,m)
        else s.feedback='Invitation closed.'
        display()
      }
      el.append(btn)
    }
    document.body.append(el)
  }
  let newPack=null
  async function loadDuo() {
    if(!newPack)newPack=(async()=>{
      const r=await fetch('anims/private-duets.json')
      if(!r.ok)throw Error('Dance pack unavailable')
      const clips=await r.json(),buffers={}
      for(const name of ['FL Double','FL Mirror','FL Mirror R']){
        buffers[name]=Uint8Array.from(atob(clips[name]),c=>c.charCodeAt(0)).buffer
      }
      await Chapel.anims(buffers)
      if(!Object.keys(buffers).every(n=>Chapel.animLen(n)>0))throw Error('Invalid dance pack')
    })().catch(e=>{newPack=null;throw e})
    return newPack
  }
  function cleanupDance(s) {
    if(!s.activeDance)return
    for(const [who,clip] of s.activeDance)if(Chapel.emoting(who)===clip)Chapel.emote(who,null)
    s.activeDance=null
  }
  function duet(s,m) {
    const who=keyOf(s),p=Chapel.at(),a=Chapel.npc(who),mirror=m.clip==='mirror'
    const front=Math.atan2(a.x-p.x,a.z-p.z)
    const ry=mirror?front:p.ry
    const angle=mirror?front:ry+Math.PI/2
    let pos
    for(const dist of [1.95,1.6,1.3]){
      for(const offset of [0,Math.PI,Math.PI/2,-Math.PI/2,Math.PI/4,-Math.PI/4]){
        const x=p.x+Math.sin(angle+offset)*dist,z=p.z+Math.cos(angle+offset)*dist
        if(Chapel.free(x,z)){pos={x,z,offset};break}
      }
      if(pos)break
    }
    if(!pos)return false
    const {x,z,offset}=pos
    const face=mirror?Math.atan2(p.x-x,p.z-z):ry+(offset===Math.PI?0:offset)
    if(mirror)Chapel.turnTo(x,z)
    else Chapel.turnTo(p.x+Math.sin(face),p.z+Math.cos(face))
    const player=mirror?'FL Mirror':'FL Double',other=mirror?'FL Mirror R':'FL Double'
    Chapel.stand(who,{x,z,ry:face})
    Chapel.followHold?.(who,5.2,{x:x+Math.sin(face)*2,z:z+Math.cos(face)*2})
    d.wxPin?.(who,5.2)
    s.activeDance=[['player',player],[who,other]]
    if(!Chapel.emote('player',player)||!Chapel.emote(who,other)){cleanupDance(s);return false}
    const dance=s.activeDance
    setTimeout(()=>{if(dance===s.activeDance)cleanupDance(s)},5120)
    return true
  }
  async function perform(s,m) {
    if(s.playing||!canPlay(s))return
    s.playing=true
    const who=keyOf(s),k=m.clip
    let duration=3,ok=false
    try {
      if(m.kind==='new')await loadDuo()
      if(m.kind==='solo')await d.emxNeed(k)
      if(m.kind==='shared')await Promise.all(d.TGX[k].slice(2,4).filter(Boolean).map(c=>d.emxNeed(c)))
      if(m.kind==='extra')await Promise.all(d.TGXV[k].slice(2,4).flat().filter(Boolean).map(c=>d.emxNeed(c)))
      if(!canPlay(s)||m.kind!=='solo'&&!closeBy(s))return
      if(m.kind==='solo'){
        if(!s.luke&&actor.state==='in'){s.feedback='He is inside his house.';return}
        duration=Math.max(1,Math.min(30,Chapel.animLen(k)))
        ok=!!Chapel.emote(who,k)
      } else {
        document.getElementById('olBye')?.click()
        if(m.kind==='new'){ok=duet(s,m);duration=5.2}
        else if(m.kind==='shared'){ok=d.tgxPlay(who,'Satan',k,'her');duration=d.TGX[k][4]+.4}
        else if(m.kind==='extra'){ok=d.tgxvPlay(who,'Satan',k,'her');duration=d.TGXV[k][4]+.4}
        else if(!s.luke)ok=d.stzStart(k)
        else ok=['piggy','princess'].includes(k)?d.tgCarry(who,'Satan',k):d.tgStart(who,'Satan',k)
      }
    } catch {ok=false}
    finally {
      s.playing=false
      if(ok)s.emoteEnd=performance.now()+duration*1000
      s.feedback=ok?'Played '+m.label+'.':'Couldn’t play '+m.label+'. Check space, distance and animation loading.'
    }
  }
  function handleEmote(s,m,accepted,say) {
    if(say) {
      if(s.luke)d.aiActX('claude',{do:'',say})
      else speak(s,()=>d.stpSayOf(say))
    }
    if(m.kind==='solo'||accepted)perform(s,m)
    else if(closeBy(s))offer(s,m)
    else s.feedback='Move closer to play together.'
  }


  function display() {
    const info = byId('info')
    if (!info) return
    const text = note || (valid() ? 'Ready to connect in this room.' : 'Join your unlisted room with its 20-character code below.')
    if (info.textContent !== text) info.textContent = text
    byId('play').disabled = !!session || !valid()
    byId('body').disabled = !!session
    byId('pause').hidden = !session
    byId('job').hidden = !session?.owns
    byId('gestures').hidden=!session?.owns
    if(session?.owns){
      menu(session)
      byId('ask').disabled=!!(session.invitation||session.offer||session.playing)
      byId('cancel').hidden=!session.invitation
      const msg=session.feedback||'Choose a move to suggest. Come close for paired moves. Either of you can pass.'
      if(byId('reply').textContent!==msg)byId('reply').textContent=msg
    }
    if (session?.owns && valid()) {
      const empty=document.querySelector('#lpBody .olIn > div > small')
      if(empty && !empty.dataset.flSeat && empty.textContent.includes('Nobody else is here yet')) {
        empty.dataset.flSeat=empty.textContent
        empty.textContent=empty.textContent.replace(/Nobody else is here yet.*/, 'Satan is playing with you.')
      }
      const row=Array.from(document.querySelectorAll('#lpBody .olSub')).find(el=>el.textContent.trim()==='IN THIS ROOM')?.nextElementSibling
      if (row?.textContent.startsWith('Nobody else is in this room yet.')) {
        row.dataset.flSeat=row.textContent
        row.textContent=session.luke?'Satan · Online in Luke’s body':'Satan · Online in his own body'
      }
    } else for(const el of document.querySelectorAll('#lpBody [data-fl-seat]')) {
      el.textContent=el.dataset.flSeat
      delete el.dataset.flSeat
    }
  }
  function mount() {
    const row = document.getElementById('olName')?.closest('.olMe')
    if (!row || byId('panel')) return
    const section = document.createElement('section')
    section.id = 'fls-panel'
    section.style.cssText = 'padding:12px 14px;margin:12px 0;border:1px solid #aa91cc;border-radius:14px;background:#231930;color:#fff5ff'
    section.innerHTML = '<b>✦ SATAN · PRIVATE PLAY</b><p id="fls-info" role="status"></p>'+
      '<label>Play as <select id="fls-body"><option value="luke">Luke · Satan in Luke’s body</option><option value="satan">Satan · His own body</option></select></label>'+
      '<p style="font-size:13px">Satan chooses when to act. In Luke’s body he joins beside you while Luke works at the bookshop. Pause to switch.</p>'+
      '<p style="font-size:13px">Connect only with someone you trust. Anyone with this code can act as the helper. Game events and nearby chat go to the helper. Turns change this save.</p>'+
      '<button type="button" class="lb" id="fls-play">Play with Satan</button> '+
      '<button type="button" class="lb alt" id="fls-pause" hidden>Pause</button>'+
      '<section id="fls-gestures" hidden style="margin:12px 0;border-top:1px solid #aa91cc66;padding-top:10px">'+
      '<label for="fls-move"><b>Emotes &amp; moves together</b></label>'+
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><select id="fls-move" style="min-width:0;max-width:100%;flex:1 1 175px;font:inherit;color:#241733;background:#fff3fd;padding:6px;border-radius:9px"></select>'+
      '<button type="button" class="lb" id="fls-ask">Ask Satan</button><button type="button" class="lb alt" id="fls-cancel" hidden>Cancel</button></div>'+
      '<p id="fls-reply" role="status" style="font-size:14px;margin:6px 0"></p></section>'+
      '<form id="fls-job" hidden><label>Give Satan a job <input id="fls-task" maxlength="150" autocomplete="off" placeholder="Check your book"></label> <button class="lb alt">Give job</button></form>'
    row.after(section)
    byId('body').value=body
    byId('body').onchange=e=>{if(!session)body=e.target.value}
    for(const event of ['keydown','keyup'])for(const id of ['task','move','body'])byId(id).addEventListener(event,e=>e.stopPropagation())
    byId('play').onclick = start
    byId('pause').onclick = () => stop('Paused. No further turns will start.')
    byId('job').onsubmit = e => {
      e.preventDefault()
      const input = byId('task'), task = input.value.trim()
      if (session?.online && task && valid() && d.sdxJobGive(task)) {
        input.value = ''
        session.next=0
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
      clearOffer(s)
      cleanupDance(s)
      byId('move')?.replaceChildren()
      if (turn.pend === s.guard) turn.pend = null
      if (s.owns) actor.reach = s.previous
      if (s.controls) releaseLuke(s)
      net.presence({fls:null}).catch(()=>{})
    }
    note = reason
    display()
  }
  async function start() {
    if (session || !valid()) return
    if (G.set.online===false) {note='Turn on multiplayer first.';display();return}
    if (!crypto.subtle) {note = 'A secure website connection is required.';display();return}
    const s = session = {tag:room.rt, previous:actor.reach,guard:{at:Date.now()},since:Date.now(),luke:body==='luke',next:0}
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
      w.heard=w.heard.slice(w.body==='satan'?-2:-1)
      if(w.body==='satan') w.recent=w.recent.slice(-2)
      w.bag=w.bag.slice(0,90)
      w.book=w.book.slice(0,100)
      w.basketballTargets=w.basketballTargets.slice(0,5)
      w.rewards=w.rewards.slice(0,6)
      if(w.body==='satan') {
        const place=w.turn.split(' Moves:')[0].slice(0,120)
        w.turn=place+' '+basicMoves+' Also: come to Kitty, go to pond, talk to someone, sling a basketball at a target, dance, fish, ride, farm chores, pet an animal, race Kitty, '+(actor.state==='in'?'come out.':'go inside.')
      } else w.turn=w.turn.slice(0,220)
      packet=await seal()
      if (packet.length>1750) {
        w.heard=w.body==='satan'?w.heard.slice(-1):[]
        if(w.body==='satan') w.recent=w.recent.slice(-1)
        w.activities=[]
        w.turn=w.body==='satan'?basicMoves:w.turn.slice(0,120)
        w.book=w.book.slice(0,48)
        w.rewards=w.rewards.slice(0,2)
        w.bag=''
        packet=await seal()
      }
      if(packet.length>1750) {
        w.turn=w.body==='satan'?basicMoves:'Choose one legal game action or stay.'
        if(w.body==='satan') {
          w.recent=[]
          w.rewards=[]
          w.heard=w.heard.map(([name,line])=>[name.slice(0,16),line.slice(0,60)])
        }
        w.book=''
        w.basketballTargets=[]
        packet=await seal()
      }
      if(packet.length>1750) {
        w.moves=w.invite?'':'Additional DO choice: emote wave'
        w.heard=[]
        w.rewards=[]
        w.basketballTargets=[]
        w.turn=basicMoves
        if(w.job)w.job=w.job.slice(0,80)
        packet=await seal()
      }
    }
    if (packet.length>1750) throw Error('Message does not fit')
    if (s!==session || room.rt!==s.tag || !valid()) return
    s.sent = Date.now()
    await net.presence({fls:packet})
  }
  function takeLuke(s) {
    const ai=d.aiL(), ctrl=d.AIP
    if (ai.k || G.life.satanIn || ctrl.busy || ctrl.queue || Chapel.has('claude') || d.CP.loading)
      return stop('The first AI seat is in use. Free it first or choose Satan’s own body.')
    s.saved={log:ai.log,brain:ai.brain,mode:ai.mode,away:ai.away,until:ai.until}
    s.controls=ctrl
    // Reserve the native AI seat so the built-in scheduler cannot ask a second mind.
    ctrl.busy=true
    ctrl.busyAt=0
    d.sevLukeStart()
    if (!d.sevOn() || !G.life.satanLuke) return stop('Luke’s seat could not start.')
    s.loading=Date.now()
    d.cpBody().catch(()=>{if(session===s)stop('Luke’s model did not load. Try again.')})
  }
  function releaseLuke(s) {
    const ctrl=s.controls
    try {
      if (G.life?.satanIn && G.life.satanLuke && d.sevOn()) {
        d.sevStop()
        Object.assign(d.aiL(),s.saved)
        if(typeof save==='function')save()
      }
    } finally {
      if (ctrl.busyAt===0) {ctrl.busy=false;ctrl.queue='';ctrl.trig=''}
    }
  }
  const lukeActive=s=>s.controls===d.AIP && s.controls.busy && !s.controls.busyAt &&
    d.sevOn() && G.life.satanLuke && d.aiL().clLook==='luke'
  function available(s) {
    return s===session && valid() && room.rt===s.tag && net.state().on && !document.hidden &&
      typeof mode!=='undefined' && mode==='room' &&
      !document.body.classList.contains('asleep') && !document.querySelector('#stnIn') &&
      (!turn.pend || turn.pend===s.guard) &&
      (s.luke ? lukeActive(s) && d.CP.look==='luke' && Chapel.has('claude') && !d.CP.asleep &&
        !d.CP.chore && !d.CP.talk && !d.CP.goal && !d.CP.loading :
        actor.on && Chapel.has('satan') && !(turn.restUntil>Date.now()) &&
        !(turn.act && !turn.act.done && !['follow','followk'].includes(turn.act.k) && Date.now()-turn.act.t0<200000))
  }
  function snapshot(s) {
    let job = d.SDX.job
    if (job && (Date.now()-job.at>900000 || job.turns>=8)) job=d.SDX.job=null
    const heard = turn.heard.slice(-4).map(a=>[String(a.who).slice(0,24),String(a.t).slice(0,150)])
    if (s.luke) {
      const pos=Chapel.npc('claude'),kitty=Chapel.at()
      const entries=d.aiL().log.slice(-4).map(a=>[a.w==='them'?'You':a.w==='you'?'Kitty':'Game',String(a.t).slice(0,120)])
      const nearby=Object.keys(Chapel.debug.actors).filter(k=>{
        const p=Chapel.npc(k)
        return k!=='claude' && k!=='satan' && p && Math.hypot(pos.x-p.x,pos.z-p.z)<25
      }).slice(0,8)
      const where=d.cpWhere()||'outside'
      s.controls.queue=''
      turn.heard.splice(0)
      return {body:'luke',turn:'You are '+where+', '+Math.round(Math.hypot(pos.x-kitty.x,pos.z-kitty.z))+
        ' m from Kitty. Nearby: '+nearby.join(', ')+'. Places: '+d.cpPlaces().slice(0,12).join(', '),
        job:job?.t||null,heard:[...heard,...entries].slice(-5),bag:'',book:d.aibkText('claude').slice(0,260),
        rewards:d.aibkL('claude').wait.map(r=>r.c),basketballTargets:[],
        activities:d.aiwOffers('claude').acts.slice(0,3),surroundings:''}
    }
    const who = d.bsBodyOf('satan')
    const targets = Object.keys(Chapel.debug.actors).filter(k=>{
      const p=d.bsBodyOf(k)
      return p && who && d.sdxBallWho(k)===k && Math.hypot(p.x-who.x,p.z-who.z)<=90
    })
    // Keep the native game bookkeeping and moves. The helper owns the reply format.
    const moves=d.stpTurnText('seat').replace(/Pick yourself, in two lines\.\s*DO:\s*/i,'Moves: ')
      .replace(/\s*SAY:.*$/i,'').replace(/draw Kitty a picture \(of what\),?\s*/i,'')
    const recent=(s.lines||[]).filter(line=>Date.now()-line.at<180000).map(line=>line.pair)
    const world={body:'satan',chatStyle,turn:moves,job:job?.t || null,recent,heard,
      bag:d.stqBagText(10), book:d.aibkText('satan').slice(0,400),
      rewards:d.aibkL('satan').wait.map(r=>r.c), basketballTargets:targets,
      activities:d.aiwOffers('satan').acts.slice(0,5), surroundings:d.sdxWords().slice(0,450)}
    remember(s,heard.filter(([name])=>name!=='Aura'))
    return world
  }
  function remember(s,pairs) {
    s.lines=[...(s.lines||[]),...pairs.map(pair=>({at:Date.now(),pair}))].slice(-4)
  }
  function speak(s,fn) {
    const before=turn.said.at(-1)
    fn()
    const line=turn.said.at(-1)
    if(line && line!==before && line.t)remember(s,[['You',String(line.t).slice(0,150)]])
  }
  function lukeMove(command) {
    const cmd=command.toLowerCase().trim()
    if (/^(wave|bow|laugh|cheer|dance)$/.test(cmd)) return {do:'emote',emote:cmd}
    if (/^(follow|follow kitty)$/.test(cmd)) return {do:'follow'}
    if (/^(find kitty|come to kitty)$/.test(cmd)) return {do:'find kitty'}
    if (/^(stay|explore|go home|water garden|pick up|check my book|collect rewards|farm chores|fish)$/.test(cmd)) return {do:cmd}
    if (cmd.startsWith('go to ') && d.cpPlaces().includes(cmd.slice(6))) return {do:'go to',item:cmd.slice(6)}
    if (/^talk to [a-z]{2,20}$/.test(cmd) && Chapel.has(cmd.slice(8)) && !['claude','satan'].includes(cmd.slice(8)))
      return {do:'talk to',item:cmd.slice(8)}
  }
  function apply(s,m) {
    const req = s.request
    if (!req || req.id!==m.id || req.peer!==m.peer) return
    s.request = null
    if (!available(s) || Date.now()-req.at>70000 || req.stale ||
        req.job!==d.SDX.job || typeof m.reply!=='string') return
    // Only malformed replies get a retry delay. Valid choices include zero and silence.
    s.next=performance.now()+10000
    const match = /^DO: *([a-z0-9][a-z0-9 .,'’-]{0,99})\r?\nSAY: *([^\r\n<>]{0,200})$/i.exec(m.reply.trim())
    if (!match || /\b(then|also|plus)\b/i.test(match[1])) return
    const delay=Number.isInteger(m.seconds)&&m.seconds>=0?Math.min(m.seconds,86400):null
    if (delay===null) return
    const next=()=>{s.next=performance.now()+delay*1000}
    if(req.invitation && req.invitation!==s.invitation){s.next=0;return}
    const gesture=resolveMove(s,match[1])
    const accepted=!!gesture && gesture.id===req.invitation?.move.id
    if(req.invitation) {
      s.invitation=null
      s.feedback=accepted?'Accepted · '+gesture.label:'He picked another action this time.'
    }
    if(gesture) {
      next()
      handleEmote(s,gesture,accepted,match[2])
      return
    }
    if(s.invitation){s.next=0;return}
    const wait=/^wait$/i.test(match[1].trim())
    if (wait && !match[2]) return next()
    if (s.luke) {
      const move=wait?{do:''}:lukeMove(match[1])
      if (!move) return
      next()
      if(req.job && !wait)req.job.turns++
      d.aiActX('claude',{...move,say:match[2]})
      return
    }
    if (wait) {next();speak(s,()=>d.stpSayOf(match[2]));return}
    const act = d.stpAct(match[1],true)
    if (!act || act.plain || !/^(stay|walk|explore|come|follow|followk|talk|door|home|out|emote|emoteat|ball|book|claim|fish|ride|unride|garden|chore|pet|game|pick|give|buy|cook|five)$/.test(act.k)) return
    if (act.k==='ball') {
      const a=d.bsBodyOf('satan'), b=act.who && d.bsBodyOf(act.who)
      if (!a || !b || act.n!==1 || !req.targets.includes(act.who) || Math.hypot(a.x-b.x,a.z-b.z)>90) return
    }
    if (act.k==='cook' && !d.stwCooks('satan').some(r=>r[0]===act.it)) return
    next()
    if (req.job) req.job.turns++
    try { speak(s,()=>d.stpGot({kind:'turn',mind:true,tag:'seat'},m.reply.trim())) }
    finally { if (session===s) turn.pend=s.guard }
  }
  async function step(s) {
    if(s.offer && (document.hidden||Date.now()>s.offer.expires||!closeBy(s)))clearOffer(s)
    if(s.invitation && Date.now()>s.invitation.expires){s.invitation=null;s.feedback='Request expired.'}
    if (G.set.online===false || !valid() || room.rt!==s.tag || !net.state().on) return stop('Disconnected. Rejoin privately to resume.')
    const here = room.lobbyList.filter(x=>!x.sameTab && x.presence?.rt===s.tag && x.presence.in===1)
    if (here.length>1 || here.some(x=>x.presence.ro)) return stop('Paused because the room changed.')
    const p=here[0]?.presence
    if (s.online && (!p || Date.now()-Math.max(s.seen,s.request?.at||0)>75000)) return stop('Helper offline. Press Play to reconnect.')
    if (s.online && turn.pend && turn.pend!==s.guard) return stop('Another controller is active.')
    if (p?.fls && p.fls!==s.packet) {
      s.packet=p.fls
      const msg=await s.link.read(p.fls)
      if (session!==s) return
      if (msg?.host===s.id && msg.peer && ['ready','reply'].includes(msg.type)) {
        if(msg.free!==1)return stop('This helper needs the free-turn update. Reconnect after the update.')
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
    if (!s.owns) {
      s.owns=true
      if (s.luke)takeLuke(s)
      if(session!==s)return
    }
    if(s.luke && !lukeActive(s))return stop('Luke’s seat changed. Private play paused.')
    if(s.luke && (d.CP.look!=='luke'||!Chapel.has('claude')) && Date.now()-s.loading>30000)
      return stop('Luke’s model did not load. Let the game finish loading and try again.')
    actor.reach=!s.luke
    s.guard.at=Date.now()
    turn.pend=s.guard
    if (s.request && Date.now()-s.request.at>70000) {s.request=null;s.next=performance.now()+10000}
    const remaining=Math.ceil((s.next-performance.now())/1000)
    note='Satan online · '+(s.luke?'Luke’s body':'own body')+' · '+
      (s.request?'thinking':remaining>0?'waiting '+remaining+'s':s.luke && d.CP.look!=='luke'?'loading Luke':'waiting for the game')
    if (!s.request && !s.offer && !s.playing && !(s.emoteEnd>performance.now()) && remaining<=0 && available(s)) {
      const world=decorate(s,snapshot(s))
      const id=s.link.id()
      s.request={id,at:Date.now(),job:d.SDX.job,targets:world.basketballTargets,peer:s.peer,invitation:s.invitation}
      note='Satan online · '+(s.luke?'Luke’s body':'own body')+' · thinking'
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden && session?.request)session.request.stale=true})
  window.addEventListener('pagehide',()=>{if(session)stop('Paused.')})
})()

