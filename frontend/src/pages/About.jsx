import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, GraduationCap, Compass, Info } from 'lucide-react';
import PageWindow from '../components/os/PageWindow';
import AppIcon from '../components/os/AppIcon';
import { BrandTile } from '../components/os/Brand';
import { IMPACT } from '../data/mock';
import { LIVE_STATS } from '../lib/opportunities';
import { useAuth } from '../context/AuthContext';

export default function About() {
  const { user } = useAuth();
  return (
    <PageWindow title="About InternBridge" icon={<AppIcon Icon={Info} from="#475569" to="#1e293b" size={20} />}>
      {/* Hero */}
      <section className="relative overflow-hidden px-5 pb-10 pt-10 sm:px-10" style={{ background: 'linear-gradient(120deg, #2563eb1f, #6366f10d 60%, transparent)' }}>
        <div className="flex items-center gap-3">
          <BrandTile size={44} />
          <span className="eyebrow">About us</span>
        </div>
        <h1 className="mt-5 max-w-3xl text-[clamp(30px,5vw,52px)] font-semibold leading-[1.05] tracking-[-0.03em] text-slate-900">
          Bridging students to <span className="text-blue-600">opportunity.</span>
        </h1>
        <p className="mt-5 max-w-2xl font-mono text-[15px] leading-relaxed text-slate-600">
          InternBridge is a curated directory of internship, research and competition opportunities for high school and college students. We believe every student deserves access to real-world experience that shapes their future.
        </p>
      </section>

      {/* Pillars */}
      <section className="grid grid-cols-1 gap-3 px-5 py-8 sm:px-10 md:grid-cols-3">
        {[
          { Icon: ShieldCheck, t: 'Curated quality', d: 'Every opportunity is hand-picked and links to its official site, so students only see real programs.', c: ['#2563eb', '#1e3a8a'] },
          { Icon: GraduationCap, t: 'Student-first', d: 'Built for high school and college students, with filters for eligibility, format and timing.', c: ['#3b82f6', '#1d4ed8'] },
          { Icon: Compass, t: 'Career discovery', d: `Explore ${LIVE_STATS.fields} career fields, from STEM to the arts, before you choose a college path.`, c: ['#1e3a8a', '#0f2257'] },
        ].map(({ Icon, t, d, c }) => (
          <div key={t} className="rounded-2xl border border-slate-200/80 bg-white p-6 transition-shadow hover:shadow-md">
            <AppIcon Icon={Icon} from={c[0]} to={c[1]} size={44} />
            <h2 className="mt-4 text-[16px] font-semibold text-slate-900">{t}</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      {/* Mission */}
      <section className="grid gap-8 border-t border-slate-900/[0.06] px-5 py-10 sm:px-10 lg:grid-cols-2">
        <div>
          <div className="eyebrow">Our mission</div>
          <h2 className="mt-3 text-[clamp(24px,3.4vw,36px)] font-semibold leading-tight tracking-tight text-slate-900">
            Democratize access to <span className="text-blue-600">career-building</span> experiences.
          </h2>
        </div>
        <div>
          <p className="text-[15px] leading-relaxed text-slate-600">
            No matter your background, zip code, or connections, the right internship is out there for you. We believe every student deserves the chance to explore, grow, and bridge the gap between where they are and where they want to be.
          </p>
          <Link to={user ? '/discover' : '/login'} className="btn btn-dark mt-6">Start exploring <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* Values */}
      <section className="border-t border-slate-900/[0.06] px-5 py-10 sm:px-10">
        <h2 className="text-[20px] font-semibold tracking-tight text-slate-900">What we stand for</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            { n: '01', t: 'Access', d: 'Internship opportunities should not be gatekept by geography, income, or school prestige. We break down those barriers.' },
            { n: '02', t: 'Rigor', d: 'We hold our listings to high standards. Every opportunity reflects serious professional engagement and growth potential.' },
            { n: '03', t: 'Community', d: 'InternBridge is a student-first network. We build genuine pathways, not resume-padding shortcuts.' },
          ].map((v) => (
            <div key={v.n} className="border-t-2 border-slate-900 pt-4">
              <div className="font-mono text-[12px] text-slate-500">{v.n}</div>
              <h3 className="mt-2 text-[17px] font-semibold text-slate-900">{v.t}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">{v.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Numbers */}
      <section className="border-t border-slate-900/[0.06] px-5 py-10 sm:px-10">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            [LIVE_STATS.opportunities, 'Opportunities listed'],
            [LIVE_STATS.fields, 'Career fields'],
            [LIVE_STATS.organizations, 'Organizations'],
            ['100%', 'Free access'],
          ].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-slate-900 p-5 text-white">
              <div className="text-[34px] font-semibold leading-none tracking-tight">{v}</div>
              <div className="mt-2 font-mono text-[10.5px] uppercase tracking-wider text-white/60">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="text-[26px] font-semibold tracking-tight text-slate-900">{s.value}</div>
              <div className="mt-1 text-[12px] font-semibold text-blue-700">{s.label}</div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Founder */}
      <section className="border-t border-slate-900/[0.06] px-5 py-10 sm:px-10">
        <div className="eyebrow">Meet the founder</div>
        <div className="mt-5 grid items-start gap-8 lg:grid-cols-[240px_1fr]">
          <div className="flex aspect-square w-full max-w-[240px] flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-[#0b1326] via-blue-800 to-indigo-600 text-white shadow-xl">
            <div className="text-[64px] font-semibold tracking-tight">RA</div>
            <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.3em] text-blue-200">Founder</div>
          </div>
          <div>
            <h2 className="text-[clamp(26px,4vw,40px)] font-semibold tracking-tight text-slate-900">Rehan <span className="text-blue-600">Allareddy</span></h2>
            <div className="mt-1 font-mono text-[12.5px] text-slate-500">Founder &amp; CEO · InternBridge</div>
            <div className="mt-5 max-w-2xl space-y-4 text-[15px] leading-relaxed text-slate-700">
              <p>Rehan Allareddy is the founder of InternBridge — a platform built from the conviction that ambition shouldn&apos;t be limited by zip code, connections, or background. As a high school student himself, Rehan saw first-hand how difficult it was for students to discover serious, real-world internship opportunities outside the usual networks.</p>
              <p>He started InternBridge to fix that. What began as a personal spreadsheet of opportunities has grown into a curated directory used by students across the country, surfacing pathways into STEM, medicine, business, the arts, and beyond.</p>
              <p>Beyond InternBridge, Rehan is passionate about education access, youth entrepreneurship, and building tools that compound opportunity for the next generation. His mission is simple: make sure every student who is hungry to learn can find a door that opens.</p>
            </div>
          </div>
        </div>
      </section>
    </PageWindow>
  );
}
