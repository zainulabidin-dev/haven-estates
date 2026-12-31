const base = process.env.BASE || 'http://localhost:4200';
for (const path of ['/api/v1/health', '/api/v1/properties?per=3', '/api/v1/stats/public', '/sitemap.xml']) {
  const r = await fetch(base + path); console.log(path, r.status);
}
