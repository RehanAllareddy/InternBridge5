import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Handshake, Sparkles, Network } from 'lucide-react';
import PageWindow from '../components/os/PageWindow';
import AppIcon from '../components/os/AppIcon';
import { PARTNERS } from '../data/partners';

const PARTNER_FORM = 'https://form.typeform.com/to/qzET9mgP';

function PartnerLogo({ partner, size = 64 }) {
  const [err, setErr] = useState(false);
  const style = { width: size, height: size };
  if (partner.logo && !err) {
    return <img src={partner.logo} alt="" loading="lazy" onError={() => setErr(true)} style={style} className="flex-shrink-0 rounded-2xl border border-slate-200/80 bg-white object-cover" />;
  }
  return (
    <span style={style} className={`flex flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${partner.gradient} text-[13px] font-semibold text-white`}>{partner.initials}</span>
  );
}

function PartnerCard({ partner }) {
  const external = partner.url && partner.url !== '#';
  const body = (
    <>
      <div className="flex items-start gap-4">
        <PartnerLogo partner={partner} />
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-blue-700">{partner.tagline}</div>
          <h3 className="mt-1 text-[17px] font-semibold leading-snug tracking-tight text-slate-900">{partner.name}</h3>
          <span className="chip mt-2 bg-slate-100 text-slate-600">{partner.category}</span>
        </div>
        {external && <ArrowUpRight className="h-4 w-4 flex-shrink-0 text-slate-300 transition-colors group-hover:text-blue-600" />}
      </div>
      <p className="mt-4 text-[13.5px] leading-relaxed text-slate-600">{partner.description}</p>
      {external && <div className="mt-3 truncate font-mono text-[11px] text-slate-400">{new URL(partner.url).hostname.replace(/^www\./, '')}</div>}
    </>
  );
  const cls = 'group block h-full rounded-2xl border border-slate-200/80 bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-14px_rgba(15,23,42,0.3)]';
  return external
    ? <a href={partner.url} target="_blank" rel="noopener noreferrer" className={cls}>{body}<span className="sr-only"> (opens in a new tab)</span></a>
    : <div className={cls}>{body}</div>;
}

export default function Partners() {
  return (
    <PageWindow title="Partners" icon={<AppIcon Icon={Handshake} from="#3b82f6" to="#2563eb" size={20} />}>
      <section className="px-5 pb-8 pt-10 sm:px-10" style={{ background: 'linear-gradient(120deg, #3b82f61f, #2563eb0d 60%, transparent)' }}>
        <div className="flex items-center gap-3">
          <AppIcon Icon={Handshake} from="#3b82f6" to="#2563eb" size={44} />
          <span className="eyebrow">Our network</span>
        </div>
        <h1 className="mt-5 text-[clamp(30px,5vw,52px)] font-semibold leading-[1.05] tracking-[-0.03em] text-slate-900">Trusted <span className="text-blue-600">partners.</span></h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-600">
          We collaborate with student organizations, research journals, and career networks to connect ambitious students with meaningful opportunities.
        </p>
      </section>

      <section className="px-5 pt-2 sm:px-10">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-[#1e1b4b] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:18px_18px]" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-blue-100">Join the network</div>
              <h2 className="mt-2 text-[26px] font-semibold tracking-tight sm:text-[32px]">Partner with InternBridge</h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-blue-50/90">Reach motivated students nationwide. List opportunities, host featured programs, and shape the next generation of talent.</p>
            </div>
            <a href={PARTNER_FORM} target="_blank" rel="noopener noreferrer" className="btn btn-lg flex-shrink-0 bg-white text-slate-900 hover:bg-blue-50">Get in touch <ArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>

      <section className="px-5 py-8 sm:px-10" aria-labelledby="all-partners">
        <h2 id="all-partners" className="eyebrow mb-4">All partners · {PARTNERS.length}</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {PARTNERS.map((p) => <PartnerCard key={p.id} partner={p} />)}
        </div>
      </section>

      <section className="border-t border-slate-900/[0.06] px-5 py-10 sm:px-10">
        <div className="eyebrow">Why partner</div>
        <h2 className="mt-2 text-[22px] font-semibold tracking-tight text-slate-900">What you get</h2>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { Icon: Handshake, t: 'Become a partner', d: 'Offer mentorship and internship pathways to the next generation of motivated, driven students.', c: ['#3b82f6', '#2563eb'] },
            { Icon: Sparkles, t: 'Featured programs', d: 'Get spotlighted on the desktop and in Discover with featured opportunity placements.', c: ['#3b82f6', '#1e40af'] },
            { Icon: Network, t: 'Talent pipeline', d: 'Build early relationships with high-potential high school and college students.', c: ['#2563eb', '#1e3a8a'] },
          ].map(({ Icon, t, d, c }) => (
            <div key={t} className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <AppIcon Icon={Icon} from={c[0]} to={c[1]} size={40} />
              <h3 className="mt-4 text-[16px] font-semibold text-slate-900">{t}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </PageWindow>
  );
}
