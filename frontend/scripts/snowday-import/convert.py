"""Turn the crawled Snowday facts (raw.jsonl) into src/data/snowday.js.

Only factual fields are kept: name, official URL, provider, field, location,
usual deadline month, grades and type. No Snowday descriptions are copied;
the app writes its own description from these facts.
Usage: python3 convert.py <path to mock.js> <out snowday.js> [broken.txt]
"""
import json, re, sys, datetime, collections
from urllib.parse import urlparse

mock_path, out_path = sys.argv[1], sys.argv[2]
broken = set(l.strip() for l in open(sys.argv[3])) if len(sys.argv) > 3 else set()

INTEREST_TO_CAT = {
    'Research': 'research', 'STEM': 'science', 'Science': 'science', 'Biology': 'science', 'Chemistry': 'science',
    'Physics': 'science', 'Coding': 'computer-science', 'Computer Science': 'computer-science',
    'Engineering': 'engineering', 'Robotics': 'engineering', 'Math': 'math-data', 'Pre-med': 'medicine',
    'Medicine': 'medicine', 'Pre-law': 'law', 'Government': 'policy', 'Debate': 'policy', 'Social Justice': 'policy',
    'Economics': 'finance', 'Finance': 'finance', 'Business': 'business', 'Entrepreneurship': 'business',
    'Journalism': 'communications', 'Writing': 'communications', 'Creative Writing': 'communications',
    'Design': 'design', 'Art': 'design', 'Music': 'design', 'Theater': 'design', 'Dance': 'design', 'Film': 'design',
    'Sustainability': 'environment', 'Outdoor-adventure': 'environment', 'Psychology': 'psychology',
    'Leadership': 'leadership', 'Service': 'leadership', 'Humanities': 'research', 'History': 'research',
    'Languages': 'research', 'Education': 'education', 'Teaching': 'education',
}
TITLE_RULES = [
    (r'cyber|infosec|capture the flag', 'cybersecurity'),
    (r'\bAI\b|machine learning|artificial intelligence|data science', 'ai'),
    (r'psycholog|neuroscience|social science', 'psychology'),
    (r'medic|health|nurs|hospital|pre-?med|surg|clinical|biomedical|pharm|dental|veterin', 'medicine'),
    (r'\blaw\b|legal|court|judicial|attorney|justice', 'law'),
    (r'financ|invest|econom|(?<!food )bank|stock market|accounting', 'finance'),
    (r'\bmath|statistic', 'math-data'),
    (r'comput|coding|\bcode|programming|software|hack|\bapp\b|game dev', 'computer-science'),
    (r'engineer|robot|aviation|aerospace|rocket|\bmaker|drone|aero', 'engineering'),
    (r'entrepreneur|business|startup|wharton|marketing|management', 'business'),
    (r'journalis|writ|poet|media|news|radio|podcast|publish', 'communications'),
    (r'\bart|design|museum|film|music|theat|fashion|architect|danc|photograph|studio|animation|jazz|orchestra|choir|drama|acting', 'design'),
    (r'environment|climate|sustainab|ocean|marine|ecolog|nature|conservation|wildlife|forest|farm|garden|outdoor', 'environment'),
    (r'policy|government|politic|diploma|model un|civic|congress|senate|international|global affairs|debate', 'policy'),
    (r'teach|education|tutor', 'education'),
    (r'research|scholar', 'research'),
    (r'scien|biolog|chemis|physics|astronom|lab\b|laborator|stem\b|space|nasa', 'science'),
    (r'leader|service|volunteer|youth council|ambassador', 'leadership'),
]
INTEREST_PRIORITY = ['Pre-med', 'Pre-law', 'Psychology', 'Coding', 'Robotics', 'Engineering', 'Economics', 'Journalism',
    'Math', 'Biology', 'Chemistry', 'Sustainability', 'Outdoor-adventure', 'Entrepreneurship', 'Business', 'Government',
    'Debate', 'Art', 'Music', 'Theater', 'Dance', 'Creative Writing', 'Design', 'Writing', 'Social Justice', 'Research',
    'Science', 'STEM', 'Leadership', 'Service', 'History', 'Languages', 'Humanities']

def norm_url(u):
    p = urlparse(u.strip())
    return (p.hostname or '').replace('www.', '') + p.path.rstrip('/').lower()

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().replace('&', ' and ')).strip('-')

# Existing listings, to skip duplicates.
mock = open(mock_path).read()
existing_urls = {norm_url(u) for u in re.findall(r"'(https?://[^']+)'\]", mock)}
existing_titles = {slug(t) for t in re.findall(r"\['[^']*','([^']+)'", mock)}

def category(r):
    for rx, c in TITLE_RULES:
        if re.search(rx, r['name'], re.I): return c
    for i in INTEREST_PRIORITY:
        if i in r['interests']: return INTEREST_TO_CAT[i]
    for i in r['interests']:
        if i in INTEREST_TO_CAT: return INTEREST_TO_CAT[i]
    return 'research'

def place(name):
    parts = [p.strip() for p in (name or '').split(',')]
    last = parts[-1] if parts else ''
    return last if last else None

def location(r):
    online = any(s['type'] == 'ONLINE' for s in r['sessions'])
    places = []
    for s in r['sessions']:
        if s['type'] in ('IN_PERSON', 'LOCAL'):
            p = place(s['loc']) or 'U.S.'
            if p not in places: places.append(p)
    if len(places) > 3: places = ['U.S.']
    if not places and not online: places = ['U.S.']
    return '/'.join(places + (['Virtual'] if online else []))

MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
def deadline(r):
    ds = [d for d in r['deadlines'] if d.get('date')]
    if not ds: return 'Rolling'
    app = [d for d in ds if re.search(r'applic|regist|submi|deadline', d.get('d') or '', re.I)] or ds
    dt = min(datetime.datetime.fromisoformat(d['date'].replace('Z', '+00:00')) for d in app)
    return MON[(dt - datetime.timedelta(hours=5)).month - 1]

def grades(r):
    g = sorted(x for x in (r['grades'] or []) if isinstance(x, int))
    if not g: return 'HS'
    college = any(x > 12 for x in g)
    hs = [x for x in g if x <= 12]
    label = ('Grade %d' % hs[0]) if len(hs) == 1 else ('Grades %d–%d' % (hs[0], hs[-1])) if hs else ''
    if college: label = (label + ' + College') if label else 'College'
    return label

def otype(r):
    if r['type'] == 'COMPETITION': return 'competition'
    n = r['name']
    if re.search(r'intern', n, re.I): return 'internship'
    if re.search(r'fellow', n, re.I): return 'fellowship'
    if re.search(r'scholarship', n, re.I): return 'scholarship'
    if re.search(r'research|\bREU\b|\blab\b|laboratory', n, re.I): return 'research'
    if 'SUMMER' in (r['seasons'] or []): return 'summer'
    return 'program'

rows, seen, skipped = [], set(), collections.Counter()
for line in open('raw.jsonl'):
    r = json.loads(line)
    if 'error' in r: skipped['fetch error'] += 1; continue
    if r.get('archived'): skipped['archived'] += 1; continue
    url = (r.get('url') or '').strip()
    if not re.match(r'https?://', url) or 'snow.day' in url: skipped['no official link'] += 1; continue
    if url in broken: skipped['dead link'] += 1; continue
    k = norm_url(url) + '|' + slug(r['name'])
    if norm_url(url) in existing_urls or slug(r['name']) in existing_titles: skipped['already listed'] += 1; continue
    if k in seen or slug(r['name']) in seen: skipped['duplicate'] += 1; continue
    seen.add(slug(r['name']))
    seen.add(k)
    interests = r['interests']
    rows.append({
        'field': ', '.join(interests[:4]) if interests else 'Research', 'category': category(r),
        'title': r['name'].strip(), 'location': location(r), 'deadline': deadline(r),
        'grade': grades(r), 'url': url, 'type': otype(r), 'org': r.get('provider') or None,
        'selective': bool(r.get('selective')),
    })

rows.sort(key=lambda x: x['title'].lower())
with open(out_path, 'w') as f:
    f.write('/*\n * Programs sourced from Snowday (snow.day) listings, shared with permission.\n'
            ' * Facts only: name, official link, host organization, field, location,\n'
            ' * usual deadline month, grades and type. Descriptions are generated by\n'
            ' * lib/opportunities.js; no Snowday text is copied.\n'
            ' * Regenerate with the snowday import script; do not edit by hand.\n */\n')
    f.write('export const SNOWDAY = ' + json.dumps(rows, ensure_ascii=False, indent=0).replace('\n', '') .replace('},{', '},\n{') + ';\n')
print(len(rows), 'listings;', dict(skipped))
print(collections.Counter(x['category'] for x in rows).most_common())
print(collections.Counter(x['type'] for x in rows).most_common())
