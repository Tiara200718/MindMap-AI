import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Network,
  BookOpenCheck,
  FolderKanban,
  Settings,
  Menu,
  X,
  Plus,
  Cpu,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/generate', label: 'AI Generator', icon: Sparkles },
  { to: '/workspace', label: 'Workspace', icon: Network },
  { to: '/notes', label: 'Revision Notes', icon: BookOpenCheck },
  { to: '/library', label: 'My Library', icon: FolderKanban },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children, fullBleed = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { apiOnline, activeMap, settings } = useApp();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#070B14] bg-ambient text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#080D1A]/90 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.06]">
          <Link to="/" className="hover:opacity-90 transition">
            <Logo size="sm" showTag />
          </Link>
        </div>

        <div className="p-4">
          <Link
            to="/generate"
            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            New Mind Map
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-500/20 to-cyan-500/10 text-white border border-violet-500/30 shadow-sm'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100 border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-cyan-300 transition-colors" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Active Map Quick Pill */}
        {activeMap && (
          <div className="mx-3 mb-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Active Map
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-slate-100">
              {activeMap.title}
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>{activeMap.subject}</span>
              <span className="text-cyan-400">{activeMap.nodes?.length || 0} nodes</span>
            </div>
          </div>
        )}

        {/* Footer Status */}
        <div className="border-t border-white/[0.06] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Cpu className="h-3.5 w-3.5 text-violet-400" />
              Backend API
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                apiOnline
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {apiOnline ? 'Connected' : 'Offline Sync'}
            </span>
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-cyan-500/30 border border-white/10 text-xs font-bold text-white">
              {(settings.studentName || 'A').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-slate-200">
                {settings.studentName}
              </div>
              <div className="truncate text-[11px] text-slate-400">
                {settings.major}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-72 flex-col bg-[#080D1A] border-r border-white/10 p-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <Link to="/" onClick={() => setMobileOpen(false)}>
                <Logo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-1 flex-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-violet-500/20 text-white border border-violet-500/30'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="no-print flex lg:hidden h-14 items-center justify-between border-b border-white/[0.08] bg-[#080D1A]/85 px-4 backdrop-blur-xl sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo size="sm" />
          <Link
            to="/generate"
            className="rounded-lg bg-violet-500/20 border border-violet-500/30 px-2.5 py-1.5 text-xs font-semibold text-violet-200"
          >
            + New
          </Link>
        </header>

        <main
          key={location.pathname}
          className={
            fullBleed
              ? 'flex-1 flex flex-col min-h-0'
              : 'flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
