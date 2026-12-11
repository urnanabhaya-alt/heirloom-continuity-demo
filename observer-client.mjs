// Import and call only after provisioning and verifying the real HTTPS Worker URL.
// No identifier, cookie, referrer, URL parameters, or visitor data in request body.
export async function countVisit(endpoint, ctx = globalThis) {
  const {navigator, location, document} = ctx;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || ctx.doNotTrack === '1') return 'opt-out';
  if (location.origin !== 'https://urnanabhaya-alt.github.io' ||
      location.pathname !== '/heirloom-continuity-demo/') return 'wrong-page';
  if (document.visibilityState !== 'visible') return 'not-visible';
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.workers.dev') ||
      url.pathname !== '/visit' || url.search || url.hash || url.username || url.password || url.port) return 'invalid-endpoint';
  const key = 'heirloom-observer-v1-attempted';
  try {
    if (ctx.sessionStorage.getItem(key)) return 'already-attempted';
    // Mark BEFORE sending: an ambiguous response must not trigger duplicate writes.
    ctx.sessionStorage.setItem(key, '1');
  } catch { return 'storage-unavailable'; }
  try {
    const res = await ctx.fetch(url.href, {method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',keepalive:true});
    return res.status === 204 ? 'counted' : 'unconfirmed';
  } catch { return 'unconfirmed'; }
}
