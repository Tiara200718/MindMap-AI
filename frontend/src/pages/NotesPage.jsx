import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpenCheck,
  Sparkles,
  Save,
  FileDown,
  Printer,
  Star,
  Plus,
  Edit3,
  Check,
  Network,
  CheckSquare,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { exportNotesAsPdf } from '../utils/exportUtils';

export function NotesPage() {
  const { maps, activeMap, setActiveMap, saveMap, notify, recordActivity } = useApp();
  const [notes, setNotes] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editPointId, setEditPointId] = useState(null);
  const [newPointDraft, setNewPointDraft] = useState({});

  useEffect(() => {
    if (activeMap?.notes && activeMap.notes.sections) {
      setNotes(activeMap.notes);
    } else if (activeMap) {
      handleRegenerateNotes(activeMap);
    } else {
      setNotes(null);
    }
  }, [activeMap?.id]);

  const handleRegenerateNotes = async (targetMap = activeMap) => {
    if (!targetMap) return;
    setGenerating(true);
    try {
      const res = await api.generateNotes({
        title: targetMap.title,
        topic: targetMap.topic || targetMap.title,
        subject: targetMap.subject || 'General',
        difficulty: targetMap.difficulty || 'Intermediate',
        nodes: targetMap.nodes || [],
      });
      setNotes(res.notes);
      notify('Generated fresh revision notes');
    } catch (err) {
      notify(err.message || 'Could not generate notes', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeMap || !notes) return;
    setSaving(true);
    try {
      const updatedNotes = { ...notes, updatedAt: new Date().toISOString() };
      setNotes(updatedNotes);
      await saveMap({ ...activeMap, notes: updatedNotes });
      recordActivity('Saved revision notes', activeMap.title, 'save');
    } finally {
      setSaving(false);
    }
  };

  const toggleImportant = (sectionId, pointId) => {
    setNotes((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              points: sec.points.map((pt) =>
                pt.id === pointId ? { ...pt, important: !pt.important } : pt
              ),
            }
          : sec
      ),
    }));
  };

  const updatePointField = (sectionId, pointId, field, value) => {
    setNotes((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              points: sec.points.map((pt) =>
                pt.id === pointId ? { ...pt, [field]: value } : pt
              ),
            }
          : sec
      ),
    }));
  };

  const addPointToSection = (sectionId) => {
    const heading = (newPointDraft[sectionId] || '').trim();
    if (!heading) return;
    const newPoint = {
      id: `pt-${Date.now().toString(36)}`,
      heading,
      detail: 'Add your study summary or exam insight here.',
      keyTakeaway: '',
      important: false,
    };
    setNotes((prev) => ({
      ...prev,
      sections: prev.sections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, points: [...(sec.points || []), newPoint] }
          : sec
      ),
    }));
    setNewPointDraft((prev) => ({ ...prev, [sectionId]: '' }));
    setEditPointId(newPoint.id);
  };

  const handleExportPdf = () => {
    if (!notes) return;
    exportNotesAsPdf(notes, activeMap?.title);
    recordActivity('Exported PDF notes', activeMap?.title || 'Notes', 'export');
    notify('Revision notes exported as PDF');
  };

  if (!activeMap) {
    return (
      <AppShell>
        <div className="glass-card mx-auto max-w-lg rounded-3xl p-10 text-center">
          <BookOpenCheck className="mx-auto h-10 w-10 text-cyan-300" />
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            No Mind Map Selected
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Generate or open a mind map first to compile smart revision notes.
          </p>
          <Link
            to="/generate"
            className="btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Sparkles className="h-4 w-4" /> Create Mind Map
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Toolbar */}
        <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Smart Revision Notes
            </span>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              {activeMap.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={activeMap.id}
              onChange={(e) => setActiveMap(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0B1120] px-3 py-2 text-xs font-semibold text-white focus:border-violet-400 focus:outline-none"
            >
              {maps.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={generating}
              onClick={() => handleRegenerateNotes(activeMap)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50 transition"
            >
              <Sparkles className={`h-3.5 w-3.5 text-violet-300 ${generating ? 'animate-spin' : ''}`} />
              Sync from Map
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
            >
              <Printer className="h-3.5 w-3.5 text-slate-300" />
              Print
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition"
            >
              <FileDown className="h-3.5 w-3.5" />
              Export PDF
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveNotes}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>

        {/* Notes Document Surface */}
        {notes && (
          <div className="print-surface glass-card rounded-3xl p-6 sm:p-8 space-y-8 border border-white/10">
            {/* Document Header & Overview */}
            <div className="border-b border-white/10 pb-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                  <span>{notes.subject}</span>
                  <span>•</span>
                  <span>{notes.difficulty} Level</span>
                </div>
                <Link
                  to="/workspace"
                  className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  <Network className="h-3.5 w-3.5" /> Open Interactive Map
                </Link>
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                {notes.title}
              </h2>
              <textarea
                rows={2}
                value={notes.overview || ''}
                onChange={(e) =>
                  setNotes((prev) => ({ ...prev, overview: e.target.value }))
                }
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 text-sm leading-relaxed text-slate-300 focus:border-cyan-400/50 focus:outline-none"
              />
            </div>

            {/* Topic Sections */}
            <div className="space-y-6">
              {(notes.sections || []).map((section) => (
                <section
                  key={section.id}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 space-y-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: section.color || '#8B5CF6' }}
                    />
                    <h3 className="font-display text-lg font-bold text-white">
                      {section.title}
                    </h3>
                  </div>

                  {section.overview && (
                    <p className="text-xs leading-relaxed text-slate-400">
                      {section.overview}
                    </p>
                  )}

                  <div className="space-y-3">
                    {(section.points || []).map((pt) => {
                      const isEditing = editPointId === pt.id;
                      return (
                        <div
                          key={pt.id}
                          className={`rounded-xl border p-4 transition ${
                            pt.important
                              ? 'border-amber-400/40 bg-amber-500/[0.07]'
                              : 'border-white/[0.07] bg-[#070B14]/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            {isEditing ? (
                              <input
                                type="text"
                                value={pt.heading}
                                onChange={(e) =>
                                  updatePointField(
                                    section.id,
                                    pt.id,
                                    'heading',
                                    e.target.value
                                  )
                                }
                                className="flex-1 rounded-lg border border-white/15 bg-[#0B1120] px-3 py-1 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none"
                              />
                            ) : (
                              <h4 className="font-display text-sm font-bold text-white flex items-center gap-2">
                                {pt.important && (
                                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                                )}
                                {pt.heading}
                              </h4>
                            )}

                            <div className="no-print flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleImportant(section.id, pt.id)}
                                title={
                                  pt.important
                                    ? 'Remove highlight'
                                    : 'Highlight as important'
                                }
                                className={`rounded-lg p-1.5 transition ${
                                  pt.important
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'text-slate-400 hover:bg-white/10 hover:text-amber-200'
                                }`}
                              >
                                <Star
                                  className={`h-3.5 w-3.5 ${
                                    pt.important ? 'fill-amber-400' : ''
                                  }`}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditPointId(isEditing ? null : pt.id)
                                }
                                title={isEditing ? 'Done editing' : 'Edit note'}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
                              >
                                {isEditing ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Edit3 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="mt-2.5 space-y-2">
                              <textarea
                                rows={2}
                                value={pt.detail}
                                onChange={(e) =>
                                  updatePointField(
                                    section.id,
                                    pt.id,
                                    'detail',
                                    e.target.value
                                  )
                                }
                                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                              />
                              <input
                                type="text"
                                value={pt.keyTakeaway || ''}
                                onChange={(e) =>
                                  updatePointField(
                                    section.id,
                                    pt.id,
                                    'keyTakeaway',
                                    e.target.value
                                  )
                                }
                                placeholder="Key takeaway..."
                                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-1.5 text-xs text-cyan-200 focus:border-cyan-400 focus:outline-none"
                              />
                            </div>
                          ) : (
                            <>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                                {pt.detail}
                              </p>
                              {pt.keyTakeaway && (
                                <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 text-[11px] font-medium text-cyan-200">
                                  Key Takeaway: {pt.keyTakeaway}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Custom Point */}
                  <div className="no-print flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newPointDraft[section.id] || ''}
                      onChange={(e) =>
                        setNewPointDraft((prev) => ({
                          ...prev,
                          [section.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addPointToSection(section.id);
                        }
                      }}
                      placeholder={`Add custom note to ${section.title}...`}
                      className="flex-1 rounded-xl border border-white/10 bg-[#070B14]/70 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-violet-400/60 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addPointToSection(section.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                </section>
              ))}
            </div>

            {/* Revision Checklist */}
            {notes.quickChecklist && notes.quickChecklist.length > 0 && (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-5">
                <h4 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-200">
                  <CheckSquare className="h-4 w-4" />
                  Exam Readiness Checklist
                </h4>
                <ul className="mt-3 space-y-2">
                  {notes.quickChecklist.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-200"
                    >
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
