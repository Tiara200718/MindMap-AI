import React, { useState } from 'react';
import { Sparkles, Cpu, Layers, Zap } from 'lucide-react';

const PREVIEW_NODES = [
  {
    id: 'core',
    title: 'Core Architecture',
    color: '#8B5CF6',
    pos: 'top-6 left-6',
    detail: 'Layered artificial neurons transform inputs using weights, bias, and non-linear activations.',
  },
  {
    id: 'train',
    title: 'Backpropagation',
    color: '#06B6D4',
    pos: 'top-6 right-6',
    detail: 'Chain-rule gradients flow backward from loss functions to optimize every parameter.',
  },
  {
    id: 'reg',
    title: 'Regularization',
    color: '#D946EF',
    pos: 'bottom-8 left-6',
    detail: 'Dropout, LayerNorm, and weight decay prevent overfitting on unseen test sets.',
  },
  {
    id: 'trans',
    title: 'Transformers',
    color: '#10B981',
    pos: 'bottom-8 right-6',
    detail: 'Multi-head self-attention models global token dependencies in parallel.',
  },
];

export function AnimatedPreview() {
  const [selectedId, setSelectedId] = useState('train');
  const active = PREVIEW_NODES.find((n) => n.id === selectedId) || PREVIEW_NODES[0];

  return (
    <div className="glass-card relative rounded-2xl p-5 sm:p-6 overflow-hidden border border-white/10">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-violet-600/20 blur-3xl animate-pulse-glow" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl animate-pulse-glow" />

      {/* Top mini chrome */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-xs font-mono text-slate-400">
            neural-networks.mindmap
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
          <Sparkles className="h-3 w-3" /> Interactive Preview
        </span>
      </div>

      {/* Interactive SVG & Node Canvas */}
      <div className="relative h-72 sm:h-80 rounded-xl bg-[#060913]/90 border border-white/[0.06] overflow-hidden">
        {/* Dot Grid */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.35) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Animated Connection Lines */}
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
        >
          <path
            d="M 200 150 Q 130 95 95 62"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="opacity-70"
          />
          <path
            d="M 200 150 Q 270 95 305 62"
            fill="none"
            stroke="#06B6D4"
            strokeWidth="2.5"
            className="opacity-85"
          />
          <path
            d="M 200 150 Q 130 205 95 238"
            fill="none"
            stroke="#D946EF"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="opacity-70"
          />
          <path
            d="M 200 150 Q 270 205 305 238"
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="opacity-70"
          />
        </svg>

        {/* Central Topic Node */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="animate-float rounded-2xl bg-gradient-to-br from-violet-600/90 to-indigo-700/90 border border-violet-300/40 px-4 py-2.5 shadow-glow-violet text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
              <Cpu className="h-3 w-3" /> Central Topic
            </div>
            <div className="mt-0.5 text-sm font-display font-bold text-white whitespace-nowrap">
              Neural Networks
            </div>
          </div>
        </div>

        {/* Interactive Branch Nodes */}
        {PREVIEW_NODES.map((node) => {
          const isSelected = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              className={`absolute ${node.pos} z-10 rounded-xl px-3 py-2 text-left transition-all duration-200 border backdrop-blur-md ${
                isSelected
                  ? 'scale-105 bg-slate-900/95 border-cyan-400/60 shadow-glow-cyan'
                  : 'bg-slate-900/80 border-white/10 hover:border-white/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: node.color }}
                />
                <span className="text-xs font-semibold text-slate-100 whitespace-nowrap">
                  {node.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live AI Insight Strip */}
      <div className="mt-4 flex items-start gap-3 rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
          <Zap className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <span>{active.title}</span>
            <span className="text-[10px] font-normal text-cyan-400">
              Click any node above
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            {active.detail}
          </p>
        </div>
      </div>
    </div>
  );
}
