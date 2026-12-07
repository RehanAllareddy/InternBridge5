/*
 * Link audit for the URLs in data/mock.js.
 *
 * Last run: 2026-12-07 (scripts/check-links.mjs). Every URL was requested with
 * a browser user agent, following redirects. Only links that are clearly dead
 * are listed here; 403/429 responses (sites that block automated requests) and
 * timeouts were NOT treated as broken.
 *
 * A "broken" entry hides the apply button on its card and shows an
 * unavailable-link state instead. No replacement URLs are guessed: fix a link
 * by correcting it in data/mock.js with the official page, then delete its
 * entry here.
 */
export const LINK_AUDIT_DATE = '2026-12-07';

export const LINK_AUDIT = {
  // Domain no longer resolves (DNS: no records)
  'https://aischolars.org/': { status: 'broken', reason: 'Domain no longer resolves' },
  'https://mmss.lsa.umich.edu/': { status: 'broken', reason: 'Domain no longer resolves' },
  'https://precollege.jhu.edu/': { status: 'broken', reason: 'Domain no longer resolves' },
  'https://precollegiate.stanford.edu/': { status: 'broken', reason: 'Domain no longer resolves' },
  'https://srmp.med.harvard.edu/': { status: 'broken', reason: 'Domain no longer resolves' },
  // Page not found (HTTP 404)
  'https://www.aapt.org/Programs/contests/USAPhO/': { status: 'broken', reason: 'Page not found (404)' },
  'https://www.adidas-group.com/en/careers/': { status: 'broken', reason: 'Page not found (404)' },
  'https://www.siemens.com/us/en/company/education.html': { status: 'broken', reason: 'Page not found (404)' },
  'https://www.un.org/en/model-united-nations': { status: 'broken', reason: 'Page not found (404)' },
  'https://www.uber.com/us/en/careers/': { status: 'broken', reason: 'Page not found (404)' },
  'https://www2.deloitte.com/us/en/pages/careers/articles/join-deloitte.html': { status: 'broken', reason: 'Page not found (404)' },
  // Redirects to a different organization
  'https://careers.twitter.com/': { status: 'broken', reason: 'Now redirects to x.ai/careers, a different organization' },
};
