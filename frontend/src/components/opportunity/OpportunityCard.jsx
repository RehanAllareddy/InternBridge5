import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Wifi, Building2, Shuffle, GraduationCap, Bookmark, ArrowUpRight, Link2Off, Search } from 'lucide-react';
import { CATEGORY_BY_SLUG } from '../../lib/categories';
import { TYPE_BY_ID, MONTHS, MODES, LEVELS } from '../../lib/opportunities';
import { useSaved } from '../../context/SavedContext';
import OrgLogo from '../os/OrgLogo';
import { CategoryIcon } from '../os/AppIcon';

const MODE_META = {
  remote: { Icon: Wifi, cls: 'bg-blue-50 text-blue-800 ring-blue-600/15' },
  hybrid: { Icon: Shuffle, cls: 'bg-indigo-50 text-indigo-800 ring-indigo-600/15' },
  'in-person': { Icon: Building2, cls: 'bg-slate-100 text-slate-700 ring-slate-600/15' },
};
export const modeLabel = (m) => MODES.find((x) => x.id === m)?.label;
export const levelLabel = (l) => LEVELS.find((x) => x.id === l)?.label;
/** "High school", or "High school · 11–12" when the listing is more specific than the level. */
export const eligibility = (o) => (/^(hs|college)$/i.test(o.grade.trim()) ? levelLabel(o.level) : `${levelLabel(o.level)} · ${o.grade}`);

export function ModeChip({ mode }) {
  const { Icon, cls } = MODE_META[mode];
  return <span className={`chip ring-1 ring-inset ${cls}`}><Icon className="h-3 w-3" />{modeLabel(mode)}</span>;
}

/** Little tear-off calendar showing the usual deadline month. */
export function DeadlineTile({ opportunity, accent, size = 'md' }) {
  const rolling = opportunity.deadlineMonth == null;
  const big = size === 'lg';
  return (
    <div
      className={`flex flex-shrink-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white text-center shadow-sm ${big ? 'w-16' : 'w-12'}`}
      title={rolling ? 'Rolling admissions' : `Usually due in ${MONTHS[opportunity.deadlineMonth]}`}
    >
      <div className={`font-mono font-semibold uppercase tracking-wider text-white ${big ? 'py-1 text-[10px]' : 'py-0.5 text-[8.5px]'}`} style={{ background: rolling ? '#64748b' : accent }}>
        {rolling ? 'Open' : 'Due'}
      </div>
      <div className={`font-semibold text-slate-800 ${big ? 'py-1.5 text-[17px]' : 'py-1 text-[12.5px]'} ${rolling ? '!text-[10.5px] !py-[0.4rem] text-slate-600' : ''}`}>
        {rolling ? 'Rolling' : MONTHS[opportunity.deadlineMonth]}
      </div>
    </div>
  );
}

export function SaveButton({ opportunity, className = '', withLabel = false }) {
  const { isSaved, toggle, enabled } = useSaved();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = isSaved(opportunity.slug);
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!enabled) { navigate('/login', { state: { from: location } }); return; }
    toggle(opportunity.slug);
  };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${opportunity.title} from saved` : `Save ${opportunity.title}`}
      title={enabled ? (saved ? 'Saved' : 'Save') : 'Sign in to save'}
      className={`btn ${withLabel ? 'btn-outline' : 'btn-ghost h-9 w-9 px-0'} ${saved ? '!text-blue-700' : ''} ${className}`}
    >
      <Bookmark className={`h-4 w-4 transition-transform ${saved ? 'scale-110 fill-blue-600 text-blue-600' : ''}`} />
      {withLabel && (saved ? 'Saved' : 'Save')}
    </button>
  );
}

/**
 * The official link. Opens in a new tab. Homepage-only links are labelled as
 * such; links the audit found dead are replaced by an unavailable state with
 * a search fallback (never a guessed URL).
 */
export function ApplyLink({ opportunity, size = 'sm', className = '' }) {
  const sz = size === 'lg' ? 'btn-lg' : size === 'md' ? '' : 'btn-sm';
  if (opportunity.linkKind === 'missing' || opportunity.linkKind === 'broken') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        <span className={`btn ${sz} cursor-not-allowed border border-dashed border-slate-300 bg-slate-50 text-slate-500`} title="The listed link is not working">
          <Link2Off className="h-3.5 w-3.5" /> Link unavailable
        </span>
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(`${opportunity.title} official application`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn ${sz} btn-ghost`}
        >
          <Search className="h-3.5 w-3.5" /> Search for it
        </a>
      </div>
    );
  }
  const homepage = opportunity.linkKind === 'homepage';
  return (
    <a
      href={opportunity.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`btn ${sz} ${homepage ? 'btn-outline' : 'btn-primary'} ${className}`}
      title={homepage ? `Opens ${opportunity.host} (organization homepage)` : `Opens ${opportunity.host}`}
    >
      {homepage ? 'Official site' : 'View & apply'} <ArrowUpRight className="h-3.5 w-3.5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default function OpportunityCard({ opportunity: o, variant = 'default' }) {
  const cat = CATEGORY_BY_SLUG[o.category];
  const type = TYPE_BY_ID[o.type];

  if (variant === 'featured') {
    return (
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 [transition-timing-function:var(--ease-out)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(15,23,42,0.35)]">
        <div className="relative h-20 overflow-hidden" style={{ background: `linear-gradient(135deg, ${cat.from}, ${cat.to})` }}>
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:14px_14px]" />
          <cat.Icon className="absolute -right-3 -top-3 h-24 w-24 opacity-20" style={{ color: cat.glyph }} strokeWidth={1.4} />
          <span className="absolute left-4 top-3 chip bg-white/20 text-white backdrop-blur">{cat.name}</span>
        </div>
        <div className="relative z-[1] -mt-6 flex items-end justify-between px-4">
          <OrgLogo opportunity={o} size={48} className="shadow-md ring-4 ring-white" />
          <DeadlineTile opportunity={o} accent={cat.accent} />
        </div>
        <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
          <div className="font-mono text-[11px] text-slate-500">{o.host}</div>
          <Link to={`/opportunity/${o.slug}`} className="mt-0.5 text-[15.5px] font-semibold leading-snug tracking-tight text-slate-900 after:absolute after:inset-0 hover:text-blue-700">
            {o.title}
          </Link>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <ModeChip mode={o.mode} />
            <span className="chip bg-slate-100 text-slate-700">{type.label}</span>
            <span className="chip bg-slate-100 text-slate-700">{levelLabel(o.level)}</span>
          </div>
          <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-4">
            <ApplyLink opportunity={o} />
            <SaveButton opportunity={o} />
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'row') {
    return (
      <article className="group relative flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-slate-900/[0.04]">
        <OrgLogo opportunity={o} size={36} />
        <div className="min-w-0 flex-1">
          <Link to={`/opportunity/${o.slug}`} className="block truncate text-[13.5px] font-semibold text-slate-900 after:absolute after:inset-0">{o.title}</Link>
          <div className="truncate text-[11.5px] text-slate-500">{type.label} · {o.location} · {levelLabel(o.level)}</div>
        </div>
        <span className={`chip ${o.deadlineMonth == null ? 'bg-slate-100 text-slate-600' : 'bg-blue-50 text-blue-800'}`}>
          {o.deadlineMonth == null ? 'Rolling' : `Due ${MONTHS[o.deadlineMonth]}`}
        </span>
      </article>
    );
  }

  return (
    <article
      className="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 [transition-timing-function:var(--ease-out)] hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_36px_-14px_rgba(15,23,42,0.3)]"
    >
      <span className="absolute inset-y-4 left-0 w-[3px] rounded-r-full opacity-0 transition-opacity group-hover:opacity-100" style={{ background: cat.accent }} aria-hidden="true" />
      <div className="flex items-start gap-3">
        <OrgLogo opportunity={o} size={44} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-mono text-[11px] text-slate-500">{o.host || 'No website listed'}</div>
          <h3 className="mt-0.5 text-[15px] font-semibold leading-snug tracking-tight text-slate-900">
            <Link to={`/opportunity/${o.slug}`} className="after:absolute after:inset-0 hover:text-blue-700 focus-visible:outline-none">
              {o.title}
            </Link>
          </h3>
        </div>
        <DeadlineTile opportunity={o} accent={cat.accent} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="chip bg-slate-100 pl-1 text-slate-700">
          <CategoryIcon category={cat} size={16} />
          {cat.name}
        </span>
        <span className="chip bg-slate-100 text-slate-700">{type.label}</span>
        {o.featured && <span className="chip bg-[#0b1f4d] text-white">Featured</span>}
      </div>

      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-600">{o.summary}</p>

      <dl className="mt-3 grid grid-cols-1 gap-1.5 text-[12px] text-slate-600">
        <div className="flex items-center gap-1.5"><dt className="sr-only">Location</dt><MapPin className="h-3.5 w-3.5 text-slate-400" /><dd className="truncate">{o.location}</dd><span className="ml-auto"><ModeChip mode={o.mode} /></span></div>
        <div className="flex items-center gap-1.5"><dt className="sr-only">Eligibility</dt><GraduationCap className="h-3.5 w-3.5 text-slate-400" /><dd>{eligibility(o)}</dd>{o.paid !== undefined && <span className="ml-auto chip bg-slate-100 text-slate-700">{o.paid ? 'Paid' : 'Unpaid'}</span>}</div>
      </dl>

      <div className="min-h-[0.875rem] flex-1" aria-hidden="true" />
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <ApplyLink opportunity={o} />
        <SaveButton opportunity={o} />
      </div>
    </article>
  );
}
