import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import PageWindow from '../components/os/PageWindow';
import AppIcon from '../components/os/AppIcon';

export default function NotFound() {
  return (
    <PageWindow title="Not found" icon={<AppIcon Icon={FileQuestion} from="#475569" to="#1e293b" size={20} />}>
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <AppIcon Icon={FileQuestion} from="#475569" to="#1e293b" size={64} />
        <h1 className="mt-5 text-[22px] font-semibold tracking-tight text-slate-900">This page doesn’t exist</h1>
        <p className="mt-2 text-[14px] text-slate-600">The link may be outdated, or the opportunity was removed from the catalog.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/" className="btn btn-outline">Back to desktop</Link>
          <Link to="/discover" className="btn btn-primary">Open Discover</Link>
        </div>
      </div>
    </PageWindow>
  );
}
