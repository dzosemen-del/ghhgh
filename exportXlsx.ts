import * as XLSX from 'xlsx';
import {
  CRITERIA,
  JUDGES,
  MAX_SCORE,
  judgeLabel,
  teamTotal,
  type AllScores,
  type Team,
} from '../data/criteria';

type Cell = string | number;

/**
 * Выгрузка всего протокола в один XLSX:
 *  • «Итоги»     — рейтинг по среднему баллу всех жюри
 *  • «Жюри 1…6»  — оценочный лист каждого жюри (команды × критерии)
 *  • «Критерии»  — полная расшифровка шкалы оценивания
 */
export function exportAllXlsx(teams: Team[], allScores: AllScores) {
  const wb = XLSX.utils.book_new();
  const date = new Date().toLocaleDateString('ru-RU');

  /* ── Лист «Итоги» ───────────────────────────────────────────── */
  const rows = teams
    .map((t) => {
      const entries = JUDGES.map((j) => {
        const m = (allScores[j] ?? {})[t.id];
        return m && Object.keys(m).length > 0 ? teamTotal(m) : null;
      });
      const scored = entries.filter((x): x is number => x !== null);
      const avg = scored.length
        ? Math.round((scored.reduce((a, b) => a + b, 0) / scored.length) * 10) / 10
        : null;
      return { team: t, entries, scoredCount: scored.length, avg };
    })
    .sort(
      (a, b) =>
        (b.avg ?? -1) - (a.avg ?? -1) ||
        b.scoredCount - a.scoredCount ||
        a.team.name.localeCompare(b.team.name, 'ru'),
    );

  const totalsHeader = ['Место', 'Команда', 'Состав', ...JUDGES.map(judgeLabel), 'Средний балл'];
  const totalsAoa: Cell[][] = [
    ['Протокол жюри — итоговый рейтинг'],
    [`Дата выгрузки: ${date}`, '', '', '', '', '', '', '', '', `Максимум: ${MAX_SCORE} баллов`],
    [],
    totalsHeader,
  ];
  let place = 0;
  for (const r of rows) {
    if (r.avg !== null) place += 1;
    totalsAoa.push([
      r.avg !== null ? place : '—',
      r.team.name,
      r.team.members,
      ...r.entries.map((v) => v ?? ''),
      r.avg ?? '',
    ]);
  }
  const wsTotals = XLSX.utils.aoa_to_sheet(totalsAoa);
  wsTotals['!cols'] = [
    { wch: 6 },
    { wch: 22 },
    { wch: 36 },
    ...JUDGES.map(() => ({ wch: 9 })),
    { wch: 14 },
  ];
  wsTotals['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: totalsHeader.length - 1 } }];
  XLSX.utils.book_append_sheet(wb, wsTotals, 'Итоги');

  /* ── Листы «Жюри 1…6» ───────────────────────────────────────── */
  for (const j of JUDGES) {
    const header = [
      'Команда',
      'Состав',
      ...CRITERIA.map((c) => `${c.id}. ${c.title}`),
      `Итого (${MAX_SCORE})`,
    ];
    const aoa: Cell[][] = [
      [`Оценочный лист — ${judgeLabel(j)}`],
      [`Дата выгрузки: ${date}`],
      [],
      header,
    ];
    for (const t of teams) {
      const m = (allScores[j] ?? {})[t.id] ?? {};
      const scored = Object.keys(m).length;
      aoa.push([
        t.name,
        t.members,
        ...CRITERIA.map((c) => m[c.id] ?? ''),
        scored ? teamTotal(m) : '',
      ]);
    }
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 22 },
      { wch: 36 },
      ...CRITERIA.map(() => ({ wch: 17 })),
      { wch: 10 },
    ];
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: header.length - 1 } }];
    XLSX.utils.book_append_sheet(wb, ws, judgeLabel(j));
  }

  /* ── Лист «Критерии» ────────────────────────────────────────── */
  const critAoa: Cell[][] = [
    ['Критерии оценивания'],
    [`Максимальная оценка: ${MAX_SCORE} баллов (8 критериев × 2 балла)`],
    [],
    ['№', 'Критерий', '0 баллов', '1 балл', '2 балла'],
    ...CRITERIA.map((c) => [c.id, c.title, ...c.levels]),
  ];
  const wsCrit = XLSX.utils.aoa_to_sheet(critAoa);
  wsCrit['!cols'] = [{ wch: 4 }, { wch: 26 }, { wch: 44 }, { wch: 44 }, { wch: 44 }];
  wsCrit['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];
  XLSX.utils.book_append_sheet(wb, wsCrit, 'Критерии');

  XLSX.writeFile(wb, 'protokol-zhyuri.xlsx');
}
