import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="glass-card p-8 sm:p-10 max-w-lg text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 text-cyan-400 flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">404 — Route Not Found</h1>
        <p className="text-base text-slate-600 dark:text-slate-300">
          The Meridian page you requested does not exist. Jump back to a verified route below.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Home Constellation
          </Link>
          <Link
            to="/app"
            className="px-4 py-2.5 rounded-xl border border-white/15 text-sm font-semibold hover:bg-white/10"
          >
            Workspace
          </Link>
          <Link
            to="/features"
            className="px-4 py-2.5 rounded-xl border border-white/15 text-sm font-semibold hover:bg-white/10"
          >
            Features F1–F10
          </Link>
          <Link
            to="/docs"
            className="px-4 py-2.5 rounded-xl border border-white/15 text-sm font-semibold hover:bg-white/10"
          >
            Docs
          </Link>
        </div>
      </div>
    </div>
  );
};
