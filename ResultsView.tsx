import { useMemo } from 'react';
import { cn } from '../utils/cn';
import {
  CRITERIA,
  JUDGES,
  MAX_SCORE,
  fmt,
  judgeLabel,
  teamTotal,
  type AllScores,
  type JudgeChip,
  type Team,
} from '../data/criteria';
import { Reveal } from './Reveal';
import { IconDownload, IconMedal, IconSheet, IconTrophy } from './icons';
import { exportAllXlsx } from '../utils/exportXlsx';

interface Props {
  teams: Team[];
  allScores: AllScores;
  notify: (kind: 'ok' | 'bad' | 'info', text: string) => void;
}

const MEDAL_CLS = ['', 'text-gold-400', 'text-[#c9d3e3]', 'text-[#d9a06b]'];

interface Row {
  team: Team;
  entries: JudgeChip[];
  avg: number;
}

export function ResultsView({ teams, allScores, notify }: Props) {
  const rows = useMemo<Row[]>(() => {
    const list: Row[] = teams.map((t) => {
      const entries = JUDGES.flatMap((j) => {
        const m = (allScores[j] ?? {})[t.id];
        const k = m ? Object.keys(m).length : 0;
        return k > 0 ? [{ judge: j, total: teamTotal(m), full: k === CRITERIA.length }] : [];
      });
      const avg = entries.length
        ? entries.reduce((s, e) => s + e.total, 0) / entries.length
        : 0;
      return { team: t, entries, avg };
    });
    list.sort(
      (a, b) =>
        b.avg - a.avg ||
        b.entries.length - a.entries.length ||
        a.team.name.localeCompare(b.team.name, 'ru'),
    );
    return list;
  }, [teams, allScores]);

  const critAvg = useMemo(
    () =>
      CRITERIA.map((c) => {
        let sum = 0;
        let n = 0;
        for (const j of JUDGES) {
          for (const t of teams) {
            const v = (allScores[j] ?? {})[t.id]?.[c.id];
            if (v !== undefined) {
              sum += v;
              n += 1;
            }
          }
        }
        return { c, avg: n ? sum / n : 0, n };
      }),
    [teams, allScores],
  );

  const exportCsv = () => {
    if (!teams.length) {
      notify('bad', 'Нет команд для экспорта');
      return;
    }
    const header = ['Команда', 'Состав', ...JUDGES.map(judgeLabel), 'Средний балл'];
    const body = rows.map((r) => [
      r.team.name,
      r.team.members,
      ...JUDGES.map((j) => {
        const e = r.entries.find((x) => x.judge === j);
        return e ? String(e.total) : '';
      }),
      r.entries.length ? fmt(r.avg) : '',
    ]);
    const csv = [header, ...body]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'protokol-zhyuri.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('ok', 'CSV-файл с итогами выгружен');
  };

  const handleXlsx = () => {
    if (!teams.length) {
      notify('bad', 'Нет команд для экспорта');
      return;
    }
    try {
      exportAllXlsx(teams, allScores);
      notify('ok', 'XLSX выгружен: итоги + листы всех жюри + критерии');
    } catch {
      notify('bad', 'Не удалось создать XLSX-файл');
    }
  };

  let rank = 0;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">Итоговый рейтинг</h2>
          <p className="mt-1 text-sm text-mist-500">
            Средний балл по всем жюри · команд: {teams.length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleXlsx}
            className="inline-flex items-center gap-2 rounded-md bg-gold-500 px-3.5 py-2 text-[13px] font-bold text-ink-950 shadow-[0_6px_20px_-8px_rgba(223,169,47,0.8)] transition hover:bg-gold-400 active:scale-95"
          >
            <IconSheet className="h-4 w-4" strokeWidth={2} />
            Экспорт XLSX · все листы
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-md border border-ink-500 bg-ink-850 px-3.5 py-2 text-[13px] font-semibold text-mist-200 transition hover:border-gold-500/50 hover:text-gold-300 active:scale-95"
          >
            <IconDownload className="h-4 w-4" />
            CSV
          </button>
        </div>
      </div>

      {teams.length === 0 ? (
        <div className="rounded-xl border border-ink-700 bg-ink-900/60 px-6 py-14 text-center">
          <IconTrophy className="mx-auto h-10 w-10 text-ink-500" />
          <p className="mt-3 font-display text-sm font-semibold text-mist-300">
            Команд пока нет — добавьте их во вкладке «Оценивание»
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink-700 bg-ink-900/70">
          <div className="divide-y divide-ink-700/60">
            {rows.map((r, i) => {
              if (r.entries.length > 0) rank += 1;
              const hasScore = r.entries.length > 0;
              const r_ = rank;
              return (
                <Reveal key={r.team.id} delay={Math.min(i * 50, 250)}>
                  <div className={cn('px-4 py-4 transition-colors hover:bg-ink-850/60 sm:px-5', r_ === 1 && hasScore && 'bg-gold-500/[0.045]')}>
                    <div className="flex items-start gap-3">
                      <div className="w-8 shrink-0 pt-0.5 text-center">
                        {hasScore && r_ <= 3 ? (
                          <IconMedal className={cn('mx-auto h-7 w-7', MEDAL_CLS[r_])} />
                        ) : hasScore ? (
                          <span className="tnum font-display text-base font-bold text-mist-500">
                            {r_}
                          </span>
                        ) : (
                          <span className="text-mist-500">—</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="truncate font-display text-[14px] font-semibold text-mist-100 sm:text-[15px]">
                            {r.team.name}
                          </h3>
                          <div className="shrink-0 text-right">
                            <span
                              className={cn(
                                'tnum font-display text-lg font-bold leading-none sm:text-xl',
                                hasScore ? 'text-gold-300' : 'text-mist-500',
                              )}
                            >
                              {hasScore ? fmt(r.avg) : '—'}
                            </span>
                            <span className="ml-1 text-[10px] font-semibold uppercase text-mist-500">
                              / {MAX_SCORE}
                            </span>
                          </div>
                        </div>

                        <p className="mt-0.5 truncate text-xs text-mist-500">
                          {r.team.members || 'состав не указан'}
                        </p>

                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-ink-700">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-700',
                              r_ === 1
                                ? 'bg-gradient-to-r from-gold-600 via-gold-400 to-gold-300'
                                : 'bg-gradient-to-r from-gold-600/70 to-gold-500/70',
                            )}
                            style={{ width: `${(r.avg / MAX_SCORE) * 100}%` }}
                          />
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {r.entries.length === 0 ? (
                            <span className="text-xs italic text-mist-500">Оценок пока нет</span>
                          ) : (
                            r.entries.map((e) => (
                              <span
                                key={e.judge}
                                title={`${judgeLabel(e.judge)}${e.full ? '' : ' · оценка неполная'}`}
                                className={cn(
                                  'tnum rounded border px-1.5 py-0.5 text-[11px] font-semibold',
                                  e.full
                                    ? 'border-ink-500 bg-ink-800 text-mist-300'
                                    : 'border-dashed border-warn-500/50 bg-warn-500/5 text-warn-300',
                                )}
                              >
                                Ж{e.judge} · {e.total}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      )}

      <Reveal delay={120}>
        <section className="mt-6 rounded-xl border border-ink-700 bg-ink-900/70 p-4 sm:p-5">
          <h3 className="font-display text-[13px] font-semibold">Средний балл по критериям</h3>
          <p className="mb-4 mt-0.5 text-xs text-mist-500">
            Все оценки всех жюри, шкала 0–2 — где командам сложнее всего
          </p>
          <div className="space-y-3">
            {critAvg.map(({ c, avg, n }) => (
              <div key={c.id}>
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span className="truncate text-[13px] text-mist-300">
                    <span className="tnum mr-1.5 font-semibold text-mist-500">{c.id}.</span>
                    {c.title}
                  </span>
                  <span
                    className={cn(
                      'tnum shrink-0 text-[13px] font-bold',
                      n === 0
                        ? 'text-mist-500'
                        : avg >= 1.6
                          ? 'text-good-400'
                          : avg >= 1
                            ? 'text-warn-300'
                            : 'text-bad-300',
                    )}
                  >
                    {n ? fmt(avg) : '—'}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-300 transition-all duration-700"
                    style={{ width: `${(avg / 2) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
