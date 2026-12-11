// Avisa a los buscadores (Bing y otros, vía IndexNow) qué páginas cambiaron.
// Corre después de subir el sitio. Compara el contenido de cada página del
// sitemap con la corrida anterior (.indexnow-state.json, guardado en la caché
// de GitHub Actions) y envía solo las nuevas o modificadas.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const SITE = (process.env.SITE_URL || 'https://marzesemedia.com').replace(/\/$/, '');
const KEY = '330a0851bf3d2a5ef8cc7b2f709435f4';
const DIST = 'dist';
const STATE = '.indexnow-state.json';

const sitemap = await fs.readFile(path.join(DIST, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

let prev = {};
try { prev = JSON.parse(await fs.readFile(STATE, 'utf8')); } catch { /* primera corrida */ }

const next = {};
const changed = [];
for (const url of urls) {
  if (!url.startsWith(SITE + '/')) continue;
  const rel = url.slice(SITE.length + 1);
  const file = path.join(DIST, rel.endsWith('/') || rel === '' ? path.join(rel, 'index.html') : rel);
  let hash;
  try { hash = crypto.createHash('sha1').update(await fs.readFile(file)).digest('hex'); } catch { continue; }
  next[url] = hash;
  if (prev[url] !== hash) changed.push(url);
}
await fs.writeFile(STATE, JSON.stringify(next));

if (!changed.length) {
  console.log('[indexnow] Sin cambios, no se envía nada.');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: changed.slice(0, 10000),
  }),
});
console.log(`[indexnow] ${changed.length} URL(s) enviadas, respuesta ${res.status}`);
changed.forEach((u) => console.log('  ' + u));
// Un error de IndexNow no debe romper el deploy.
if (!res.ok) console.log('[indexnow] Aviso: ' + (await res.text()).slice(0, 300));
