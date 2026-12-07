#!/usr/bin/env node
/*
 * Re-checks every opportunity URL in src/data/mock.js and src/data/snowday.js and prints a report.
 * Usage: node scripts/check-links.mjs
 *
 * 403/429 usually mean the site blocks bots, not that the link is dead, so
 * only 404/410, DNS failures, and redirects to a different site are flagged.
 * Update src/data/linkAudit.js by hand from the output.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = readFileSync(path.join(here, '../src/data/mock.js'), 'utf8');
const snow = readFileSync(path.join(here, '../src/data/snowday.js'), 'utf8');
const urls = [...new Set([
  ...[...src.matchAll(/'(https?:\/\/[^']+)'\]/g)].map((m) => m[1]),
  ...[...snow.matchAll(/"url": "(https?:\/\/[^"]+)"/g)].map((m) => m[1]),
])];

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const site = (u) => new URL(u).hostname.split('.').slice(-2).join('.');

async function check(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'text/html' }, signal: AbortSignal.timeout(20000) });
    const moved = site(res.url) !== site(url);
    if (res.status === 404 || res.status === 410) return { url, verdict: 'BROKEN', detail: `HTTP ${res.status}` };
    if (moved) return { url, verdict: 'MOVED', detail: `→ ${res.url}` };
    return { url, verdict: res.ok ? 'OK' : 'BLOCKED?', detail: `HTTP ${res.status}` };
  } catch (e) {
    const code = e.cause?.code || e.name;
    return { url, verdict: code === 'ENOTFOUND' ? 'BROKEN' : 'UNKNOWN', detail: code };
  }
}

const results = [];
for (let i = 0; i < urls.length; i += 12) {
  results.push(...(await Promise.all(urls.slice(i, i + 12).map(check))));
}
const order = { BROKEN: 0, MOVED: 1, UNKNOWN: 2, 'BLOCKED?': 3, OK: 4 };
results.sort((a, b) => order[a.verdict] - order[b.verdict]);
for (const r of results) if (r.verdict !== 'OK') console.log(`${r.verdict.padEnd(9)} ${r.url}  ${r.detail}`);
const tally = results.reduce((t, r) => ({ ...t, [r.verdict]: (t[r.verdict] || 0) + 1 }), {});
console.log('\n', tally);
