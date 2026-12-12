import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Sparkles,
  Network,
  Clock,
  Layers,
  BookOpenCheck,
  ArrowUpRight,
  Compass,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useApp } from '../context/AppContext';
import { QUICK_SUGGESTIONS, SUBJECTS } from '../constants/topics';

export function DashboardPage() {
  const navigate = useNavigate();
  const { maps, activities, settings, setActiveMap, generateMap, notify } = useApp();
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [busyTopic, setBusyTopic] = useState('');

  const filteredMaps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return maps.filter((m) => {
      const matchSubject =
        subjectFilter === 'All' ||
        (m.subject || '').toLowerCase() === subjectFilter.toLowerCase();
      const matchQuery =
        !q ||
        (m.title || '').toLowerCase().includes(q) ||
        (m.topic || '').toLowerCase().includes(q) ||
        (m.subject || '').toLowerCase().includes(q);
      return matchSubject && matchQuery;
    });
  }, [maps, search, subjectFilter]);

  const totalNodes = useMemo(
    () => maps.reduce((acc, m) => acc + (m.nodes?.length || 0), 0),
    [maps]
  );

  const uniqueSubjects = useMemo(
    () => new Set(maps.map((m) => m.subject).filter(Boolean)).size,
    [maps]
  );

  const handleQuickGenerate = async (suggestion) => {
    setBusyTopic(suggestion.topic);
    try {
      await generateMap(suggestion);
      notify(`Created "${suggestion.topic}" mind map`);
      navigate('/workspace');
    } catch (err) {
      notify(err.message || 'Failed to generate mind map', 'error');
    } finally {
      setBusyTopic('');
    }
  };

  const openMap = (mapId, target = '/workspace') => {
    setActiveMap(mapId);
    navigate(target);
  };

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Learning Command Center
            </span>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {settings.studentName?.split(' ')[0] || 'Learner'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {settings.studyGoal}
            </p>
          </div>
          <Link
            to="/generate"
            className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shrink-0"
          >
            <Plus className="h-4 w-4" />
            Create New Mind Map
          </Link>
        </div>

        {/* Metrics Row */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-400">
                Total Maps Created
              </div>
              <div className="mt-1.5 font-display text-3xl font-bold text-white">
                {maps.length}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300">
              <Network className="h-5 w-5" />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-400">
                Knowledge Nodes Mapped
              </div>
              <div className="mt-1.5 font-display text-3xl font-bold text-white">
                {totalNodes}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
              <Layers className="h-5 w-5" />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-400">
                Subjects Covered
              </div>
              <div className="mt-1.5 font-display text-3xl font-bold text-white">
                {uniqueSubjects}
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              <BookOpenCheck className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Quick Topic Suggestions */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
              <Compass className="h-4 w-4 text-cyan-400" />
              Quick Topic Suggestions
            </h2>
            <span className="text-xs text-slate-400">
              One-click instant generation
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_SUGGESTIONS.map((item) => {
              const isLoading = busyTopic === item.topic;
              return (
                <button
                  key={item.topic}
                  type="button"
                  disabled={Boolean(busyTopic)}
                  onClick={() => handleQuickGenerate(item)}
                  className="glass-card group flex items-center justify-between rounded-xl p-4 text-left transition hover:border-cyan-400/40 disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-white group-hover:text-cyan-200 transition">
                        {item.topic}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                      <span>{item.subject}</span>
                      <span>•</span>
                      <span className="text-violet-300">{item.difficulty}</span>
                    </div>
                  </div>
                  <div className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-cyan-300 group-hover:bg-cyan-500/20 transition">
                    {isLoading ? (
                      <Sparkles className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Split: Recent Maps + Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Recent Mind Maps */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-white">
                Recent Mind Maps
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search maps..."
                    className="w-44 sm:w-52 rounded-xl border border-white/10 bg-white/[0.04] pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-violet-500/50 focus:outline-none"
                  />
                </div>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 focus:border-violet-500/50 focus:outline-none"
                >
                  <option value="All">All Subjects</option>
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredMaps.length === 0 ? (
              <div className="glass-card rounded-2xl p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                  <Network className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">
                  {maps.length === 0
                    ? 'No mind maps yet'
                    : 'No matching mind maps'}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  {maps.length === 0
                    ? 'Generate your first AI mind map or pick one of the quick suggestions above.'
                    : 'Try clearing your search filter.'}
                </p>
                <Link
                  to="/generate"
                  className="btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Generate Mind Map
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredMaps.slice(0, 6).map((map) => (
                  <div
                    key={map.id}
                    className="glass-card group flex flex-col justify-between rounded-2xl p-5 hover:border-violet-500/40 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-violet-500/15 border border-violet-500/25 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
                          {map.subject}
                        </span>
                        <span className="text-[11px] font-medium text-cyan-300">
                          {map.difficulty}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold text-white line-clamp-1">
                        {map.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2">
                        {map.summary || 'Interactive hierarchical mind map.'}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                      <span className="text-[11px] text-slate-400">
                        {map.nodes?.length || 0} nodes
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openMap(map.id, '/notes')}
                          className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
                        >
                          Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => openMap(map.id, '/workspace')}
                          className="rounded-lg bg-violet-500/20 border border-violet-500/30 px-2.5 py-1 text-[11px] font-semibold text-violet-200 hover:bg-violet-500/30 transition"
                        >
                          Open Map
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Recent Activity
            </h2>
            <div className="glass-card rounded-2xl p-4 space-y-3">
              {activities.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Your recent study actions will appear here.
                </div>
              ) : (
                activities.slice(0, 7).map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3"
                  >
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-200">
                        {act.action}
                      </div>
                      <div className="truncate text-xs font-semibold text-violet-300">
                        {act.title}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-500">
                        {new Date(act.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
