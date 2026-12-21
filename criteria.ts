export interface Criterion {
  id: number;
  title: string;
  /** Расшифровка уровней: [0 баллов, 1 балл, 2 балла] */
  levels: [string, string, string];
}

export interface Team {
  id: string;
  name: string;
  members: string;
}

/** teamId → { criterionId → 0|1|2 } */
export type CriterionScores = Record<number, number>;
export type ScoreMap = Record<string, CriterionScores>;
/** judgeId → ScoreMap */
export type AllScores = Record<number, ScoreMap>;

export interface JudgeChip {
  judge: number;
  total: number;
  full: boolean;
}

export const MAX_SCORE = 16;
export const JUDGES = [1, 2, 3, 4, 5, 6];
export const judgeLabel = (j: number) => `Жюри ${j}`;

export const CRITERIA: Criterion[] = [
  {
    id: 1,
    title: 'Продукт',
    levels: [
      'Не соответствует ТЗ или не работает.',
      'В основном соответствует ТЗ, не более 2 неполадок.',
      'Полностью соответствует ТЗ, без сбоев.',
    ],
  },
  {
    id: 2,
    title: 'Инструменты разработки',
    levels: [
      'Нет обоснования выбора.',
      'Выбор обоснован частично.',
      'Выбор обоснован полностью.',
    ],
  },
  {
    id: 3,
    title: 'Архитектура системы',
    levels: [
      'Не могут объяснить, как устроена система.',
      'Описывают схему без обоснования решений.',
      'Объясняют схему и обосновывают решения.',
    ],
  },
  {
    id: 4,
    title: 'Понимание компонентов',
    levels: [
      'Не объясняют назначение компонентов.',
      'Знают роли компонентов, но путаются в связях.',
      'Объясняют роли компонентов и обмен данными между ними.',
    ],
  },
  {
    id: 5,
    title: 'Дизайн',
    levels: [
      'Явные проблемы интерфейса, более двух ошибок в тексте.',
      'Мелкие недочёты, 1–2 ошибки, стандартный дизайн.',
      'Корректное отображение, отсутствие ошибок, оригинальный дизайн.',
    ],
  },
  {
    id: 6,
    title: 'Презентация',
    levels: [
      'Преобладает текст, более двух ошибок, трудно воспринимать.',
      'Мелкие нарушения, не более 2 ошибок.',
      'Отличное оформление, правила соблюдены.',
    ],
  },
  {
    id: 7,
    title: 'Выступление',
    levels: [
      'Нет структуры, доклад читают, нет контакта с аудиторией.',
      'Мелкие отклонения от структуры.',
      'Логичное и уверенное выступление, есть контакт с аудиторией.',
    ],
  },
  {
    id: 8,
    title: 'Ответы на вопросы',
    levels: [
      'Не менее половины ответов не даны или неверны.',
      'Есть ошибки или неточности.',
      'Все ответы верны и информативны.',
    ],
  },
];

export const teamTotal = (m?: CriterionScores) =>
  m ? Object.values(m).reduce((a, b) => a + b, 0) : 0;

export const fmt = (n: number) => n.toFixed(1).replace('.', ',');

export const uid = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/* Стартовые данные для демонстрации (можно удалить через интерфейс) */
export const SEED_TEAMS: Team[] = [
  { id: 't1', name: 'Вектор', members: 'Иванова А., Петров К., Смирнова Д.' },
  { id: 't2', name: 'Квант', members: 'Орлов М., Соколова Е., Кузнецов И.' },
  { id: 't3', name: 'Нейрон', members: 'Волкова П., Морозов Т., Лебедева Н.' },
];

export const SEED_SCORES: AllScores = {
  1: {
    t1: { 1: 2, 2: 2, 3: 1, 4: 2, 5: 2, 6: 1, 7: 2, 8: 2 },
    t2: { 1: 2, 2: 1, 3: 2, 4: 1, 5: 2, 6: 2, 7: 1, 8: 2 },
    t3: { 1: 1, 2: 2, 3: 2, 4: 2, 5: 1, 6: 2, 7: 2, 8: 1 },
  },
  2: {
    t1: { 1: 2, 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 1 },
    t2: { 1: 2, 2: 2, 3: 1, 4: 2, 5: 2, 6: 1, 7: 2, 8: 2 },
  },
};
