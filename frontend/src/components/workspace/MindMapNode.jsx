import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { ChevronDown, ChevronRight, Sparkles } from 'lucide-react';

export const MindMapNode = memo(function MindMapNode({ id, data, selected }) {
  const level = data?.level ?? 2;
  const color = data?.color || '#8B5CF6';
  const isRoot = level === 0;
  const isBranch = level === 1;
  const hasChildren = Boolean(data?.hasChildren);
  const collapsed = Boolean(data?.collapsed);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (typeof data?.onToggleCollapse === 'function') {
      data.onToggleCollapse(id);
    }
  };

  if (isRoot) {
    return (
      <div
        className={`relative min-w-[210px] max-w-[270px] rounded-2xl px-5 py-4 text-center transition-all duration-200 ${
          selected
            ? 'ring-2 ring-cyan-400 shadow-glow-cyan scale-[1.02]'
            : 'shadow-glow-violet'
        }`}
        style={{
          background:
            'linear-gradient(135deg, rgba(139, 92, 246, 0.92), rgba(79, 70, 229, 0.92), rgba(6, 182, 212, 0.85))',
          border: '1px solid rgba(255,255,255,0.28)',
        }}
      >
        <Handle
          type="target"
          position={Position.Top}
          className="!opacity-0 !w-2 !h-2"
        />
        <Handle
          type="source"
          position={Position.Bottom}
          className="!opacity-0 !w-2 !h-2"
        />
        <div className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-100">
          <Sparkles className="h-3 w-3" /> {data.subject || 'Topic'}
        </div>
        <div className="mt-1.5 font-display text-base font-extrabold text-white leading-snug">
          {data.label}
        </div>
        {data.difficulty && (
          <div className="mt-1 text-[10px] font-medium text-violet-100/90">
            {data.difficulty} Level
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`group relative min-w-[175px] max-w-[240px] rounded-xl px-4 py-3 transition-all duration-150 backdrop-blur-xl ${
        selected
          ? 'bg-[#121D36]/95 ring-2 ring-cyan-400/80 shadow-glow-cyan'
          : 'bg-[#0D1526]/90 hover:bg-[#111C33]/95'
      }`}
      style={{
        border: `1px solid ${selected ? '#22D3EE' : `${color}55`}`,
        boxShadow: selected
          ? `0 0 24px -4px ${color}66`
          : '0 10px 25px -12px rgba(2, 6, 23, 0.85)',
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-slate-400/60 !border-none !w-2 !h-2"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-slate-400/60 !border-none !w-2 !h-2"
      />

      {/* Colored top accent bar */}
      <div
        className="absolute inset-x-3 top-0 h-[2.5px] rounded-full"
        style={{ backgroundColor: color }}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: color }}
            />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {isBranch ? 'Branch' : 'Concept'}
            </span>
          </div>
          <div
            className={`mt-1 font-display leading-snug text-slate-100 ${
              isBranch ? 'text-sm font-bold' : 'text-xs font-semibold'
            }`}
          >
            {data.label}
          </div>
        </div>

        {hasChildren && (
          <button
            type="button"
            onClick={handleToggle}
            title={collapsed ? 'Expand branch' : 'Collapse branch'}
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/15 hover:text-white transition"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {collapsed && hasChildren && (
        <div className="mt-2 inline-flex items-center rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-cyan-300">
          +{data.childCount} hidden
        </div>
      )}
    </div>
  );
});
