// Fractured Light: the online meeting place, reached through the website's own address (for browsers that may only talk to the site they are on).
// It only passes the WebSocket on to the Aura Play relay, which keeps nothing.
export async function onRequest({ request }) {
  if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('The meeting place speaks WebSocket only.', { status: 426 });
  return fetch('https://aura-play.aura-heart.workers.dev/aura-play/ws', request);
}
