import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRound, LogOut, Bookmark, CalendarClock, Layers, Trash2, MonitorSmartphone } from 'lucide-react';
import PageWindow from '../components/os/PageWindow';
import AppIcon from '../components/os/AppIcon';
import UserAvatar from '../components/os/UserAvatar';
import OpportunityCard from '../components/opportunity/OpportunityCard';
import { useAuth } from '../context/AuthContext';
import { useSaved } from '../context/SavedContext';
import { useSystem } from '../context/SystemContext';
import { signOutUser } from '../firebase';
import { OPPORTUNITY_BY_SLUG, monthsUntil } from '../lib/opportunities';
import { SYSTEM_APPS } from '../lib/apps';

function Stat({ icon: Icon, value, label, tone }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}><Icon className="h-4 w-4" /></span>
      <div className="mt-3 text-[26px] font-semibold leading-none tracking-tight text-slate-900">{value}</div>
      <div className="mt-1 text-[12px] text-slate-500">{label}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="block text-[13.5px] font-medium text-slate-900">{label}</span>
        <span className="block text-[12.5px] text-slate-500">{description}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 flex-shrink-0 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-slate-300'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
      </button>
    </label>
  );
}

export default function Account() {
  const { user } = useAuth();
  const { saved, clear } = useSaved();
  const { reduceMotion, setReduceMotion } = useSystem();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);

  const items = useMemo(() => saved.map((s) => OPPORTUNITY_BY_SLUG[s]).filter(Boolean), [saved]);
  const dueSoon = useMemo(() => items.filter((o) => { const m = monthsUntil(o); return m != null && m <= 2; })
    .sort((a, b) => monthsUntil(a) - monthsUntil(b)), [items]);
  const fields = new Set(items.map((o) => o.category)).size;
  const since = user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString([], { month: 'long', year: 'numeric' }) : null;

  const handleSignOut = async () => { await signOutUser(); navigate('/'); };

  return (
    <PageWindow title="Account" icon={<AppIcon Icon={UserRound} from="#475569" to="#334155" size={20} />}>
      <div className="grid gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[300px_1fr]">
        {/* Profile */}
        <aside className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white" aria-labelledby="profile">
            <div className="h-20 bg-gradient-to-br from-blue-600 via-indigo-600 to-[#1e3a8a]" />
            <div className="-mt-10 px-5 pb-5">
              <UserAvatar user={user} size={72} className="ring-4 ring-white" />
              <h1 id="profile" className="mt-3 text-[19px] font-semibold tracking-tight text-slate-900">{user?.displayName || 'Your account'}</h1>
              <div className="truncate text-[13px] text-slate-500">{user?.email}</div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip bg-slate-100 text-slate-700">Signed in with Google</span>
                {since && <span className="chip bg-slate-100 text-slate-700">Member since {since}</span>}
              </div>
              <button type="button" onClick={handleSignOut} className="btn btn-outline mt-4 w-full"><LogOut className="h-4 w-4" /> Sign out</button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-4" aria-labelledby="apps">
            <h2 id="apps" className="eyebrow mb-2">Quick launch</h2>
            <div className="grid grid-cols-4 gap-1">
              {['discover', 'match', 'research', 'competitions', 'fellowships', 'scholarships', 'saved', 'partners'].map((id) => {
                const a = SYSTEM_APPS[id];
                return (
                  <Link key={id} to={a.to} className="flex flex-col items-center gap-1 rounded-xl py-2 text-center hover:bg-slate-900/[0.04]">
                    <AppIcon Icon={a.Icon} from={a.from} to={a.to2} size={34} />
                    <span className="text-[10.5px] font-medium text-slate-600">{a.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </aside>

        {/* Dashboard */}
        <div className="min-w-0 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <Stat icon={Bookmark} value={items.length} label="Saved" tone="bg-blue-50 text-blue-700" />
            <Stat icon={CalendarClock} value={dueSoon.length} label="Due within 3 months" tone="bg-indigo-50 text-indigo-700" />
            <Stat icon={Layers} value={fields} label="Fields explored" tone="bg-blue-50 text-blue-600" />
          </div>

          <section aria-labelledby="upcoming">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="upcoming" className="text-[15px] font-semibold text-slate-900">Coming up from your saved list</h2>
              <Link to="/saved" className="text-[12.5px] font-medium text-blue-700 hover:text-blue-800">All saved</Link>
            </div>
            {dueSoon.length ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-2">
                {dueSoon.map((o) => <OpportunityCard key={o.slug} opportunity={o} variant="row" />)}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-4 py-6 text-center text-[13px] text-slate-500">
                {items.length ? 'None of your saved programs usually close in the next three months.' : <>Save programs from <Link to="/discover" className="font-medium text-blue-700">Discover</Link> to see upcoming deadlines here.</>}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white px-5 py-2" aria-labelledby="settings">
            <h2 id="settings" className="pt-3 text-[15px] font-semibold text-slate-900">Settings</h2>
            <div className="divide-y divide-slate-100">
              <Toggle
                checked={reduceMotion}
                onChange={setReduceMotion}
                label="Reduce motion"
                description="Turn off window animations and transitions on this device."
              />
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="flex items-start gap-2.5">
                  <MonitorSmartphone className="mt-0.5 h-4 w-4 text-slate-400" />
                  <span>
                    <span className="block text-[13.5px] font-medium text-slate-900">Saved list storage</span>
                    <span className="block text-[12.5px] text-slate-500">Saved programs are kept in this browser for your account and don’t sync between devices yet.</span>
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="block text-[13.5px] font-medium text-slate-900">Clear saved list</span>
                  <span className="block text-[12.5px] text-slate-500">Removes all {items.length} saved programs from this browser.</span>
                </span>
                {confirmClear ? (
                  <span className="flex gap-2">
                    <button type="button" onClick={() => setConfirmClear(false)} className="btn btn-sm btn-ghost">Cancel</button>
                    <button type="button" onClick={() => { clear(); setConfirmClear(false); }} className="btn btn-sm bg-rose-600 text-white hover:bg-rose-500">Yes, clear</button>
                  </span>
                ) : (
                  <button type="button" disabled={!items.length} onClick={() => setConfirmClear(true)} className="btn btn-sm btn-outline"><Trash2 className="h-3.5 w-3.5" /> Clear</button>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </PageWindow>
  );
}
