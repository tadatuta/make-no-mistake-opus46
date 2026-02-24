import type { GameState, GameStats, DayResult } from './types';

declare const hljs: {
  highlight: (code: string, options: { language: string }) => { value: string };
};

type StateUpdater = (fn: (state: GameState) => GameState) => void;

// ===== Language display names =====
const LANG_LABELS: Record<string, string> = {
  javascript: 'JS',
  typescript: 'TS',
  python: 'Python',
  go: 'Go',
  rust: 'Rust',
};

const HIGHLIGHT_LANGS: Record<string, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  go: 'go',
  rust: 'rust',
};

// ===== Render Dispatcher =====
export function render(
  app: HTMLElement,
  state: GameState,
  stats: GameStats,
  updateState: StateUpdater,
  onPlay: () => void,
  onAnswer: (index: number) => void,
  onNext: () => void,
  onShare: () => void,
  onReview: () => void,
): void {
  switch (state.screen) {
    case 'home':
      renderHome(app, stats, state, onPlay);
      break;
    case 'question':
      renderQuestion(app, state, onAnswer, updateState);
      break;
    case 'explanation':
      renderExplanation(app, state, onNext);
      break;
    case 'result':
      renderResult(app, state, stats, onShare, onReview);
      break;
  }
}

// ===== HOME SCREEN =====
function renderHome(app: HTMLElement, stats: GameStats, state: GameState, onPlay: () => void): void {
  const hasPlayed = state.isFinished;

  app.innerHTML = `
    <div class="screen home-screen">
      <div class="logo-container">
        <h1 class="logo">&lt; W T F . j s &gt;</h1>
        <p class="tagline">Do you really know your code?</p>
      </div>

      ${stats.currentStreak > 0 ? `
        <div class="streak-badge">
          <span class="streak-fire">🔥</span>
          <span class="streak-count">${stats.currentStreak}</span>
          <span class="streak-label">day streak</span>
        </div>
      ` : ''}

      <button class="btn btn-primary btn-play" id="btn-play" ${hasPlayed ? 'disabled' : ''}>
        ${hasPlayed ? '✅ Played Today' : '▶ PLAY TODAY\'S SET'}
      </button>

      ${stats.totalGames > 0 ? `
        <div class="stats-mini">
          <div class="stat-item">
            <span class="stat-value">${stats.totalGames}</span>
            <span class="stat-label">Played</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${stats.totalGames > 0 ? Math.round((stats.totalCorrect / (stats.totalGames * 5)) * 100) : 0}%</span>
            <span class="stat-label">Accuracy</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${stats.bestStreak}</span>
            <span class="stat-label">Best Streak</span>
          </div>
        </div>
      ` : ''}
    </div>
  `;

  if (!hasPlayed) {
    document.getElementById('btn-play')?.addEventListener('click', onPlay);
  }
}

// ===== QUESTION SCREEN =====
function renderQuestion(
  app: HTMLElement,
  state: GameState,
  onAnswer: (index: number) => void,
  _updateState: StateUpdater,
): void {
  const puzzle = state.puzzle!;
  const question = puzzle.questions[state.currentQuestion]!;
  const langLabel = LANG_LABELS[question.language] || question.language;

  // Progress dots
  const dots = puzzle.questions.map((_, i) => {
    if (i < state.currentQuestion) {
      const answer = state.answers[i];
      const q = puzzle.questions[i]!;
      const isCorrect = answer !== null && answer === q.correct;
      return `<span class="dot ${isCorrect ? 'dot-correct' : 'dot-wrong'}">${isCorrect ? '🟩' : '🟥'}</span>`;
    }
    if (i === state.currentQuestion) {
      return '<span class="dot dot-current">●</span>';
    }
    return '<span class="dot dot-pending">○</span>';
  }).join('');

  const highlightedCode = highlightCode(question.code, question.language);

  app.innerHTML = `
    <div class="screen question-screen">
      <div class="question-header">
        <span class="progress-text">${state.currentQuestion + 1}/${puzzle.questions.length}</span>
        <span class="lang-badge">${langLabel}</span>
        <span class="timer ${state.timerValue <= 10 ? 'timer-danger' : ''}" id="timer">⏱️ ${state.timerValue}</span>
      </div>
      <div class="progress-dots">${dots}</div>

      <div class="code-block">
        <div class="code-lang-tag">${question.language}</div>
        <pre><code>${highlightedCode}</code></pre>
      </div>

      <p class="question-prompt">What will this code output?</p>

      <div class="options-grid">
        ${question.options.map((opt, i) => `
          <button class="btn-option" data-index="${i}" id="option-${i}">
            <code>${escapeHtml(opt)}</code>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  // Staggered entrance animation
  document.querySelectorAll('.btn-option').forEach((btn, i) => {
    (btn as HTMLElement).style.animationDelay = `${i * 0.08}s`;
  });

  // Wire up answer buttons
  document.querySelectorAll('.btn-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt((btn as HTMLElement).dataset['index'] || '0', 10);
      onAnswer(idx);
    });
  });
}

// ===== EXPLANATION SCREEN =====
function renderExplanation(app: HTMLElement, state: GameState, onNext: () => void): void {
  const puzzle = state.puzzle!;
  const question = puzzle.questions[state.currentQuestion]!;
  const userAnswer = state.answers[state.currentQuestion];
  const isCorrect = userAnswer !== null && userAnswer === question.correct;
  const isTimeout = userAnswer === null;

  const correctOption = question.options[question.correct]!;

  app.innerHTML = `
    <div class="screen explanation-screen">
      <div class="answer-verdict ${isCorrect ? 'verdict-correct' : 'verdict-wrong'}">
        ${isTimeout ? '⏰ Time\'s Up!' : isCorrect ? '✅ Correct!' : '❌ Wrong!'}
      </div>

      <div class="answer-reveal">
        <span class="answer-label">Answer:</span>
        <code class="answer-value">${escapeHtml(correctOption)}</code>
      </div>

      <div class="explanation-card">
        <p>${escapeHtml(question.explanation)}</p>
      </div>

      <button class="btn btn-primary" id="btn-next">
        ${state.currentQuestion < puzzle.questions.length - 1 ? '▶ NEXT QUESTION' : '🏁 SEE RESULTS'}
      </button>
    </div>
  `;

  document.getElementById('btn-next')?.addEventListener('click', onNext);
}

// ===== RESULT SCREEN =====
function renderResult(
  app: HTMLElement,
  state: GameState,
  stats: GameStats,
  onShare: () => void,
  onReview: () => void,
): void {
  const puzzle = state.puzzle!;
  const result = calculateResultFromState(state);
  const emojiGrid = result.answers.map((c) => (c ? '🟩' : '🟥')).join(' ');
  const minutes = Math.floor(result.totalTime / 60);
  const seconds = result.totalTime % 60;
  const timeStr = `${minutes}:${String(seconds).padStart(2, '0')}`;

  // Countdown to next puzzle (midnight)
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const msUntilNext = tomorrow.getTime() - now.getTime();
  const hoursLeft = Math.floor(msUntilNext / 3600000);
  const minsLeft = Math.floor((msUntilNext % 3600000) / 60000);

  app.innerHTML = `
    <div class="screen result-screen">
      <h1 class="logo logo-small">&lt; W T F . j s &gt;</h1>
      <p class="result-subtitle">Day #${puzzle.day} Complete!</p>

      <div class="emoji-grid">${emojiGrid}</div>

      <div class="result-stats">
        <div class="result-score">${result.score} / ${puzzle.questions.length}</div>
        <div class="result-time">⏱️ ${timeStr}</div>
        ${stats.currentStreak > 0 ? `<div class="result-streak">🔥 ${stats.currentStreak} day streak</div>` : ''}
      </div>

      <button class="btn btn-primary" id="btn-share">📋 SHARE YOUR SCORE</button>
      <button class="btn btn-secondary" id="btn-review">📖 REVIEW ANSWERS</button>

      <p class="next-puzzle-timer">Next puzzle in: ${hoursLeft}h ${minsLeft}m</p>
    </div>
  `;

  document.getElementById('btn-share')?.addEventListener('click', () => {
    onShare();
    const btn = document.getElementById('btn-share');
    if (btn) {
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.textContent = '📋 SHARE YOUR SCORE'; }, 2000);
    }
  });
  document.getElementById('btn-review')?.addEventListener('click', onReview);
}

// ===== Review Screen (replaces result) =====
export function renderReview(app: HTMLElement, state: GameState, onBack: () => void): void {
  const puzzle = state.puzzle!;

  const questionsHtml = puzzle.questions.map((q, i) => {
    const userAnswer = state.answers[i];
    const isCorrect = userAnswer !== null && userAnswer === q.correct;
    const highlightedCode = highlightCode(q.code, q.language);

    return `
      <div class="review-item ${isCorrect ? 'review-correct' : 'review-wrong'}">
        <div class="review-header">
          <span class="review-num">#${i + 1}</span>
          <span class="lang-badge">${LANG_LABELS[q.language] || q.language}</span>
          <span class="review-verdict">${isCorrect ? '🟩' : '🟥'}</span>
        </div>
        <div class="code-block code-block-small">
          <pre><code>${highlightedCode}</code></pre>
        </div>
        <div class="review-answer">
          <strong>Answer:</strong> <code>${escapeHtml(q.options[q.correct]!)}</code>
          ${userAnswer != null && userAnswer !== q.correct
        ? ` — You picked: <code>${escapeHtml(q.options[userAnswer] ?? '—')}</code>`
        : userAnswer == null ? ' — ⏰ Timed out' : ''}
        </div>
        <p class="review-explanation">${escapeHtml(q.explanation)}</p>
      </div>
    `;
  }).join('');

  app.innerHTML = `
    <div class="screen review-screen">
      <h2 class="review-title">📖 Answer Review</h2>
      ${questionsHtml}
      <button class="btn btn-secondary" id="btn-back">← Back to Results</button>
    </div>
  `;

  document.getElementById('btn-back')?.addEventListener('click', onBack);
}

// ===== Helpers =====
function highlightCode(code: string, language: string): string {
  try {
    const lang = HIGHLIGHT_LANGS[language] || 'plaintext';
    return hljs.highlight(code, { language: lang }).value;
  } catch {
    return escapeHtml(code);
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function calculateResultFromState(state: GameState): DayResult {
  const puzzle = state.puzzle!;
  const correctAnswers = state.answers.map((answer, i) => {
    const q = puzzle.questions[i];
    return answer !== null && q !== undefined && answer === q.correct;
  });

  return {
    date: puzzle.date,
    day: puzzle.day,
    score: correctAnswers.filter(Boolean).length,
    totalTime: state.times.reduce((a, b) => a + b, 0),
    answers: correctAnswers,
  };
}
