// Cloudflare version of the Square helpers. The menu rules live in one place: api/_square.js.
// The access key lives in Cloudflare as SQUARE_ACCESS_TOKEN (never in this code).
import shared from '../api/_square.js';
export const { buildMenu, LOCATION_ID } = shared;

const SQUARE_BASE = 'https://connect.squareup.com/v2';
const SQUARE_VERSION = '2025-01-23';

export async function square(token, path, body) {
  if (!token) { const e = new Error('Square key is not set up yet'); e.code = 'NO_TOKEN'; throw e; }
  const res = await fetch(SQUARE_BASE + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Authorization': 'Bearer ' + token, 'Square-Version': SQUARE_VERSION, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) { const e = new Error((data.errors && data.errors[0] && data.errors[0].detail) || 'Square error'); e.status = res.status; throw e; }
  return data;
}

export async function listAll(token, types) {
  let cursor, out = [];
  do {
    const d = await square(token, '/catalog/list?types=' + encodeURIComponent(types) + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
    out = out.concat(d.objects || []);
    cursor = d.cursor;
  } while (cursor);
  return out;
}

export const json = (status, data, headers) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } });
