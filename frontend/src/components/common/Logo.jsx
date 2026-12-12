import React from 'react';
import { BrainCircuit } from 'lucide-react';

export function Logo({ size = 'md', showTag = false }) {
  const iconSizes = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSizes = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSizes} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 p-[1px] shadow-glow-violet`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0B1120]/90">
          <BrainCircuit className="h-5 w-5 text-cyan-300" />
        </div>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSizes} font-display font-bold tracking-tight text-white`}>
          MindMap <span className="text-cyan-400">AI</span>
        </span>
        {showTag && (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-slate-400">
            Visual Learning
          </span>
        )}
      </div>
    </div>
  );
}
