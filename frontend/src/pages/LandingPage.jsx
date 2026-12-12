import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Network,
  Bot,
  BookOpenCheck,
  Download,
  Cloud,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { AnimatedPreview } from '../components/landing/AnimatedPreview';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Topic-to-Map Engine',
    desc: 'Turn any syllabus topic into structured, color-coded branches tailored to Beginner, Intermediate, or Advanced depth.',
    accent: 'text-violet-400 bg-violet-500/15 border-violet-500/25',
  },
  {
    icon: Network,
    title: 'Interactive Graph Canvas',
    desc: 'Drag nodes, expand or collapse entire subtrees, add custom ideas, and regenerate branches on demand.',
    accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/25',
  },
  {
    icon: Bot,
    title: 'AI Learning Assistant',
    desc: 'Click any concept for plain-language explanations, worked examples, 60-second summaries, and self-test questions.',
    accent: 'text-fuchsia-400 bg-fuchsia-500/15 border-fuchsia-500/25',
  },
  {
    icon: BookOpenCheck,
    title: 'Smart Revision Notes',
    desc: 'Automatically compile mind maps into editable, topic-grouped study notes with highlighted exam takeaways.',
    accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
  },
  {
    icon: Download,
    title: 'One-Click PNG & PDF Export',
    desc: 'Download crisp high-resolution map diagrams as PNG or export print-ready revision notes directly to PDF.',
    accent: 'text-amber-400 bg-amber-500/15 border-amber-500/25',
  },
  {
    icon: Cloud,
    title: 'Cloud & AWS-Ready Core',
    desc: 'Modular REST architecture built for Amazon S3, API Gateway, Lambda, DynamoDB, and Amazon Bedrock.',
    accent: 'text-sky-400 bg-sky-500/15 border-sky-500/25',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Enter Your Topic & Depth',
    desc: 'Pick a subject and difficulty level—from quick intro intuition to advanced exam rigor.',
  },
  {
    num: '02',
    title: 'Explore & Customize the Map',
    desc: 'Zoom, collapse branches, add custom nodes, and query the AI Learning Assistant on any concept.',
  },
  {
    num: '03',
    title: 'Revise & Export Anywhere',
    desc: 'Convert your map into highlighted revision notes, test yourself with active recall, and export PNG/PDF.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070B14] bg-ambient text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070B14]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo showTag />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition">
              How It Works
            </a>
            <Link to="/library" className="hover:text-white transition">
              Library
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.08] transition"
            >
              Dashboard
            </Link>
            <Link
              to="/generate"
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
            >
              Start Mapping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Intelligent Visual Learning Platform
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              Master Complex Topics with{' '}
              <span className="gradient-text">AI-Crafted Mind Maps</span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-xl">
              Transform dense lectures, textbooks, and exam syllabi into interactive
              knowledge graphs—complete with instant explanations, worked examples,
              and exportable revision notes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/generate"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
              >
                Create Mind Map Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-100 hover:bg-white/[0.09] transition"
              >
                <Layers className="h-4 w-4 text-cyan-400" />
                Open Workspace
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Interactive React Flow Canvas
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                PNG & PDF Export
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Local + AWS-Ready API
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <AnimatedPreview />
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Built for Deep Understanding
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">
            Everything you need to learn faster
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-400">
            Designed like a modern study studio—combining visual thinking, AI
            tutoring, and structured revision in one cohesive flow.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc, accent }) => (
            <div
              key={title}
              className="glass-card group rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/35"
            >
              <div
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="glass-card rounded-3xl p-8 sm:p-10 border border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
                3-Step Workflow
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                From blank page to exam-ready mastery
              </h2>
            </div>
            <Link
              to="/generate"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition"
            >
              Try the AI Generator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
              >
                <div className="font-mono text-xs font-bold text-cyan-400">
                  STEP {step.num}
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-r from-violet-950/70 via-[#10182B] to-cyan-950/60 p-8 sm:p-12 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Ready to visualize your next topic?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-slate-300">
            Generate your first interactive mind map in seconds and build a
            reusable visual study library.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/generate"
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white"
            >
              Launch AI Generator <Sparkles className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/[0.07] bg-[#050810]/80">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8">
          <Logo size="sm" />
          <p className="text-xs text-slate-400 text-center">
            MindMap AI — Intelligent Visual Learning Platform. Built with React,
            React Flow, Flask & AWS-ready architecture.
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-400">
            <Link to="/dashboard" className="hover:text-white transition">
              Dashboard
            </Link>
            <Link to="/library" className="hover:text-white transition">
              Library
            </Link>
            <Link to="/settings" className="hover:text-white transition">
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
