import { JUDGES } from '../data/criteria';
import { IconAward, IconBadge, IconChevronDown } from './icons';

interface Props {
  judgeId: number;
  onJudgeChange: (id: number) => void;
}

export function Header({ judgeId, onJudgeChange }: Props) {
  return (
    <header className="relative border-b border-ink-700/70 bg-ink-950/60">
      <div className="h-1 w-full bg-gradient-to-r from-gold-500 via-gold-400/50 to-transparent" />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-gold-500/30 bg-gold-500/10 text-gold-400 shadow-[0_0_24px_-6px_rgba(223,169,47,0.5)]">
            <IconAward className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-[15px] font-bold leading-tight tracking-tight sm:text-base">
              Протокол жюри
            </p>
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-mist-500">
              защита проектов · оценочный лист
            </p>
          </div>
        </div>

        <label className="relative ml-auto block">
          <span className="mb-1 block text-right text-[10px] font-bold uppercase tracking-[0.16em] text-mist-500">
            Оценивает
          </span>
          <span className="relative block">
            <IconBadge className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400" />
            <select
              value={judgeId}
              onChange={(e) => onJudgeChange(Number(e.target.value))}
              className="w-full cursor-pointer appearance-none rounded-md border border-gold-500/40 bg-ink-800 py-2.5 pl-9 pr-9 text-sm font-bold text-gold-300 shadow-[0_0_0_3px_rgba(223,169,47,0.08)] outline-none transition-all hover:border-gold-400/70 focus:border-gold-400 focus:shadow-[0_0_0_3px_rgba(223,169,47,0.2)] sm:w-auto sm:min-w-36"
            >
              {JUDGES.map((j) => (
                <option key={j} value={j} className="bg-ink-800 text-mist-100">
                  Жюри {j}
                </option>
              ))}
            </select>
            <IconChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-400" />
          </span>
        </label>
      </div>
    </header>
  );
}
