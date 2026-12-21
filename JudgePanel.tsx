import { useState } from 'react';
import { judgeLabel } from '../data/criteria';
import { IconBadge, IconInfo, IconReset } from './icons';

interface Props {
  judgeId: number;
  teamsCount: number;
  fullyScored: number;
  pointsGiven: number;
  avgGiven: string;
  onReset: () => void;
}

const SCALE = [
  { v: 0, cls: 'bg-bad-500 text-mist-100', text: 'не соответствует / нет ответа' },
  { v: 1, cls: 'bg-warn-500 text-ink-950', text: 'частично, есть недочёты' },
  { v: 2, cls: 'bg-good-500 text-ink-950', text: 'полностью соответствует' },
];

export function JudgePanel({ judgeId, teamsCount, fullyScored, pointsGiven, avgGiven, onReset }: Props) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="space-y-4 lg:sticky lg:top-[70px]">
      <section className="overflow-hidden rounded-xl border border-ink-700 bg-ink-900/70">
        <header className="flex items-center gap-2.5 border-b border-ink-700/70 bg-ink-850/80 px-4 py-3">
          <IconBadge className="h-4 w-4 text-gold-400" />
          <h3 className="font-display text-[13px] font-semibold">Сводка · {judgeLabel(judgeId)}</h3>
        </header>
        <dl className="space-y-2.5 px-4 py-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[13px] text-mist-500">Оценено полностью</dt>
            <dd className="tnum text-sm font-bold text-mist-100">
              {fullyScored} <span className="font-medium text-mist-500">из {teamsCount}</span>
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[13px] text-mist-500">Выставлено баллов</dt>
            <dd className="tnum text-sm font-bold text-gold-300">{pointsGiven}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[13px] text-mist-500">Средний балл за критерий</dt>
            <dd className="tnum text-sm font-bold text-mist-100">{avgGiven}</dd>
          </div>
        </dl>
        <div className="border-t border-ink-700/70 px-4 py-3">
          {confirming ? (
            <div className="space-y-2">
              <p className="text-[13px] leading-snug text-warn-300">
                Сбросить все оценки «{judgeLabel(judgeId)}»? Действие необратимо.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirming(false);
                  }}
                  className="flex-1 rounded-md bg-bad-500 px-3 py-1.5 text-[13px] font-bold text-mist-100 transition hover:bg-bad-400 active:scale-95"
                >
                  Да, сбросить
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="flex-1 rounded-md border border-ink-500 px-3 py-1.5 text-[13px] font-semibold text-mist-300 transition hover:border-mist-500 active:scale-95"
                >
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-ink-500 px-3 py-2 text-[13px] font-semibold text-mist-400 transition hover:border-bad-500/60 hover:bg-bad-500/10 hover:text-bad-300 active:scale-95"
            >
              <IconReset className="h-3.5 w-3.5" />
              Сбросить мои оценки
            </button>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-ink-700 bg-ink-900/70 px-4 py-3.5">
        <h3 className="mb-3 font-display text-[13px] font-semibold">Шкала оценки</h3>
        <ul className="space-y-2">
          {SCALE.map((s) => (
            <li key={s.v} className="flex items-center gap-2.5">
              <span
                className={`tnum grid h-6 w-6 shrink-0 place-items-center rounded font-display text-[11px] font-bold ${s.cls}`}
              >
                {s.v}
              </span>
              <span className="text-[13px] text-mist-400">{s.text}</span>
            </li>
          ))}
        </ul>
        <p className="tnum mt-3.5 border-t border-ink-700/60 pt-3 text-xs font-semibold text-gold-300">
          8 критериев × 2 балла = максимум 16
        </p>
      </section>

      <section className="flex items-start gap-2.5 rounded-xl border border-ink-700/70 bg-ink-900/40 px-4 py-3.5">
        <IconInfo className="mt-0.5 h-4 w-4 shrink-0 text-mist-500" />
        <p className="text-xs leading-relaxed text-mist-500">
          Список команд общий для всех. Оценки каждого жюри хранятся отдельно и остаются в этом
          браузере — можно закрывать страницу и возвращаться.
        </p>
      </section>
    </div>
  );
}
