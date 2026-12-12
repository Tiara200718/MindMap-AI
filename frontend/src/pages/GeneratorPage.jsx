import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Wand2,
  BookOpen,
  Gauge,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useApp } from '../context/AppContext';
import { DIFFICULTIES, QUICK_SUGGESTIONS, SUBJECTS } from '../constants/topics';

const LOADING_STEPS = [
  'Analyzing core topic concepts and hierarchy...',
  'Structuring color-coded main branches...',
  'Synthesizing explanations & worked examples...',
  'Generating smart revision notes...',
];

export function GeneratorPage() {
  const navigate = useNavigate();
  const { generateMap, notify } = useApp();

  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [isGenerating, setIsGenerating] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = topic.trim();
    if (!cleaned) {
      setError('Please enter an educational topic to map.');
      return;
    }
    setError('');
    setIsGenerating(true);
    setStepIdx(0);

    const interval = setInterval(() => {
      setStepIdx((prev) => (prev + 1 < LOADING_STEPS.length ? prev + 1 : prev));
    }, 450);

    try {
      // Brief intentional visual beat so the multi-step generation animation feels crisp
      await new Promise((r) => setTimeout(r, 900));
      await generateMap({ topic: cleaned, subject, difficulty });
      notify(`Mind map ready for "${cleaned}"`);
      navigate('/workspace');
    } catch (err) {
      setError(err.message || 'Could not generate mind map. Check backend connection.');
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <Sparkles className="h-3.5 w-3.5" /> AI Mind Map Studio
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Generate an Interactive Mind Map
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Enter any concept, chapter, or exam topic. MindMap AI creates a
            hierarchical map with explanations, examples, and revision notes.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-white/10"
        >
          {/* Topic Input */}
          <div>
            <label
              htmlFor="topic-input"
              className="block text-sm font-semibold text-slate-200"
            >
              Topic or Concept
            </label>
            <input
              id="topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Neural Networks, Photosynthesis, Quantum Mechanics, Macroeconomics..."
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#070B14]/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition"
              disabled={isGenerating}
            />
          </div>

          {/* Subject Selection */}
          <div>
            <label
              htmlFor="subject-select"
              className="flex items-center gap-2 text-sm font-semibold text-slate-200"
            >
              <BookOpen className="h-4 w-4 text-violet-400" />
              Subject Area
            </label>
            <select
              id="subject-select"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={isGenerating}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#070B14]/90 px-4 py-3 text-sm text-white focus:border-violet-400/60 focus:outline-none"
            >
              {SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Selection */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Gauge className="h-4 w-4 text-cyan-400" />
              Difficulty Level
            </div>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
              {DIFFICULTIES.map((lvl) => {
                const active = difficulty === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setDifficulty(lvl.id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-cyan-400/60 bg-gradient-to-br from-violet-500/20 to-cyan-500/15 shadow-glow-cyan'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">
                        {lvl.label}
                      </span>
                      {active && (
                        <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{lvl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}

          {/* Loading Animation Panel */}
          {isGenerating ? (
            <div className="rounded-2xl border border-violet-500/30 bg-[#070B14]/90 p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-cyan-300">
                  <Cpu className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    Synthesizing "{topic}"
                  </div>
                  <div className="text-xs text-cyan-300">
                    {LOADING_STEPS[stepIdx]}
                  </div>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                  style={{
                    width: `${((stepIdx + 1) / LOADING_STEPS.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              type="submit"
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white"
            >
              <Wand2 className="h-4 w-4" />
              Generate Mind Map
            </button>
          )}
        </form>

        {/* Quick Preset Chips */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-400">
            Popular presets — click to fill:
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_SUGGESTIONS.map((item) => (
              <button
                key={item.topic}
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  setTopic(item.topic);
                  setSubject(item.subject);
                  setDifficulty(item.difficulty);
                }}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/40 hover:text-white transition"
              >
                {item.topic}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
