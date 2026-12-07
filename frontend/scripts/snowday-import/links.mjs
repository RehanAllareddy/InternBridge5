import { readFileSync, writeFileSync } from 'node:fs';
const urls = [...new Set(readFileSync('raw.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => !r.error && !r.archived && /^https?:\/\//.test(r.url || '')).map((r) => r.url.trim()))];
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
async function check(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'text/html' }, signal: AbortSignal.timeout(20000) });
    res.body?.cancel?.();
    return { url, status: res.status, verdict: res.status === 404 || res.status === 410 ? 'BROKEN' : res.ok ? 'OK' : 'BLOCKED?' };
  } catch (e) {
    const code = e.cause?.code || e.name;
    return { url, status: code, verdict: code === 'ENOTFOUND' ? 'BROKEN' : 'UNKNOWN' };
  }
}
const out = [];
for (let i = 0; i < urls.length; i += 16) out.push(...(await Promise.all(urls.slice(i, i + 16).map(check))));
writeFileSync('links.json', JSON.stringify(out, null, 1));
writeFileSync('broken.txt', out.filter((r) => r.verdict === 'BROKEN').map((r) => r.url).join('\n'));
const c = {}; out.forEach((r) => { c[r.verdict] = (c[r.verdict] || 0) + 1; }); console.log(urls.length, c);
