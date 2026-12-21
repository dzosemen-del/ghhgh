import { useState } from 'react';
import { cn } from '../utils/cn';
import {
  CRITERIA,
  MAX_SCORE,
  teamTotal,
  type CriterionScores,
  type JudgeChip,
  type Team,
} from '../data/criteria';
import { CriterionRow } from './CriterionRow';
import { IconCheck, IconChevronDown, IconPencil, IconTrash, IconUsers } from './icons';

interface Props {
  team: Team;
  index: number;
  scores: CriterionScores;
  others: JudgeChip[];
  isOpen: boolean;
  onToggleOpen: () => void;
  onScore: (critId: number, value: number | null) => void;
  onUpdate: (name: string, members: string) => void;
  onDelete: () => void;
}

const inputCls =
  'w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-mist-100 outline-none transition placeholder:text-mist-500/60 focus:border-gold-500/70 focus:ring-[3px] focus:ring-gold-500/15';

export function TeamCard({
  team,
  index,
  scores,
  others,
  isOpen,
  onToggleOpen,
  onScore,
  onUpdate,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState(team.name);
  const [members, setMembers] = useState(team.members);

  const total = teamTotal(scores);
  const count = Object.keys(scores).length;
  const complete = count === CRITERIA.length;
  const judgesScored = others.length + (count > 0 ? 1 : 0);

  const badgeCls =
    count === 0
      ? 'border-ink-500 bg-ink-850 text-mist-400'
      : !complete
        ? 'border-gold-500/40 bg-gold-500/10 text-gold-300'
        : total >= 12
          ? 'border-good-500/50 bg-good-500/10 text-good-300'
          : total >= 7
            ? 'border-warn-500/50 bg-warn-500/10 text-warn-300'
            : 'border-bad-500/50 bg-bad-500/10 text-bad-300';

  const save = () => {
    if (!name.trim()) return;
    onUpdate(name.trim(), members.trim());
    setEditing(false);
  };

  return (
    <article
      className={cn(
        'overflow-hidden rounded-xl border bg-ink-900/70 transition-all duration-300',
        isOpen
          ? 'border-gold-500/35 shadow-[0_10px_36px_-16px_rgba(223,169,47,0.35)]'
          : 'border-ink-700 hover:border-ink-500',
      )}
    >
      {editing ? (
        <div className="border-b border-ink-700 px-4 py-4 sm:px-5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-mist-500">
                Наименование команды
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && save()}
                className={inputCls}
                autoFocus
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-mist-500">
                Члены команды
              </span>
              <input
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && save()}
                placeholder="Фамилии через запятую"
                className={inputCls}
              />
            </label>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={!name.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-gold-500 px-3.5 py-2 text-[13px] font-bold text-ink-950 transition hover:bg-gold-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconCheck className="h-3.5 w-3.5" />
              Сохранить
            </button>
            <button
              type="button"
              onClick={() => {
                setName(team.name);
                setMembers(team.members);
                setEditing(false);
              }}
              className="rounded-md border border-ink-500 px-3.5 py-2 text-[13px] font-semibold text-mist-300 transition hover:border-mist-500 hover:text-mist-100 active:scale-95"
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <header className="flex items-center gap-2 px-4 py-3.5 sm:gap-3 sm:px-5">
          <span className="tnum grid h-8 w-8 shrink-0 place-items-center rounded-md border border-ink-600 bg-ink-850 font-display text-[11px] font-bold text-gold-400">
            {String(index + 1).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={onToggleOpen}
            className="min-w-0 flex-1 text-left outline-none group/name"
            aria-expanded={isOpen}
          >
            <h3 className="truncate font-display text-[14px] font-semibold leading-tight text-mist-100 transition-colors group-hover/name:text-gold-300 sm:text-[15px]">
              {team.name}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-mist-500">
              <IconUsers className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{team.members || 'состав не указан'}</span>
            </p>
          </button>

          <div className="shrink-0 text-right">
            <div
              key={total}
              className={cn(
                'animate-pop inline-block rounded-md border px-2 py-1 font-display text-sm font-bold leading-none',
                badgeCls,
              )}
            >
              <span className="tnum">{total}</span>
              <span className="text-[10px] font-semibold opacity-60">/{MAX_SCORE}</span>
            </div>
            <div className="tnum mt-1 text-[10px] font-medium uppercase tracking-wide text-mist-500">
              {count}/8 · жюри {judgesScored}/6
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              title="Редактировать команду"
              onClick={() => {
                setName(team.name);
                setMembers(team.members);
                setEditing(true);
              }}
              className="grid h-8 w-8 place-items-center rounded-md text-mist-500 outline-none transition hover:bg-ink-800 hover:text-gold-300 focus-visible:ring-2 focus-visible:ring-gold-400/60 active:scale-90"
            >
              <IconPencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Удалить команду"
              onClick={() => setConfirmDelete(true)}
              className="grid h-8 w-8 place-items-center rounded-md text-mist-500 outline-none transition hover:bg-bad-500/15 hover:text-bad-300 focus-visible:ring-2 focus-visible:ring-bad-400/60 active:scale-90"
            >
              <IconTrash className="h-4 w-4" />
            </button>
            <button
              type="button"
              title={isOpen ? 'Свернуть' : 'Развернуть критерии'}
              onClick={onToggleOpen}
              className="grid h-8 w-8 place-items-center rounded-md text-mist-500 outline-none transition hover:bg-ink-800 hover:text-mist-200 focus-visible:ring-2 focus-visible:ring-gold-400/60"
            >
              <IconChevronDown
                className={cn('h-4 w-4 transition-transform duration-300', isOpen && 'rotate-180 text-gold-400')}
              />
            </button>
          </div>
        </header>
      )}

      {confirmDelete && (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-bad-500/30 bg-bad-500/10 px-4 py-2.5 sm:px-5">
          <span className="text-[13px] font-medium text-bad-300">
            Удалить команду и оценки всех жюри?
          </span>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={onDelete}
              className="rounded-md bg-bad-500 px-3 py-1.5 text-[13px] font-bold text-mist-100 transition hover:bg-bad-400 active:scale-95"
            >
              Удалить
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-md border border-ink-500 px-3 py-1.5 text-[13px] font-semibold text-mist-300 transition hover:border-mist-500 active:scale-95"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      <div className={cn('acc', isOpen && 'open')}>
        <div>
          <div className="border-t border-ink-700/60 px-4 sm:px-5">
            <div className="flex items-center justify-between pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-mist-500">
              <span>Критерий</span>
              <span>Балл</span>
            </div>
            <div className="divide-y divide-ink-700/40">
              {CRITERIA.map((c) => (
                <CriterionRow key={c.id} criterion={c} value={scores[c.id]} onScore={onScore} />
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-ink-700/60 bg-ink-950/40 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-300 transition-all duration-500"
                  style={{ width: `${(total / MAX_SCORE) * 100}%` }}
                />
              </div>
              <span className="tnum shrink-0 text-xs font-bold text-mist-300">
                {total} / {MAX_SCORE}
              </span>
              {complete ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-good-400">
                  <IconCheck className="h-3.5 w-3.5" />
                  готово
                </span>
              ) : (
                <span className="tnum shrink-0 text-[11px] font-semibold text-warn-300">
                  без оценки: {CRITERIA.length - count}
                </span>
              )}
            </div>

            {others.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-mist-500">Другие жюри:</span>
                {others.map((o) => (
                  <span
                    key={o.judge}
                    title={`Жюри ${o.judge}${o.full ? '' : ' · оценка неполная'}`}
                    className={cn(
                      'tnum rounded border px-1.5 py-0.5 text-[11px] font-semibold',
                      o.full
                        ? 'border-ink-500 bg-ink-800 text-mist-300'
                        : 'border-dashed border-warn-500/50 bg-warn-500/5 text-warn-300',
                    )}
                  >
                    Ж{o.judge} · {o.total}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
