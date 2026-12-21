import { useCallback, useMemo, useRef, useState } from 'react';
import { cn } from './utils/cn';
import {
  CRITERIA,
  JUDGES,
  SEED_SCORES,
  SEED_TEAMS,
  judgeLabel,
  teamTotal,
  uid,
  type AllScores,
  type Team,
} from './data/criteria';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Header } from './components/Header';
import { TeamCard } from './components/TeamCard';
import { AddTeamForm } from './components/AddTeamForm';
import { JudgePanel } from './components/JudgePanel';
import { ResultsView } from './components/ResultsView';
import { Reveal } from './components/Reveal';
import { ToastHost, type ToastData } from './components/Toast';
import { IconAward, IconCheck, IconClipboard, IconTrophy } from './components/icons';

type Tab = 'score' | 'results';

export default function App() {
  const [storedJudge, setStoredJudge] = useLocalStorage<number>('jury.judge', 1);
  const judgeId = JUDGES.includes(storedJudge) ? storedJudge : 1;
  const [teams, setTeams] = useLocalStorage<Team[]>('jury.teams', SEED_TEAMS);
  const [allScores, setAllScores] = useLocalStorage<AllScores>('jury.scores', SEED_SCORES);

  const [tab, setTab] = useState<Tab>('score');
  const [openTeams, setOpenTeams] = useState<Record<string, boolean>>(() =>
    teams.length ? { [teams[0].id]: true } : {},
  );

  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const notify = useCallback((kind: ToastData['kind'], text: string) => {
    window.clearTimeout(toastTimer.current);
    const id = Date.now();
    setToast({ id, kind, text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const myMap = useMemo(() => allScores[judgeId] ?? {}, [allScores, judgeId]);

  const changeJudge = (j: number) => {
    if (j === judgeId) return;
    setStoredJudge(j);
    notify('info', `Вы оцениваете как «${judgeLabel(j)}»`);
  };

  const handleScore = (teamId: string, critId: number, value: number | null) => {
    setAllScores((prev) => {
      const judgeMap = { ...(prev[judgeId] ?? {}) };
      const teamMap = { ...(judgeMap[teamId] ?? {}) };
      if (value === null) delete teamMap[critId];
      else teamMap[critId] = value;
      if (Object.keys(teamMap).length === 0) delete judgeMap[teamId];
      else judgeMap[teamId] = teamMap;
      return { ...prev, [judgeId]: judgeMap };
    });
  };

  const addTeam = (rawName: string, rawMembers: string) => {
    const name = rawName.trim();
    const id = uid();
    setTeams((prev) => [...prev, { id, name, members: rawMembers.trim() }]);
    setOpenTeams((prev) => ({ ...prev, [id]: true }));
    notify('ok', `Команда «${name}» добавлена в лист`);
  };

  const updateTeam = (id: string, name: string, members: string) => {
    setTeams((prev) => prev.map((t) => (t.id === id ? { ...t, name, members } : t)));
    notify('ok', 'Данные команды обновлены');
  };

  const deleteTeam = (id: string) => {
    const team = teams.find((t) => t.id === id);
    setTeams((prev) => prev.filter((t) => t.id !== id));
    setAllScores((prev) => {
      const next: AllScores = {};
      for (const j of Object.keys(prev)) {
        const num = Number(j);
        const map = { ...prev[num] };
        delete map[id];
        next[num] = map;
      }
      return next;
    });
    notify('info', team ? `Команда «${team.name}» удалена` : 'Команда удалена');
  };

  const resetMyScores = () => {
    setAllScores((prev) => {
      const next = { ...prev };
      delete next[judgeId];
      return next;
    });
    notify('info', `Оценки «${judgeLabel(judgeId)}» сброшены`);
  };

  const allOpen = teams.length > 0 && teams.every((t) => openTeams[t.id]);
  const toggleAll = () => {
    const v = !allOpen;
    setOpenTeams(Object.fromEntries(teams.map((t) => [t.id, v])));
  };

  const stats = useMemo(() => {
    let fullyScored = 0;
    let pointsGiven = 0;
    let criteriaGiven = 0;
    for (const t of teams) {
      const m = myMap[t.id];
      const k = m ? Object.keys(m).length : 0;
      if (k === CRITERIA.length) fullyScored += 1;
      pointsGiven += teamTotal(m);
      criteriaGiven += k;
    }
    return {
      fullyScored,
      pointsGiven,
      avgGiven: criteriaGiven ? (pointsGiven / criteriaGiven).toFixed(1).replace('.', ',') : '—',
    };
  }, [teams, myMap]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header judgeId={judgeId} onJudgeChange={changeJudge} />

      {/* Шапка-«табло» */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-7 sm:px-6 sm:pt-10">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
            <div className="max-w-xl">
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-300">
                <IconAward className="h-3.5 w-3.5" />
                Конкурс проектов · финал
              </p>
              <h1 className="font-display text-[26px] font-bold leading-[1.12] tracking-tight sm:text-4xl">
                Оценочный лист <span className="text-gold-400">жюри</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-mist-400 sm:text-[15px]">
                Выберите себя в списке жюри и оцените каждую команду по 8 критериям — от 0 до 2
                баллов. Оценки каждого жюри сохраняются отдельно и считаются в итоговом рейтинге.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-ink-600 bg-ink-850 px-7 py-5">
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
              <div className="tnum font-display text-5xl font-extrabold leading-none text-gold-400">
                16
              </div>
              <div className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-mist-500">
                баллов максимум
              </div>
              <div className="tnum mt-3.5 flex gap-5 border-t border-ink-700 pt-3 text-xs text-mist-400">
                <span>
                  <b className="font-bold text-mist-100">8</b> критериев
                </span>
                <span>
                  <b className="font-bold text-mist-100">0–2</b> за каждый
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Липкие вкладки */}
      <div className="sticky top-0 z-30 mt-7 border-y border-ink-700/70 bg-ink-950/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-4 py-2 sm:px-6">
          {(
            [
              { id: 'score' as const, label: 'Оценивание', icon: IconClipboard, count: teams.length },
              { id: 'results' as const, label: 'Итоги', icon: IconTrophy, count: null },
            ]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold outline-none transition-all focus-visible:ring-2 focus-visible:ring-gold-400/60 active:scale-95',
                tab === t.id
                  ? 'bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/40'
                  : 'text-mist-400 hover:bg-ink-800 hover:text-mist-100',
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              {t.count !== null && (
                <span
                  className={cn(
                    'tnum rounded px-1.5 py-0.5 text-[11px] font-bold',
                    tab === t.id ? 'bg-gold-500/25 text-gold-300' : 'bg-ink-700 text-mist-400',
                  )}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
          <span className="tnum ml-auto inline-flex items-center gap-1.5 rounded-md border border-gold-500/30 bg-ink-900 px-2.5 py-1.5 text-[11px] font-bold text-gold-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-400" />
            </span>
            {judgeLabel(judgeId)}
          </span>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {tab === 'score' ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0">
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <h2 className="font-display text-lg font-bold sm:text-xl">
                  Команды <span className="text-gold-400">· {teams.length}</span>
                </h2>
                {teams.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleAll}
                    className="text-[13px] font-semibold text-mist-400 underline-offset-4 outline-none transition hover:text-gold-300 hover:underline focus-visible:text-gold-300"
                  >
                    {allOpen ? 'Свернуть все' : 'Развернуть все'}
                  </button>
                )}
                <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-mist-500">
                  <IconCheck className="h-3.5 w-3.5 text-good-400" />
                  сохраняется автоматически
                </span>
              </div>

              {teams.length === 0 ? (
                <div className="mb-4 rounded-xl border border-ink-700 bg-ink-900/60 px-6 py-12 text-center">
                  <IconTrophy className="mx-auto h-10 w-10 text-ink-500" />
                  <h3 className="mt-3 font-display text-base font-semibold text-mist-300">
                    Команд пока нет
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-mist-500">
                    Добавьте первую команду в форме ниже — она появится в оценочном листе у всех
                    жюри.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {teams.map((t, i) => {
                    const scores = myMap[t.id] ?? {};
                    const others = JUDGES.filter((j) => j !== judgeId).flatMap((j) => {
                      const m = (allScores[j] ?? {})[t.id];
                      const k = m ? Object.keys(m).length : 0;
                      return k > 0
                        ? [{ judge: j, total: teamTotal(m), full: k === CRITERIA.length }]
                        : [];
                    });
                    return (
                      <Reveal key={t.id} delay={Math.min(i * 60, 240)}>
                        <TeamCard
                          team={t}
                          index={i}
                          scores={scores}
                          others={others}
                          isOpen={!!openTeams[t.id]}
                          onToggleOpen={() =>
                            setOpenTeams((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                          }
                          onScore={(critId, value) => handleScore(t.id, critId, value)}
                          onUpdate={(name, members) => updateTeam(t.id, name, members)}
                          onDelete={() => deleteTeam(t.id)}
                        />
                      </Reveal>
                    );
                  })}
                </div>
              )}

              <Reveal delay={80} className="mt-4">
                <AddTeamForm onAdd={addTeam} />
              </Reveal>
            </div>

            <JudgePanel
              judgeId={judgeId}
              teamsCount={teams.length}
              fullyScored={stats.fullyScored}
              pointsGiven={stats.pointsGiven}
              avgGiven={stats.avgGiven}
              onReset={resetMyScores}
            />
          </div>
        ) : (
          <ResultsView teams={teams} allScores={allScores} notify={notify} />
        )}
      </main>

      <footer className="border-t border-ink-800 py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 text-xs text-mist-500 sm:px-6">
          <span className="inline-flex items-center gap-1.5 font-semibold text-mist-400">
            <IconAward className="h-3.5 w-3.5 text-gold-500" />
            Протокол жюри
          </span>
          <span>Оценки хранятся локально в вашем браузере</span>
          <span className="tnum">8 критериев · максимум 16 баллов</span>
        </div>
      </footer>

      <ToastHost toast={toast} />
    </div>
  );
}
