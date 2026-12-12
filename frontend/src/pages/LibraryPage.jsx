import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  FolderKanban,
  Network,
  BookOpenCheck,
  Edit3,
  Trash2,
  Check,
  X,
  Plus,
  Calendar,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useApp } from '../context/AppContext';
import { SUBJECTS } from '../constants/topics';

export function LibraryPage() {
  const navigate = useNavigate();
  const { maps, setActiveMap, renameMap, deleteMap } = useApp();

  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return maps.filter((m) => {
      const matchSubject =
        subject === 'All' ||
        (m.subject || '').toLowerCase() === subject.toLowerCase();
      const matchQuery =
        !q ||
        (m.title || '').toLowerCase().includes(q) ||
        (m.topic || '').toLowerCase().includes(q) ||
        (m.subject || '').toLowerCase().includes(q);
      return matchSubject && matchQuery;
    });
  }, [maps, search, subject]);

  const startRename = (map) => {
    setRenamingId(map.id);
    setRenameValue(map.title);
  };

  const commitRename = async (mapId) => {
    await renameMap(mapId, renameValue);
    setRenamingId(null);
  };

  const handleOpen = (mapId, path) => {
    setActiveMap(mapId);
    navigate(path);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Saved Knowledge Base
            </span>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              My Mind Map Library
            </h1>
          </div>
          <Link
            to="/generate"
            className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> New Mind Map
          </Link>
        </div>

        {/* Search & Filter Bar */}
        <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved mind maps by title, topic, or subject..."
              className="w-full rounded-xl border border-white/10 bg-[#070B14]/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400/50 focus:outline-none"
            />
          </div>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#070B14]/90 px-4 py-2.5 text-sm text-slate-200 focus:border-violet-400/50 focus:outline-none"
          >
            <option value="All">All Subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Library Grid */}
        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <FolderKanban className="mx-auto h-10 w-10 text-violet-300" />
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              {maps.length === 0
                ? 'Your library is empty'
                : 'No mind maps match your filter'}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              {maps.length === 0
                ? 'Generate and save your first mind map to organize your study topics.'
                : 'Try adjusting your search keywords or subject filter.'}
            </p>
            <Link
              to="/generate"
              className="btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Create Mind Map
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((map) => {
              const isRenaming = renamingId === map.id;
              const isConfirmingDelete = confirmDeleteId === map.id;
              const createdDate = map.createdAt
                ? new Date(map.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recently';

              return (
                <div
                  key={map.id}
                  className="glass-card flex flex-col justify-between rounded-2xl p-5 border border-white/[0.09] hover:border-violet-500/40 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-violet-500/15 border border-violet-500/30 px-2.5 py-0.5 text-[11px] font-medium text-violet-200">
                        {map.subject}
                      </span>
                      <span className="rounded-full bg-cyan-500/10 border border-cyan-500/25 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                        {map.difficulty}
                      </span>
                    </div>

                    {isRenaming ? (
                      <div className="mt-3 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(map.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          autoFocus
                          className="flex-1 rounded-lg border border-cyan-400/60 bg-[#070B14] px-2.5 py-1 text-sm font-semibold text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(map.id)}
                          className="rounded-lg bg-emerald-500/20 p-1.5 text-emerald-300 hover:bg-emerald-500/30"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          className="rounded-lg bg-white/5 p-1.5 text-slate-400 hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <h3 className="mt-3 font-display text-lg font-bold text-white line-clamp-1">
                        {map.title}
                      </h3>
                    )}

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2">
                      {map.summary || 'Interactive visual learning mind map.'}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-3.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                        {createdDate}
                      </span>
                      <span>{map.nodes?.length || 0} nodes</span>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs">
                        <span className="font-medium text-rose-200">
                          Delete this map?
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              deleteMap(map.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-rose-500 px-2.5 py-1 font-semibold text-white hover:bg-rose-400"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpen(map.id, '/workspace')}
                            className="inline-flex items-center gap-1 rounded-lg bg-violet-500/20 border border-violet-500/35 px-3 py-1.5 text-xs font-semibold text-violet-100 hover:bg-violet-500/30 transition"
                          >
                            <Network className="h-3.5 w-3.5" /> Open
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpen(map.id, '/notes')}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
                          >
                            <BookOpenCheck className="h-3.5 w-3.5 text-cyan-300" /> Notes
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startRename(map)}
                            title="Rename map"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(map.id)}
                            title="Delete map"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
