// Fractured Light: the online meeting place for a browser whose network lets no WebSocket through.
// The page sends its player's presence here about once a second and gets everyone else's back. Passed on to the Aura Play relay; nothing is kept here.
export async function onRequest({ request }) {
  if (request.method !== 'POST') return new Response('The meeting place takes POST here.', { status: 405, headers: { Allow: 'POST' } });
  const body = await request.text(); if (body.length > 16000) return new Response('too long', { status: 413 });
  let r; try { r = await fetch('https://aura-play.aura-heart.workers.dev/aura-play/poll', { method: 'POST', body, headers: { 'Content-Type': 'text/plain', Origin: request.headers.get('Origin') || new URL(request.url).origin } }); }
  catch (e) { return new Response('the meeting place did not answer', { status: 502 }); }
  return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
}
