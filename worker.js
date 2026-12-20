// NYX NetRadar v31 — 24h Cached Cloudflare Worker (Anti-Cache-Poisoning + Full Geo + CORS)
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    const ip = (url.searchParams.get('ip') || req.headers.get('CF-Connecting-IP') || '').trim();
    if (!ip) return new Response(JSON.stringify({ error: 'no_ip' }), { status: 400, headers: { ...cors, 'Cache-Control': 'no-store' } });
    const cache = caches.default;
    const cKey = new Request(url.origin + '/__nyx_cache?ip=' + encodeURIComponent(ip));
    const hit = await cache.match(cKey);
    if (hit) return hit;
    const api = env.IPAPI_KEY
      ? 'https://api.ipapi.is/?q=' + encodeURIComponent(ip) + '&key=' + encodeURIComponent(env.IPAPI_KEY)
      : 'https://api.ipapi.is/?q=' + encodeURIComponent(ip);
    const r = await fetch(api);
    let d = null;
    try { d = await r.json(); } catch {}
    if (!r.ok || !d || d.error) {
      return new Response(JSON.stringify({ error: (d && d.error) || 'upstream_error', status: r.status }), {
        status: r.ok ? 502 : r.status,
        headers: { ...cors, 'Cache-Control': 'no-store' }
      });
    }
    const loc = d.location || {};
    const out = new Response(JSON.stringify({
      ip, provider: 'CF-Worker',
      is_vpn: !!d.is_vpn, is_proxy: !!d.is_proxy, is_datacenter: !!d.is_datacenter, is_tor: !!d.is_tor, is_abuser: !!d.is_abuser,
      abuser_score: (d.company && d.company.abuser_score) || (d.asn && d.asn.abuser_score) || null,
      country_code: loc.country_code || '',
      city: loc.city || '',
      postal: loc.zip || '',
      tz: loc.timezone || '',
      lat: loc.latitude ?? '',
      lon: loc.longitude ?? '',
      isp: (d.company && d.company.name) || (d.asn && d.asn.org) || '',
      asn: (d.asn && d.asn.asn) ? 'AS' + d.asn.asn : ''
    }), { headers: { ...cors, 'Cache-Control': 'public, max-age=86400' } });
    await cache.put(cKey, out.clone());
    return out;
  }
};
