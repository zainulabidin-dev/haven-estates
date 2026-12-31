export async function api(path, opts = {}) {
  const r = await fetch('/api/v1' + path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Request failed');
  return data;
}
export const crore = n => n == null ? '—' : n >= 1e7 ? `PKR ${(n / 1e7).toFixed(2).replace(/\.00$/, '')} crore` : n >= 1e5 ? `PKR ${(n / 1e5).toFixed(1)} lakh` : 'PKR ' + Math.round(n).toLocaleString();
export const priceLabel = p => crore(p.price) + (p.purpose === 'rent' ? ' / month' : '');
