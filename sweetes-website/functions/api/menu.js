import { listAll, buildMenu, json } from '../_square.js';

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const category = (url.searchParams.get('category') || '').slice(0, 60);
  const cache = caches.default;
  const key = new Request(url.origin + '/api/menu?category=' + encodeURIComponent(category));
  const hit = await cache.match(key);
  if (hit) return hit;
  try {
    const objects = await listAll(env.SQUARE_ACCESS_TOKEN, 'ITEM,CATEGORY,IMAGE');
    const res = json(200, { live: true, sections: buildMenu(objects, category) }, { 'Cache-Control': 'public, max-age=0, s-maxage=300' });
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return json(e.code === 'NO_TOKEN' ? 503 : 502, { error: e.message });
  }
}
