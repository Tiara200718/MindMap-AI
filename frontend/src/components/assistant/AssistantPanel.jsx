import React, { useEffect, useState } from 'react';
import {
  Bot,
  Sparkles,
  Lightbulb,
  BookOpen,
  HelpCircle,
  Plus,
  Trash2,
  RefreshCw,
  Edit3,
  Check,
  X,
  ChevronDown,
} from 'lucide-react';
import { api } from '../../services/api';

const ASSISTANT_TABS = [
  { id: 'explain', label: 'Explain', icon: Lightbulb },
  { id: 'examples', label: 'Examples', icon: BookOpen },
  { id: 'summary', label: 'Summary', icon: Sparkles },
  { id: 'questions', label: 'Quiz Me', icon: HelpCircle },
];

export function AssistantPanel({
  selectedNode,
  mindmap,
  onAddChild,
  onDeleteNode,
  onUpdateNode,
  onRegenerateBranch,
  regeneratingBranch,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('explain');
  const [aiResult, setAiResult] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [revealedIdx, setRevealedIdx] = useState({});

  const [isEditing, setIsEditing] = useState(false);
  const [editLabel, setEditLabel] = useState('');
  const [editExplanation, setEditExplanation] = useState('');

  const [newChildTitle, setNewChildTitle] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setAiResult(null);
    setAiError('');
    setRevealedIdx({});
    setIsEditing(false);
    setShowAddForm(false);
    setNewChildTitle('');
    if (selectedNode) {
      setEditLabel(selectedNode.data?.label || '');
      setEditExplanation(selectedNode.data?.explanation || '');
    }
  }, [selectedNode?.id]);

  const runAssistant = async (mode) => {
    if (!selectedNode) return;
    setActiveTab(mode);
    setLoadingAi(true);
    setAiError('');
    try {
      const res = await api.queryAssistant({
        concept: selectedNode.data?.label || 'Concept',
        mode,
        topic: mindmap?.topic || mindmap?.title || 'Topic',
        difficulty: mindmap?.difficulty || 'Intermediate',
        context: selectedNode.data?.explanation || '',
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err.message || 'AI Assistant unavailable offline.');
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    if (selectedNode) {
      runAssistant(activeTab);
    }
  }, [selectedNode?.id]);

  if (!selectedNode) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 border border-violet-500/30 text-violet-300">
          <Bot className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-display text-base font-bold text-white">
          AI Learning Assistant
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400 max-w-xs">
          Click any node on the mind map canvas to inspect its explanation, ask
          for examples, generate quiz questions, or edit branches.
        </p>
      </div>
    );
  }

  const level = selectedNode.data?.level ?? 2;
  const color = selectedNode.data?.color || '#8B5CF6';

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editLabel.trim()) return;
    onUpdateNode(selectedNode.id, {
      label: editLabel.trim(),
      explanation: editExplanation.trim(),
      summary: editExplanation.trim(),
    });
    setIsEditing(false);
  };

  const handleCreateChild = (e) => {
    e.preventDefault();
    if (!newChildTitle.trim()) return;
    onAddChild(selectedNode.id, newChildTitle.trim());
    setNewChildTitle('');
    setShowAddForm(false);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: color }}
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {level === 0 ? 'Central Topic' : level === 1 ? 'Main Branch' : 'Subtopic'}
            </span>
          </div>
          <h3 className="mt-1 font-display text-base font-bold text-white break-words">
            {selectedNode.data?.label}
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close assistant panel"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Node Actions Toolbar */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 transition"
          >
            <Plus className="h-3.5 w-3.5" /> Add Child
          </button>
          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit Node
          </button>
          {level === 1 && (
            <button
              type="button"
              disabled={regeneratingBranch}
              onClick={() => onRegenerateBranch(selectedNode)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-500/15 px-2.5 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/25 disabled:opacity-50 transition"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${regeneratingBranch ? 'animate-spin' : ''}`}
              />
              Regenerate Branch
            </button>
          )}
          {level > 0 && (
            <button
              type="button"
              onClick={() => onDeleteNode(selectedNode.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>

        {/* Add Child Inline Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateChild}
            className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 space-y-2"
          >
            <label className="block text-[11px] font-semibold text-cyan-200">
              New Child Node Title
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newChildTitle}
                onChange={(e) => setNewChildTitle(e.target.value)}
                placeholder="e.g. Activation Gradients"
                className="flex-1 rounded-lg border border-white/15 bg-[#070B14] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {/* Edit Node Inline Form */}
        {isEditing && (
          <form
            onSubmit={handleSaveEdit}
            className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-3 space-y-2.5"
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-300">
                Node Title
              </label>
              <input
                type="text"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#070B14] px-3 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-300">
                Explanation / Notes
              </label>
              <textarea
                rows={3}
                value={editExplanation}
                onChange={(e) => setEditExplanation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#070B14] px-3 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-lg px-2.5 py-1 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-violet-500 px-3 py-1 text-xs font-semibold text-white hover:bg-violet-400"
              >
                <Check className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </form>
        )}

        {/* Stored Node Concept Card */}
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
            Concept Overview
          </div>
          <p className="text-xs leading-relaxed text-slate-200">
            {selectedNode.data?.explanation ||
              selectedNode.data?.summary ||
              'No detailed explanation yet. Edit this node or ask the AI Assistant below.'}
          </p>
          {selectedNode.data?.example && (
            <div className="rounded-lg bg-[#070B14]/70 border border-white/[0.06] p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                Example
              </div>
              <p className="mt-1 text-xs text-slate-300">
                {selectedNode.data.example}
              </p>
            </div>
          )}
          {selectedNode.data?.keyPoint && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                Key Takeaway
              </div>
              <p className="mt-1 text-xs text-emerald-100">
                {selectedNode.data.keyPoint}
              </p>
            </div>
          )}
        </div>

        {/* AI Learning Assistant Interactive Tabs */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Bot className="h-4 w-4 text-cyan-400" />
            AI Learning Assistant
          </div>

          <div className="grid grid-cols-4 gap-1 rounded-xl bg-white/[0.04] p-1 border border-white/[0.07]">
            {ASSISTANT_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => runAssistant(id)}
                  className={`flex flex-col items-center gap-1 rounded-lg py-2 px-1 text-[11px] font-medium transition ${
                    active
                      ? 'bg-violet-500/30 text-white border border-violet-400/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#070B14]/70 p-4 min-h-[170px]">
            {loadingAi ? (
              <div className="flex items-center justify-center py-10 text-xs text-cyan-300 gap-2">
                <Sparkles className="h-4 w-4 animate-spin" />
                Thinking with AI Assistant...
              </div>
            ) : aiError ? (
              <div className="text-xs text-amber-300">{aiError}</div>
            ) : aiResult ? (
              <div className="space-y-3">
                <div className="text-xs font-bold text-white">
                  {aiResult.title}
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {aiResult.content?.replace(/\*\*/g, '')}
                </p>

                {aiResult.highlights && (
                  <ul className="space-y-1.5 pt-1">
                    {aiResult.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-300"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {aiResult.examples && (
                  <div className="space-y-2.5 pt-1">
                    {aiResult.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-2.5"
                      >
                        <div className="text-[11px] font-semibold text-cyan-300">
                          {ex.heading}
                        </div>
                        <p className="mt-1 text-xs text-slate-300">{ex.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                {aiResult.questions && (
                  <div className="space-y-2.5 pt-1">
                    {aiResult.questions.map((q, i) => {
                      const open = Boolean(revealedIdx[i]);
                      return (
                        <div
                          key={i}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-3"
                        >
                          <div className="text-xs font-semibold text-slate-100">
                            Q{i + 1}. {q.question}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIdx((prev) => ({
                                ...prev,
                                [i]: !prev[i],
                              }))
                            }
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200"
                          >
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${
                                open ? 'rotate-180' : ''
                              }`}
                            />
                            {open ? 'Hide Answer' : 'Reveal Answer'}
                          </button>
                          {open && (
                            <p className="mt-2 border-t border-white/[0.07] pt-2 text-xs text-emerald-200">
                              {q.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
