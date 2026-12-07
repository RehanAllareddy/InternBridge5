import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Check, RefreshCw, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import PageWindow from '../components/os/PageWindow';
import AppIcon, { CategoryIcon } from '../components/os/AppIcon';
import OpportunityCard from '../components/opportunity/OpportunityCard';
import { CATEGORIES, CATEGORY_BY_SLUG } from '../lib/categories';
import { OPPORTUNITIES, COUNTS_BY_CATEGORY } from '../lib/opportunities';
import { usePrefersReducedMotion } from '../context/SystemContext';

const GRADES = [
  { id: 'HS', label: 'High school', sub: 'Grades 9–12' },
  { id: 'College', label: 'College', sub: 'Undergraduate' },
  { id: 'Any', label: "I'm flexible", sub: 'Show me everything' },
];
const LOCATION_PREFS = [
  { id: 'Virtual', label: 'Remote', sub: 'Online or hybrid programs' },
  { id: 'InPerson', label: 'In person', sub: 'On-site programs' },
  { id: 'Any', label: 'Either works', sub: 'Maximum options' },
];
const TIMING = [
  { id: 'Rolling', label: 'Open now', sub: 'Rolling admissions' },
  { id: 'Deadline', label: 'Fixed deadline', sub: 'Plan ahead' },
  { id: 'Any', label: 'Any timing', sub: 'No preference' },
];

/** Same scoring as before, on the normalized fields. */
function scoreOpportunity(o, prefs) {
  let score = 0;
  if (prefs.interests.length === 0 || prefs.interests.includes(o.category)) score += 3;
  if (prefs.grade === 'HS' && o.level === 'hs') score += 2;
  else if (prefs.grade === 'College' && o.level === 'college') score += 2;
  else if (prefs.grade === 'Any') score += 1;
  const online = o.mode !== 'in-person';
  if (prefs.location === 'Virtual' && online) score += 2;
  else if (prefs.location === 'InPerson' && o.mode !== 'remote') score += 2;
  else if (prefs.location === 'Any') score += 1;
  const rolling = o.deadlineMonth == null;
  if (prefs.timing === 'Rolling' && rolling) score += 1;
  else if (prefs.timing === 'Deadline' && !rolling) score += 1;
  else if (prefs.timing === 'Any') score += 0.5;
  if (o.linkKind === 'broken') score -= 3;
  return score;
}

function OptionCards({ options, value, onChange }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {options.map((g) => {
        const active = value === g.id;
        return (
          <button
            key={g.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(g.id)}
            className={`rounded-2xl border p-5 text-left transition-all ${active ? 'border-blue-600 bg-blue-600 text-white shadow-[0_10px_30px_-10px_rgba(37,99,235,0.7)]' : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:shadow-sm'}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold">{g.label}</span>
              {active && <Check className="h-4 w-4" />}
            </div>
            <div className={`mt-1 text-[12.5px] ${active ? 'text-blue-100' : 'text-slate-500'}`}>{g.sub}</div>
          </button>
        );
      })}
    </div>
  );
}

export default function Survey() {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState([]);
  const [grade, setGrade] = useState('');
  const [location, setLocation] = useState('');
  const [timing, setTiming] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleInterest = (t) => setInterests((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const matches = useMemo(() => {
    if (!submitted) return [];
    const prefs = { interests, grade, location, timing };
    return OPPORTUNITIES.map((o) => ({ o, s: scoreOpportunity(o, prefs) }))
      .sort((a, b) => b.s - a.s || a.o.addedRank - b.o.addedRank)
      .slice(0, 12)
      .map((x) => x.o);
  }, [submitted, interests, grade, location, timing]);

  const reset = () => {
    setInterests([]); setGrade(''); setLocation(''); setTiming('');
    setSubmitted(false); setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const canNext = { 1: interests.length > 0, 2: !!grade, 3: !!location, 4: !!timing }[step];
  const icon = <AppIcon Icon={Sparkles} from="#3b82f6" to="#1e40af" size={20} />;
  const anim = {
    initial: reduced ? false : { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: reduced ? { opacity: 0 } : { opacity: 0, x: -24 },
    transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
  };

  if (submitted) {
    return (
      <PageWindow title="Match — your results" icon={icon}>
        <div className="border-b border-slate-900/[0.06] px-5 py-7 sm:px-8" style={{ background: 'linear-gradient(120deg, #3b82f61a, #1e40af0d 60%, transparent)' }}>
          <div className="eyebrow flex items-center gap-1.5"><Sparkles className="h-3 w-3 text-blue-600" /> Your matches</div>
          <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-slate-900 sm:text-[30px]">Top {matches.length} opportunities for you</h1>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {interests.map((t) => (
              <span key={t} className="chip h-7 bg-white pl-1 text-slate-700 ring-1 ring-slate-900/10"><CategoryIcon category={CATEGORY_BY_SLUG[t]} size={20} /> {CATEGORY_BY_SLUG[t].name}</span>
            ))}
            <span className="chip h-7 bg-slate-100 text-slate-700">{GRADES.find((g) => g.id === grade)?.label}</span>
            <span className="chip h-7 bg-slate-100 text-slate-700">{LOCATION_PREFS.find((g) => g.id === location)?.label}</span>
            <span className="chip h-7 bg-slate-100 text-slate-700">{TIMING.find((g) => g.id === timing)?.label}</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={reset} className="btn btn-outline"><RefreshCw className="h-4 w-4" /> Retake</button>
            <Link to="/discover" className="btn btn-dark">Browse all <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 px-5 py-6 sm:grid-cols-2 sm:px-8 xl:grid-cols-3">
          {matches.map((o, i) => (
            <motion.div key={o.slug} initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : i * 0.04, duration: 0.3 }} className="relative">
              {i < 3 && <span className="absolute -top-2 right-3 z-10 chip bg-[#0b1f4d] font-semibold text-white shadow">Top match</span>}
              <OpportunityCard opportunity={o} />
            </motion.div>
          ))}
        </div>
      </PageWindow>
    );
  }

  return (
    <PageWindow title="Match" icon={icon}>
      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
        <div className="eyebrow flex items-center gap-1.5"><Sparkles className="h-3 w-3 text-blue-600" /> Find your match</div>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-slate-900 sm:text-[34px]">What are you into?</h1>
        <p className="mt-1.5 text-[14px] text-slate-600">Four quick questions and we’ll rank the opportunities that fit your interests, level and timing.</p>

        <div className="mt-6 flex items-center gap-1.5" aria-label={`Step ${step} of 4`}>
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500" style={{ width: step >= s ? '100%' : '0%' }} />
            </div>
          ))}
        </div>
        <div className="mt-2 font-mono text-[11px] text-slate-500">Step {step} of 4</div>

        <div className="mt-6 min-h-[300px]">
          <AnimatePresence mode="wait">
            <motion.div key={step} {...anim}>
              {step === 1 && (
                <>
                  <h2 className="text-[19px] font-semibold text-slate-900">Pick the fields that excite you</h2>
                  <p className="mt-1 text-[13px] text-slate-500">Choose as many as you like.</p>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {CATEGORIES.filter((c) => COUNTS_BY_CATEGORY[c.slug] > 0).map((c) => {
                      const active = interests.includes(c.slug);
                      return (
                        <button key={c.slug} type="button" aria-pressed={active} onClick={() => toggleInterest(c.slug)}
                          className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${active ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                          <CategoryIcon category={c} size={32} />
                          <span className="min-w-0 flex-1 text-[13px] font-medium leading-tight text-slate-800">{c.name}</span>
                          {active && <Check className="h-4 w-4 flex-shrink-0 text-blue-600" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              {step === 2 && (<><h2 className="mb-5 text-[19px] font-semibold text-slate-900">What’s your level?</h2><OptionCards options={GRADES} value={grade} onChange={setGrade} /></>)}
              {step === 3 && (<><h2 className="mb-5 text-[19px] font-semibold text-slate-900">Where do you want to work?</h2><OptionCards options={LOCATION_PREFS} value={location} onChange={setLocation} /></>)}
              {step === 4 && (<><h2 className="mb-5 text-[19px] font-semibold text-slate-900">When can you apply?</h2><OptionCards options={TIMING} value={timing} onChange={setTiming} /></>)}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 1} className="btn btn-ghost"><ArrowLeft className="h-4 w-4" /> Back</button>
          {step < 4 ? (
            <button type="button" disabled={!canNext} onClick={() => setStep((s) => s + 1)} className="btn btn-dark">Continue <ArrowRight className="h-4 w-4" /></button>
          ) : (
            <button type="button" disabled={!canNext} onClick={() => { setSubmitted(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="btn btn-primary">Show my matches <Sparkles className="h-4 w-4" /></button>
          )}
        </div>
      </div>
    </PageWindow>
  );
}
