// Shared by the game and the dedicated Playwright room client.
// Membership is possession of a randomly generated private code, not a display name.
(() => {
  'use strict'
  const utf = new TextEncoder()
  const random = () => crypto.getRandomValues(new Uint8Array(12))
  const encode = bytes => btoa(String.fromCharCode(...bytes))
  async function channel(code, tag) {
    if (!/^[0-9a-f]{20}$/i.test(code) || !tag) throw Error('Private room required')
    const aad = utf.encode('fl/seat/1/' + tag)
    const hash = await crypto.subtle.digest('SHA-256', utf.encode('fl/seat/1/' + code.toLowerCase()))
    const key = await crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt', 'decrypt'])
    const cipher = iv => ({name:'AES-GCM', iv, additionalData:aad})
    return {
      id: () => encode(random()),
      async seal(value) {
        const iv = random()
        const plain = utf.encode(JSON.stringify({...value, at:Date.now()}))
        if (plain.length > 7500) throw Error('Turn is too large')
        const bytes = await crypto.subtle.encrypt(cipher(iv), key, plain)
        return encode(iv) + encode(new Uint8Array(bytes))
      },
      async read(value) {
        if (typeof value !== 'string' || value.length > 10100) return null
        try {
          const raw = Uint8Array.from(atob(value), c => c.charCodeAt(0))
          const bytes = await crypto.subtle.decrypt(cipher(raw.slice(0,12)), key, raw.slice(12))
          const msg = JSON.parse(new TextDecoder().decode(bytes))
          return Number.isFinite(msg.at) && Math.abs(Date.now()-msg.at) < 75000 ? msg : null
        } catch { return null }
      }
    }
  }
  window.FLSeatChannel = channel
})()
