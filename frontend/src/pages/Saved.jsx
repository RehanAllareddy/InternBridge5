import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass } from 'lucide-react';
import PageWindow from '../components/os/PageWindow';
import AppIcon, { CategoryIcon } from '../components/os/AppIcon';
import OpportunityCard from '../components/opportunity/OpportunityCard';
import { useSaved } from '../context/SavedContext';
import { OPPORTUNITY_BY_SLUG, monthsUntil, recommend } from '../lib/opportunities';
import { CATEGORY_BY_SLUG } from '../lib/categories';

const SORTS = [
  { id: 'recent', label: 'Recently saved' },
  { id: 'deadline', label: 'Deadline' },
];

export default function Saved() {
  const { saved } = useSaved();
  const [sort, setSort] = useState('recent');
  const items = useMemo(() => {
    const list = saved.map((s) => OPPORTUNITY_BY_SLUG[s]).filter(Boolean);
    if (sort === 'deadline') return [...list].sort((a, b) => (monthsUntil(a) ?? 99) - (monthsUntil(b) ?? 99));
    return list;
  }, [saved, sort]);
  const byCategory = useMemo(() => {
    const m = {};
    items.forEach((o) => { m[o.category] = (m[o.category] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [items]);
  const recs = useMemo(() => recommend(saved, 3), [saved]);

  return (
    <PageWindow title="Saved" icon={<AppIcon Icon={Bookmark} from="#2563eb" to="#1d4ed8" size={20} />}>
      <div className="border-b border-slate-900/[0.06] px-5 py-6 sm:px-8" style={{ background: 'linear-gradient(120deg, #2563eb1a, #1d4ed808 60%, transparent)' }}>
        <div className="flex flex-wrap items-center gap-4">
          <AppIcon Icon={Bookmark} from="#2563eb" to="#1d4ed8" size={56} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">Saved opportunities</h1>
            <p className="text-[13.5px] text-slate-600">{items.length ? `${items.length} saved · stored in this browser` : 'Bookmark programs to keep track of them here.'}</p>
          </div>
          {items.length > 1 && (
            <div className="segmented" role="group" aria-label="Sort saved">
              {SORTS.map((s) => <button key={s.id} type="button" aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}
            </div>
          )}
        </div>
        {byCategory.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {byCategory.map(([slug, n]) => (
              <span key={slug} className="chip h-7 bg-white pl-1 text-slate-700 ring-1 ring-slate-900/10"><CategoryIcon category={CATEGORY_BY_SLUG[slug]} size={20} /> {CATEGORY_BY_SLUG[slug].name} · {n}</span>
            ))}
          </div>
        )}
      </div>

      <div className="px-5 py-6 sm:px-8">
        {items.length === 0 ? (
          <div className="mx-auto max-w-md py-12 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50"><Bookmark className="h-6 w-6 text-blue-600" /></span>
            <h2 className="mt-4 text-[17px] font-semibold text-slate-900">Nothing saved yet</h2>
            <p className="mt-1.5 text-[13.5px] text-slate-600">Tap the bookmark on any opportunity to save it for later.</p>
            <Link to="/discover" className="btn btn-primary mt-5"><Compass className="h-4 w-4" /> Browse opportunities</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((o) => <OpportunityCard key={o.slug} opportunity={o} />)}
          </div>
        )}

        {recs.length > 0 && (
          <section className="mt-10" aria-labelledby="recs">
            <h2 id="recs" className="mb-3 text-[15px] font-semibold text-slate-900">Because you saved these</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {recs.map((o) => <OpportunityCard key={o.slug} opportunity={o} variant="featured" />)}
            </div>
          </section>
        )}
      </div>
    </PageWindow>
  );
}
