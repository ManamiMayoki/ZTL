import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  CheckSquare,
  Compass,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  GraduationCap,
  Home,
  Languages,
  Layers,
  Menu,
  Moon,
  Presentation,
  Rocket,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useMeridian } from '@/store/MeridianContext';
import type { UserRole } from '@/types/domain';
import { ToastViewport } from '@/components/ui/ToastViewport';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { GuidedTour } from '@/components/ui/GuidedTour';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    role,
    setRole,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    t,
    resetDemoData,
    deleteSessionData,
    consentDismissed,
    dismissConsent,
    setTourOpen,
    setTourStep,
    setCommandPaletteOpen,
  } = useMeridian();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Presentation mode uses full-screen view cleanly when active
  const isFullscreenSlide = location.pathname === '/presentation';

  const navSections = [
    {
      label: 'Core Platform',
      items: [
        { to: '/', label: t.nav.home, icon: Home },
        { to: '/app', label: t.nav.overview, icon: Layers },
        { to: '/app/skills-graph', label: t.nav.skillsGraph, icon: Activity },
        { to: '/app/gap-analysis', label: t.nav.gapAnalysis, icon: SlidersHorizontal },
        { to: '/app/planner', label: t.nav.planner, icon: CheckSquare },
        { to: '/app/training', label: t.nav.training, icon: GraduationCap },
        { to: '/app/hiring', label: t.nav.hiring, icon: Briefcase },
        { to: '/app/pathways', label: t.nav.pathways, icon: Compass },
        { to: '/app/copilot', label: t.nav.copilot, icon: Bot },
      ],
    },
    {
      label: 'Personas & Admin',
      items: [
        { to: '/demo-user', label: t.nav.demoUser, icon: UserCheck },
        { to: '/demo-admin', label: t.nav.demoAdmin, icon: Users },
        { to: '/admin', label: t.nav.admin, icon: Settings },
        { to: '/data', label: t.nav.data, icon: Database },
      ],
    },
    {
      label: 'Trust & Proof',
      items: [
        { to: '/features', label: t.nav.features, icon: Award },
        { to: '/audit', label: t.nav.audit, icon: ShieldCheck },
        { to: '/security', label: t.nav.security, icon: ShieldAlert },
        { to: '/architecture', label: t.nav.architecture, icon: Cpu },
      ],
    },
    {
      label: 'Judge & GTM',
      items: [
        { to: '/presentation', label: t.nav.presentation, icon: Presentation },
        { to: '/pitchdeck', label: t.nav.pitchdeck, icon: GitBranch },
        { to: '/launch', label: t.nav.launch, icon: Rocket },
        { to: '/docs', label: t.nav.docs, icon: BookOpen },
        { to: '/prompt', label: t.nav.prompt, icon: FileCode2 },
      ],
    },
  ];

  const handleRoleSwitch = (next: UserRole) => {
    setRole(next);
    if (next === 'School HR Lead') {
      navigate('/demo-user');
    } else if (next === 'District Officer') {
      navigate('/demo-admin');
    }
  };

  if (isFullscreenSlide) {
    return (
      <div className="min-h-screen bg-[#070B1A] text-slate-50">
        {children}
        <ToastViewport />
        <CommandPalette />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#070B1A] text-slate-900 dark:text-[#F8FAFC] transition-colors">
      {/* Top Utility Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/85 dark:bg-[#070B1A]/85 backdrop-blur-xl no-print">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation sidebar"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Compass className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Meridian
                </span>
                <span className="hidden sm:inline-block ml-2 text-sm text-cyan-600 dark:text-cyan-300 font-medium">
                  Dhaleshwari Cluster
                </span>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Role Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-2.5 py-1.5">
              <label htmlFor="role-switcher" className="text-sm font-medium text-slate-600 dark:text-slate-300 hidden md:inline">
                Role:
              </label>
              <select
                id="role-switcher"
                value={role}
                onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
                className="bg-transparent text-sm font-semibold text-slate-900 dark:text-cyan-300 focus:outline-none cursor-pointer"
              >
                <option value="Public Visitor" className="bg-slate-900 text-white">Public Visitor (Read-Only)</option>
                <option value="School HR Lead" className="bg-slate-900 text-white">Demo School HR Lead → /demo-user</option>
                <option value="District Officer" className="bg-slate-900 text-white">Demo District Officer → /demo-admin</option>
                <option value="Admin" className="bg-slate-900 text-white">Admin (Policy &amp; Agents)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open command palette"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10"
            >
              <Search className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline font-mono text-sm text-slate-400">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                setTourStep(0);
                setTourOpen(true);
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20"
            >
              <Compass className="w-4 h-4" />
              <span className="hidden sm:inline">Tour</span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle EN / Bangla"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10"
            >
              <Languages className="w-4 h-4 text-indigo-400" />
              <span>{language === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark or light theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden xl:inline">{t.resetDemo}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Synthetic Data & AI Decision-Support Banner */}
      {!consentDismissed && (
        <div className="border-b border-indigo-500/20 bg-indigo-950/30 text-slate-200 px-4 py-2.5 no-print">
          <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              <strong className="text-cyan-700 dark:text-cyan-300">Synthetic Demo Notice:</strong>{' '}
              {t.aiRecommendsBanner} Session rules persist locally in browser storage (30-day policy).
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={deleteSessionData}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-sm font-medium border border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-500/15"
              >
                <Trash2 className="w-3.5 h-3.5" /> {t.deleteSession}
              </button>
              <button
                type="button"
                onClick={dismissConsent}
                className="px-3 py-1 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-500"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-white/10 p-4 space-y-6 no-print">
          {navSections.map((sec) => (
            <div key={sec.label}>
              <p className="px-3 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {sec.label}
              </p>
              <nav className="space-y-1">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-base font-medium transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </aside>

        {/* Mobile Collapsible Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="w-72 max-w-[85vw] h-full bg-white dark:bg-[#0B1126] border-r border-slate-200 dark:border-white/10 p-4 overflow-y-auto space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-slate-900 dark:text-white">Meridian Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close mobile menu"
                  className="p-2 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {navSections.map((sec) => (
                <div key={sec.label}>
                  <p className="px-2 text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    {sec.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {sec.items.map((item) => {
                      const Icon = item.icon;
                      const active = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-sm font-medium ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </aside>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 py-6 px-4 text-sm text-slate-600 dark:text-slate-400 no-print">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <p>
            <strong className="text-slate-900 dark:text-slate-200">Meridian</strong> — {t.brandTagline} • Synthetic Dhaka cluster benchmark; verify NCTB/Ministry circulars.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/features" className="hover:text-cyan-400">Features (F1–F10)</Link>
            <Link to="/audit" className="hover:text-cyan-400">Audit &amp; Eval</Link>
            <Link to="/security" className="hover:text-cyan-400">Security</Link>
            <Link to="/docs" className="hover:text-cyan-400">Docs</Link>
            <button
              type="button"
              onClick={deleteSessionData}
              className="text-rose-500 hover:text-rose-400 font-medium"
            >
              Delete Session Data
            </button>
          </div>
        </div>
      </footer>

      <ToastViewport />
      <CommandPalette />
      <GuidedTour />
    </div>
  );
};
