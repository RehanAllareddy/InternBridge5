# Snowday import

Rebuilds `src/data/snowday.js` from snow.day program pages (shared with permission).
Only facts are kept (name, official link, host organization, field, location,
usual deadline month, grades, type); the app writes its own descriptions.

Run from a scratch folder, not the repo:

```sh
curl -sL https://www.snow.day/server-sitemap.xml | grep -o '<loc>[^<]*</loc>' \
  | sed 's#<loc>https://www.snow.day/##; s#</loc>##' > urls.txt
python3 path/to/crawl.py          # ~25 min, 3 requests at a time; writes raw.jsonl
node path/to/links.mjs            # checks official links; writes broken.txt
python3 path/to/convert.py path/to/src/data/mock.js path/to/src/data/snowday.js broken.txt
```
