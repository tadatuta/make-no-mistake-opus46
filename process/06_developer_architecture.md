# 06. Developer — Техническая архитектура WTF.js

**Роль:** Lead Developer  
**Дата:** 2026-02-23

---

## Технический стек

| Слой | Технология | Обоснование |
|------|-----------|-------------|
| Build | Vite | Быстрая сборка, zero-config |
| Language | TypeScript | Type-safety, лучше DX |
| Framework | Vanilla TS | Минимальный размер, макс. скорость |
| Styling | Vanilla CSS | Полный контроль, CSS Variables, анимации |
| Fonts | Google Fonts (JetBrains Mono, Inter, Fira Code) | Бренд-стиль |
| Syntax Highlight | highlight.js (CDN) | Подсветка кода в задачах |
| Hosting | GitHub Pages | $0, CI/CD через Actions |
| AI | Google Gemini API (free tier) | Генерация задач offline |

## Архитектура приложения

```
wtfjs/
├── index.html              # Entry point
├── vite.config.ts          # Vite config (base path for GH Pages)
├── tsconfig.json
├── package.json
├── public/
│   └── puzzles/
│       └── 2026-02-23.json # Сегодняшний набор задач
├── src/
│   ├── main.ts             # Entry: init app, routing between screens
│   ├── style.css           # Все стили (CSS Variables, animations)
│   ├── game.ts             # Game logic: load puzzle, check answers, timer
│   ├── ui.ts               # DOM rendering: all screens
│   ├── storage.ts          # LocalStorage: stats, streak, played dates
│   ├── share.ts            # Share text generation
│   └── types.ts            # TypeScript interfaces
└── generator/
    ├── package.json
    └── generate.js          # Node.js script: Gemini API → puzzle JSON
```

## Модель данных

### Puzzle JSON (`public/puzzles/YYYY-MM-DD.json`)

```json
{
  "date": "2026-02-23",
  "day": 1,
  "questions": [
    {
      "id": "q1",
      "language": "javascript",
      "code": "const a = {};\nconst b = {key: 'b'};\nconst c = {key: 'c'};\na[b] = 123;\na[c] = 456;\nconsole.log(a[b]);",
      "options": ["123", "456", "undefined", "Error"],
      "correct": 1,
      "explanation": "Objects used as keys are converted to '[object Object]'. Both b and c become the same key, so the last assignment (456) wins."
    }
  ]
}
```

### LocalStorage Schema

```typescript
interface GameStats {
  currentStreak: number;
  bestStreak: number;
  totalGames: number;
  totalCorrect: number;
  lastPlayedDate: string; // YYYY-MM-DD
  history: DayResult[];
}

interface DayResult {
  date: string;
  day: number;
  score: number;
  totalTime: number;
  answers: boolean[]; // true = correct
}
```

## Ключевые решения

### 1. Offline-first контент
Задачи предгенерируются и хранятся как статические JSON-файлы. Нет зависимости от API в рантайме.

### 2. Подсветка синтаксиса
highlight.js подключается через CDN. Поддерживает все нужные языки out-of-the-box.

### 3. Таймер
Каждая задача — 30 секунд. Если время истекло — ответ считается неправильным. Общее время — сумма всех.

### 4. Генератор задач
Отдельный Node.js-скрипт, который вызывает Gemini API с промптом для генерации JSON-файлов задач. Запускается вручную или через GitHub Actions cron.

## Следующий шаг
→ Приступаю к реализации MVP.
