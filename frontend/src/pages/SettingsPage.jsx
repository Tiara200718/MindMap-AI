import React, { useState } from 'react';
import {
  User,
  Palette,
  Info,
  Cloud,
  CheckCircle2,
  Save,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useApp } from '../context/AppContext';
import { THEME_PRESETS } from '../constants/topics';

export function SettingsPage() {
  const { settings, updateSettings, apiOnline, clearWorkspaceCache } = useApp();
  const [form, setForm] = useState(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Preferences & System
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Settings
          </h1>
        </div>

        {/* Profile Placeholder */}
        <form
          onSubmit={handleSave}
          className="glass-card rounded-2xl p-6 space-y-5 border border-white/10"
        >
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3">
            <User className="h-4 w-4 text-violet-400" />
            <h2 className="font-display text-base font-bold text-white">
              Learner Profile
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Display Name
              </label>
              <input
                type="text"
                value={form.studentName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, studentName: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070B14]/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Field / Major
              </label>
              <input
                type="text"
                value={form.major}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, major: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070B14]/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300">
              Current Study Goal
            </label>
            <input
              type="text"
              value={form.studyGoal}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, studyGoal: e.target.value }))
              }
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070B14]/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {/* Theme Preference */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Palette className="h-4 w-4 text-cyan-400" />
              Accent Theme Preference
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {THEME_PRESETS.map((preset) => {
                const active = form.themeId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, themeId: preset.id }))
                    }
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-cyan-400/60 bg-violet-500/15'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: preset.primary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: preset.secondary }}
                        />
                      </div>
                      {active && (
                        <CheckCircle2 className="h-4 w-4 text-cyan-300" />
                      )}
                    </div>
                    <div className="mt-2 text-xs font-bold text-white">
                      {preset.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {preset.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" /> Save Preferences
            </button>
          </div>
        </form>

        {/* Architecture & Application Info */}
        <div className="glass-card rounded-2xl p-6 space-y-4 border border-white/10">
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3">
            <Info className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-base font-bold text-white">
              Application & Cloud Architecture Info
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="text-slate-400">Application Version</div>
              <div className="mt-1 font-mono font-semibold text-white">
                MindMap AI v1.0.0
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="text-slate-400">Flask REST Backend</div>
              <div className="mt-1 font-semibold text-emerald-300">
                {apiOnline ? 'Online (Local Mock AI Engine)' : 'LocalStorage Fallback'}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 sm:col-span-2">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Cloud className="h-3.5 w-3.5 text-violet-400" />
                AWS Cloud Readiness
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-300">
                Configured with modular provider and repository interfaces for
                Amazon S3, API Gateway, AWS Lambda, DynamoDB, and Amazon Bedrock.
                Currently running 100% locally with zero cloud charges.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
            <div>
              <div className="text-xs font-semibold text-slate-200">
                Clear Browser Local Cache
              </div>
              <div className="text-[11px] text-slate-400">
                Removes cached mind maps and recent activity from LocalStorage.
              </div>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearWorkspaceCache();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-slate-200"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear Local Data
              </button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
