import { INTERNSHIPS, FEATURED } from '../data/mock';
import { LINK_AUDIT } from '../data/linkAudit';
import { SNOWDAY } from '../data/snowday';
import { CATEGORIES, CATEGORY_BY_SLUG, FIELD_TO_CATEGORY, KEYWORD_RULES } from './categories';

/*
 * Normalizes the raw opportunity records in data/mock.js into the shape the UI
 * uses. Everything here is *derived* from the stored fields: nothing is
 * invented. Where a value cannot be derived (organization description, pay),
 * it is left undefined and the UI says so instead of guessing.
 */

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const TYPES = [
  { id: 'internship', label: 'Internship', plural: 'Internships' },
  { id: 'research', label: 'Research', plural: 'Research' },
  { id: 'competition', label: 'Competition', plural: 'Competitions' },
  { id: 'fellowship', label: 'Fellowship', plural: 'Fellowships' },
  { id: 'scholarship', label: 'Scholarship', plural: 'Scholarships' },
  { id: 'summer', label: 'Summer program', plural: 'Summer programs' },
  { id: 'program', label: 'Program', plural: 'Other programs' },
];
export const TYPE_BY_ID = Object.fromEntries(TYPES.map((t) => [t.id, t]));

const TYPE_RULES = [
  ['competition', /olympiad|competition|challenge|mathcounts|talent search|hack|debate|mock trial|model united nations|robotics/i],
  ['scholarship', /scholarship|questbridge|posse|presidential scholars/i],
  ['fellowship', /fellow/i],
  ['internship', /intern/i],
  ['research', /research|\bREU\b|\blab\b|laboratory|national lab|cern/i],
  ['summer', /pre-college|pre-collegiate|summer|camp|academy|scholars|bridge/i],
];

export const MODES = [
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'in-person', label: 'In-person' },
];
export const LEVELS = [
  { id: 'hs', label: 'High school' },
  { id: 'college', label: 'College' },
];

export const slugify = (s) =>
  s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function categorize(raw) {
  for (const [re, slug] of KEYWORD_RULES) if (re.test(raw.title)) return slug;
  if (raw.category && CATEGORY_BY_SLUG[raw.category]) return raw.category;
  return FIELD_TO_CATEGORY[raw.field] || 'research';
}

function typeOf(title) {
  for (const [id, re] of TYPE_RULES) if (re.test(title)) return id;
  return 'program';
}

function modeOf(location) {
  const loc = (location || '').toLowerCase();
  if (!loc.includes('virtual')) return 'in-person';
  return loc.trim() === 'virtual' ? 'remote' : 'hybrid';
}

function levelOf(grade) {
  return /college/i.test(grade || '') ? 'college' : 'hs';
}

function parseUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try { return new URL(url); } catch { return null; }
}

const PROGRAM_HOST = /(^|\.)(intern|internships?|careers?|jobs|students?|precollege|pre-?college|summer|youth|globalyouth|globalscholars|scholars|academy|studentreportinglabs|reu)[.-]|careers|jobs\.|precollege|summer\./i;

/** 'program' = a specific program/careers page, 'homepage' = org root only, 'missing' / 'broken' = no usable link. */
function linkKindOf(url, parsed) {
  if (!parsed) return 'missing';
  const audit = LINK_AUDIT[url];
  if (audit && audit.status === 'broken') return 'broken';
  const path = parsed.pathname.replace(/\/+$/, '');
  if (path !== '') return 'program';
  // A root URL on a dedicated program/careers site (intern.nasa.gov, precollege.rice.edu, jobs.netflix.com) is the program page.
  return PROGRAM_HOST.test(parsed.hostname) ? 'program' : 'homepage';
}

function describe(o) {
  const type = o.type === 'research' ? 'research program' : TYPE_BY_ID[o.type].label.toLowerCase();
  const who = o.level === 'college' ? 'college students' : 'high school students';
  const article = /^[aeiou]/.test(type) ? 'An' : 'A';
  let where;
  if (o.mode === 'remote') where = 'held online';
  else if (o.mode === 'hybrid') where = `offered online and in person (${o.location.replace(/\/?virtual/i, '').trim() || 'U.S.'})`;
  else where = `held in person (${o.location})`;
  const when = o.deadlineMonth == null
    ? 'Applications are accepted on a rolling basis.'
    : `Applications usually close in ${MONTH_NAMES[o.deadlineMonth]}.`;
  return `${article} ${type} for ${who}, ${where}. ${when}`;
}

const FEATURED_URLS = new Set(FEATURED.map((f) => f.url));

function normalize(raw, index, slugCounts) {
  const parsed = parseUrl(raw.url);
  const host = parsed ? parsed.hostname.replace(/^www\d?\./, '') : '';
  const monthIdx = MONTHS.indexOf((raw.deadline || '').slice(0, 3));
  let slug = slugify(raw.title);
  slugCounts[slug] = (slugCounts[slug] || 0) + 1;
  if (slugCounts[slug] > 1) slug = `${slug}-${slugCounts[slug]}`;

  const o = {
    id: raw.id,
    slug,
    title: raw.title,
    field: raw.field,
    location: raw.location,
    deadline: raw.deadline,
    grade: raw.grade,
    url: raw.url || '',
    host,
    logo: host ? `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=128` : null,
    category: categorize(raw),
    type: TYPE_BY_ID[raw.type] ? raw.type : typeOf(raw.title),
    org: raw.org || undefined,
    selective: !!raw.selective,
    mode: modeOf(raw.location),
    level: levelOf(raw.grade),
    deadlineMonth: monthIdx >= 0 ? monthIdx : null,
    paid: typeof raw.paid === 'boolean' ? raw.paid : undefined,
    linkKind: linkKindOf(raw.url, parsed),
    featured: FEATURED_URLS.has(raw.url),
    // Records are appended to the list as they are added, so position is the best available proxy for recency.
    addedRank: index,
  };
  o.description = describe(o);
  o.summary = o.description.slice(0, o.description.indexOf('. ') + 1) || o.description;
  o.searchText = `${o.title} ${o.org || ''} ${o.host} ${o.field} ${o.location} ${CATEGORY_BY_SLUG[o.category].full}`.toLowerCase();
  return o;
}

const slugCounts = {};
// Original InternBridge listings first, then programs imported from Snowday.
const RAW = [...INTERNSHIPS, ...SNOWDAY.map((r, i) => ({ ...r, id: INTERNSHIPS.length + i + 1 }))];
export const OPPORTUNITIES = RAW.map((r, i) => normalize(r, i, slugCounts));
export const OPPORTUNITY_BY_SLUG = Object.fromEntries(OPPORTUNITIES.map((o) => [o.slug, o]));

export const COUNTS_BY_CATEGORY = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, OPPORTUNITIES.filter((o) => o.category === c.slug).length]),
);
export const COUNTS_BY_TYPE = Object.fromEntries(
  TYPES.map((t) => [t.id, OPPORTUNITIES.filter((o) => o.type === t.id).length]),
);

export const HAS_PAY_DATA = OPPORTUNITIES.some((o) => o.paid !== undefined);

export const LIVE_STATS = {
  opportunities: OPPORTUNITIES.length,
  fields: CATEGORIES.filter((c) => COUNTS_BY_CATEGORY[c.slug] > 0).length,
  locations: new Set(OPPORTUNITIES.map((o) => o.location)).size,
  organizations: new Set(OPPORTUNITIES.map((o) => o.host).filter(Boolean)).size,
};

/** Months from the current month until this opportunity's usual deadline month (0 = this month). Rolling → null. */
export function monthsUntil(o, now = new Date()) {
  if (o.deadlineMonth == null) return null;
  return (o.deadlineMonth - now.getMonth() + 12) % 12;
}

export function deadlineLabel(o) {
  return o.deadlineMonth == null ? 'Rolling' : MONTHS[o.deadlineMonth];
}

/** Location options grouped for the filter: real values from the data, most common first. */
export const LOCATION_OPTIONS = (() => {
  const counts = {};
  OPPORTUNITIES.forEach((o) => {
    o.location.split('/').map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== 'virtual')
      .forEach((s) => { counts[s] = (counts[s] || 0) + 1; });
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v, n]) => ({ value: v, count: n }));
})();

export const DEADLINE_OPTIONS = [
  { value: '', label: 'Any deadline' },
  { value: 'rolling', label: 'Rolling admissions' },
  { value: 'soon', label: 'Due within 3 months' },
  ...MONTHS.map((m, i) => ({ value: `m${i}`, label: `Usually due in ${MONTH_NAMES[i]}` })),
];

export const SORTS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'deadline', label: 'Deadline (soonest)' },
  { value: 'newest', label: 'Recently added' },
  { value: 'az', label: 'A → Z' },
];

/**
 * filters: { q, category, type, mode, level, deadline, location, paid, sort }
 */
export function filterOpportunities(list, f) {
  const q = (f.q || '').trim().toLowerCase();
  const terms = q ? q.split(/\s+/) : [];
  const now = new Date();
  let out = list.filter((o) => {
    if (f.category && o.category !== f.category) return false;
    if (f.type && o.type !== f.type) return false;
    if (f.mode && o.mode !== f.mode) return false;
    if (f.level && o.level !== f.level) return false;
    if (f.location && !o.location.split('/').map((s) => s.trim()).includes(f.location)) return false;
    if (f.paid === 'paid' && o.paid !== true) return false;
    if (f.paid === 'unpaid' && o.paid !== false) return false;
    if (f.deadline) {
      if (f.deadline === 'rolling' && o.deadlineMonth != null) return false;
      if (f.deadline === 'soon') { const m = monthsUntil(o, now); if (m == null || m > 2) return false; }
      if (f.deadline.startsWith('m') && o.deadlineMonth !== Number(f.deadline.slice(1))) return false;
    }
    if (terms.length && !terms.every((t) => o.searchText.includes(t))) return false;
    return true;
  });

  const sort = f.sort || 'relevance';
  const byTitle = (a, b) => a.title.localeCompare(b.title);
  if (sort === 'az') out = [...out].sort(byTitle);
  else if (sort === 'newest') out = [...out].sort((a, b) => b.addedRank - a.addedRank);
  else if (sort === 'deadline') {
    out = [...out].sort((a, b) => {
      const ma = monthsUntil(a, now); const mb = monthsUntil(b, now);
      return (ma ?? 99) - (mb ?? 99) || byTitle(a, b);
    });
  } else {
    const score = (o) => {
      let s = 0;
      if (q) {
        const t = o.title.toLowerCase();
        if (t.startsWith(q)) s += 6; else if (t.includes(q)) s += 4;
        if (o.host.includes(q)) s += 2;
      }
      if (o.featured) s += 1.5;
      if (o.linkKind === 'program') s += 0.5;
      if (o.linkKind === 'broken') s -= 2;
      return s;
    };
    out = [...out].sort((a, b) => score(b) - score(a) || a.addedRank - b.addedRank);
  }
  return out;
}

/** Recommend unsaved opportunities from the categories a user has saved most. */
export function recommend(savedSlugs, limit = 6) {
  const saved = savedSlugs.map((s) => OPPORTUNITY_BY_SLUG[s]).filter(Boolean);
  if (!saved.length) return [];
  const weight = {};
  saved.forEach((o) => { weight[o.category] = (weight[o.category] || 0) + 2; weight[`t:${o.type}`] = (weight[`t:${o.type}`] || 0) + 1; });
  const savedSet = new Set(savedSlugs);
  return OPPORTUNITIES
    .filter((o) => !savedSet.has(o.slug) && o.linkKind !== 'broken')
    .map((o) => ({ o, s: (weight[o.category] || 0) + (weight[`t:${o.type}`] || 0) + (o.linkKind === 'program' ? 0.3 : 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.o.addedRank - b.o.addedRank)
    .slice(0, limit)
    .map((x) => x.o);
}
