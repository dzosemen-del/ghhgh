import { useState } from 'react';
import { cn } from '../utils/cn';
import { IconPlus } from './icons';

interface Props {
  onAdd: (name: string, members: string) => void;
}

const inputCls =
  'w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2.5 text-sm text-mist-100 outline-none transition placeholder:text-mist-500/60 focus:border-gold-500/70 focus:ring-[3px] focus:ring-gold-500/15';

export function AddTeamForm({ onAdd }: Props) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(true);
      setShake((s) => s + 1);
      return;
    }
    onAdd(name, members);
    setName('');
    setMembers('');
    setError(false);
  };

  return (
    <form
      key={shake}
      onSubmit={submit}
      noValidate
      className={cn(
        'rounded-xl border border-dashed bg-ink-900/40 p-4 transition-colors sm:p-5',
        error ? 'animate-shake border-bad-500/70' : 'border-ink-500/70 focus-within:border-gold-500/50',
      )}
    >
      <div className="mb-3.5 flex items-center gap-2.5">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-gold-500/15 text-gold-400">
          <IconPlus className="h-4 w-4" />
        </span>
        <h3 className="font-display text-[13px] font-semibold">Добавить команду</h3>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_auto] lg:items-end">
        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-mist-500">
            Наименование команды *
          </span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error && e.target.value.trim()) setError(false);
            }}
            placeholder="Например, «Вектор»"
            className={cn(inputCls, error && 'border-bad-500/70 focus:border-bad-400 focus:ring-bad-500/15')}
          />
          {error && (
            <span className="mt-1.5 block text-xs font-medium text-bad-300">
              Укажите название команды
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-mist-500">
            Члены команды
          </span>
          <input
            value={members}
            onChange={(e) => setMembers(e.target.value)}
            placeholder="Фамилии через запятую"
            className={inputCls}
          />
        </label>

        <button
          type="submit"
          className="inline-flex h-[42px] items-center justify-center gap-2 rounded-md bg-gold-500 px-5 text-sm font-bold text-ink-950 shadow-[0_6px_20px_-8px_rgba(223,169,47,0.8)] transition hover:bg-gold-400 active:scale-95"
        >
          <IconPlus className="h-4 w-4" strokeWidth={2.4} />
          Добавить
        </button>
      </div>
    </form>
  );
}
