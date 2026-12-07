import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Building2, CalendarDays, GraduationCap, Tag, Globe, Info, AlertTriangle, ArrowRight } from 'lucide-react';
import PageWindow from '../components/os/PageWindow';
import { CategoryIcon } from '../components/os/AppIcon';
import OrgLogo from '../components/os/OrgLogo';
import OpportunityCard, { ApplyLink, SaveButton, ModeChip, DeadlineTile, eligibility, modeLabel } from '../components/opportunity/OpportunityCard';
import { OPPORTUNITY_BY_SLUG, OPPORTUNITIES, TYPE_BY_ID, MONTH_NAMES } from '../lib/opportunities';
import { CATEGORY_BY_SLUG } from '../lib/categories';
import { LINK_AUDIT } from '../data/linkAudit';
import NotFound from './NotFound';

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
      <div className="min-w-0">
        <dt className="eyebrow !text-[10px]">{label}</dt>
        <dd className="mt-0.5 text-[13.5px] font-medium text-slate-900">{children}</dd>
      </div>
    </div>
  );
}

export default function OpportunityDetail() {
  const { slug } = useParams();
  const o = OPPORTUNITY_BY_SLUG[slug];
  const related = useMemo(() => (o
    ? OPPORTUNITIES.filter((x) => x.category === o.category && x.slug !== o.slug && x.linkKind !== 'broken')
      .sort((a, b) => (b.type === o.type) - (a.type === o.type) || a.addedRank - b.addedRank).slice(0, 3)
    : []), [o]);

  if (!o) return <NotFound />;
  const cat = CATEGORY_BY_SLUG[o.category];
  const type = TYPE_BY_ID[o.type];
  const audit = LINK_AUDIT[o.url];

  return (
    <PageWindow title={o.title} icon={<CategoryIcon category={cat} size={20} />} back={`/discover/${cat.slug}`}>
      <div className="relative overflow-hidden border-b border-slate-900/[0.06] px-5 pb-6 pt-6 sm:px-8" style={{ background: `linear-gradient(120deg, ${cat.from}24, ${cat.to}0a 65%, transparent)` }}>
        <cat.Icon className="absolute -right-10 -top-10 h-56 w-56 opacity-[0.06]" style={{ color: cat.to }} aria-hidden="true" />
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-[12px] text-slate-500">
          <Link to="/discover" className="hover:text-slate-900">Discover</Link><span>/</span>
          <Link to={`/discover/${cat.slug}`} className="hover:text-slate-900">{cat.name}</Link><span>/</span>
          <span className="truncate text-slate-700">{o.title}</span>
        </nav>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <OrgLogo opportunity={o} size={72} className="shadow-sm" />
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[12px] text-slate-500">{o.host || 'No website listed'}</div>
            <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[30px]">{o.title}</h1>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link to={`/discover/${cat.slug}`} className="chip h-7 bg-white pl-1 text-slate-700 ring-1 ring-slate-900/10 hover:ring-slate-900/20"><CategoryIcon category={cat} size={20} /> {cat.full}</Link>
              <Link to={`/discover?type=${o.type}`} className="chip h-7 bg-white text-slate-700 ring-1 ring-slate-900/10 hover:ring-slate-900/20">{type.label}</Link>
              <ModeChip mode={o.mode} />
              {o.featured && <span className="chip h-7 bg-[#0b1f4d] text-white">Featured</span>}
            </div>
          </div>
          <DeadlineTile opportunity={o} accent={cat.accent} size="lg" />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <ApplyLink opportunity={o} size="lg" />
          <SaveButton opportunity={o} withLabel className="h-12" />
        </div>
      </div>

      <div className="grid gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">Overview</h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-700">{o.description}</p>

          <dl className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {o.org && <Fact icon={Building2} label="Host organization">{o.org}</Fact>}
            <Fact icon={MapPin} label="Location">{o.location}</Fact>
            <Fact icon={Globe} label="Format">{modeLabel(o.mode)}{o.mode === 'hybrid' ? ' (online or in person)' : ''}</Fact>
            <Fact icon={GraduationCap} label="Eligibility">{eligibility(o)}</Fact>
            <Fact icon={CalendarDays} label="Usual deadline">{o.deadlineMonth == null ? 'Rolling admissions' : MONTH_NAMES[o.deadlineMonth]}</Fact>
            <Fact icon={Tag} label="Type">{type.label}{o.selective ? ' · highly selective' : ''}</Fact>
            <Fact icon={Tag} label="Pay">{o.paid === undefined ? 'Not listed. Check the official page.' : o.paid ? 'Paid' : 'Unpaid'}</Fact>
          </dl>
        </div>

        <aside className="space-y-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-900"><Info className="h-4 w-4 text-blue-600" /> About this link</div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
              {o.linkKind === 'program' && <>This goes to the program’s own page on <span className="font-mono">{o.host}</span>.</>}
              {o.linkKind === 'homepage' && <>We only have the organization’s homepage (<span className="font-mono">{o.host}</span>) for this program. Look for its students, careers or programs section there.</>}
              {o.linkKind === 'broken' && <>The link we had (<span className="break-all font-mono">{o.url}</span>) is not working: {audit?.reason?.toLowerCase()}. We won’t guess a replacement, so search for the official page instead.</>}
              {o.linkKind === 'missing' && <>No official link is listed for this program yet.</>}
            </p>
          </div>
          <div className="flex gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-[12.5px] leading-relaxed text-blue-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            Deadlines are the program’s usual month and can change each year. Always confirm dates and eligibility on the official site before applying.
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="border-t border-slate-900/[0.06] px-5 py-7 sm:px-8" aria-labelledby="more">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="more" className="text-[15px] font-semibold text-slate-900">More in {cat.name}</h2>
            <Link to={`/discover/${cat.slug}`} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-blue-700 hover:text-blue-800">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <OpportunityCard key={r.slug} opportunity={r} />)}
          </div>
        </section>
      )}
    </PageWindow>
  );
}
