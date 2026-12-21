import { useState } from 'react';
import { cn } from '../utils/cn';
import type { Criterion } from '../data/criteria';
import { IconChevronDown } from './icons';

const ACTIVE: Record<number, string> = {
  0: 'border-bad-500 bg-bad-500 text-mist-100 shadow-[0_3px_14px_-4px_rgba(208,74,62,0.7)]',
  1: 'border-warn-500 bg-warn-500 text-ink-950 shadow-[0_3px_14px_-4px_rgba(209,142,29,0.7)]',
  2: 'border-good-500 bg-good-500 text-ink-950 shadow-[0_3px_14px_-4px_rgba(39,168,110,0.7)]',
};

const LEVEL_BADGE = [
  'bg-bad-500 text-mist-100',
  'bg-warn-500 text-ink-950',
  'bg-good-500 text-ink-950',
];

interface Props {
  criterion: Criterion;
  value: number | undefined;
  onScore: (critId: number, value: number | null) => void;
}

export function CriterionRow({ criterion, value, onScore }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          title="Показать расшифровку баллов"
          className="group flex min-w-0 flex-1 basis-44 items-center gap-2.5 text-left outline-none"
        >
          <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-md border border-ink-600 bg-ink-850 font-display text-[10px] font-bold text-mist-500 transition-colors group-hover:border-gold-500/40 group-hover:text-gold-300 group-focus-visible:border-gold-400">
            {criterion.id}
          </span>
          <span className="truncate text-sm font-semibold text-mist-200 transition-colors group-hover:text-gold-300">
            {criterion.title}
          </span>
          <IconChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-mist-500 transition-transform duration-300 group-hover:text-gold-400',
              expanded && 'rotate-180 text-gold-400',
            )}
          />
        </button>

        <div className="flex items-center gap-1.5" role="group" aria-label={`Оценка: ${criterion.title}`}>
          {[0, 1, 2].map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={value === v}
              title={`${v} б. — ${criterion.levels[v]}`}
              onClick={() => onScore(criterion.id, value === v ? null : v)}
              className={cn(
                'tnum h-9 w-11 rounded-md border text-sm font-bold outline-none transition-all duration-150 hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-gold-400/70 active:translate-y-0 active:scale-90',
                value === v
                  ? ACTIVE[v]
                  : 'border-ink-600 bg-ink-850 text-mist-500 hover:border-mist-500 hover:text-mist-200',
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className={cn('acc', expanded && 'open')}>
        <div>
          <div className="mb-3 space-y-1.5 sm:pl-9">
            {criterion.levels.map((text, i) => (
              <div
                key={i}
                className={cn(
                  'flex items-start gap-2.5 rounded-md border px-3 py-2 transition-colors',
                  value === i
                    ? 'border-ink-500 bg-ink-800'
                    : 'border-ink-700/60 bg-ink-900/60',
                )}
              >
                <span
                  className={cn(
                    'tnum mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded text-[11px] font-bold',
                    LEVEL_BADGE[i],
                  )}
                >
                  {i}
                </span>
                <span className={cn('text-[13px] leading-snug', value === i ? 'text-mist-100' : 'text-mist-400')}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
