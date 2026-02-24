import './style.css';
import type { GameState } from './types';
import { loadStats, hasPlayedToday, recordResult } from './storage';
import { createInitialState, loadPuzzle, checkAnswer, calculateResult } from './game';
import { generateShareText, copyToClipboard } from './share';
import { render, renderReview } from './ui';

// ===== Application State =====
let state: GameState = createInitialState();
let stats = loadStats();
let timerInterval: ReturnType<typeof setInterval> | null = null;

const app = document.getElementById('app')!;

// ===== State Management =====
function updateState(fn: (s: GameState) => GameState): void {
    state = fn(state);
    renderApp();
}

function renderApp(): void {
    render(
        app,
        state,
        stats,
        updateState,
        handlePlay,
        handleAnswer,
        handleNext,
        handleShare,
        handleReview,
    );
}

// ===== Timer =====
function startTimer(): void {
    stopTimer();
    state.timerValue = 30;
    timerInterval = setInterval(() => {
        state.timerValue--;

        // Update timer display without full re-render
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            timerEl.textContent = `⏱️ ${state.timerValue}`;
            if (state.timerValue <= 10) {
                timerEl.classList.add('timer-danger');
            }
        }

        if (state.timerValue <= 0) {
            stopTimer();
            // Time's up — record as null (timeout)
            handleTimeout();
        }
    }, 1000);
}

function stopTimer(): void {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// ===== Event Handlers =====
async function handlePlay(): Promise<void> {
    if (hasPlayedToday(stats)) return;

    const puzzle = await loadPuzzle();
    state = {
        ...createInitialState(),
        puzzle,
        screen: 'question',
        answers: [],
        times: [],
        timerValue: 30,
    };
    renderApp();
    startTimer();
}

function handleAnswer(selectedIndex: number): void {
    if (!state.puzzle || state.screen !== 'question') return;
    stopTimer();

    const timeSpent = 30 - state.timerValue;
    const isCorrect = checkAnswer(state, selectedIndex);

    // Show visual feedback on options
    const options = document.querySelectorAll('.btn-option');
    options.forEach((btn) => {
        const el = btn as HTMLElement;
        const idx = parseInt(el.dataset['index'] || '0', 10);
        el.style.pointerEvents = 'none';

        if (idx === state.puzzle!.questions[state.currentQuestion]!.correct) {
            el.classList.add('option-correct');
        } else if (idx === selectedIndex && !isCorrect) {
            el.classList.add('option-wrong');
        }
    });

    // Update state
    state.answers = [...state.answers, selectedIndex];
    state.times = [...state.times, timeSpent];

    // Delay before showing explanation
    setTimeout(() => {
        state.screen = 'explanation';
        renderApp();
    }, 800);
}

function handleTimeout(): void {
    if (!state.puzzle || state.screen !== 'question') return;

    state.answers = [...state.answers, null];
    state.times = [...state.times, 30];
    state.screen = 'explanation';
    renderApp();
}

function handleNext(): void {
    if (!state.puzzle) return;

    if (state.currentQuestion < state.puzzle.questions.length - 1) {
        state.currentQuestion++;
        state.screen = 'question';
        state.timerValue = 30;
        renderApp();
        startTimer();
    } else {
        // Game finished
        stopTimer();
        state.isFinished = true;
        state.screen = 'result';

        const result = calculateResult(state);
        stats = recordResult(stats, result);
        renderApp();
    }
}

async function handleShare(): Promise<void> {
    if (!state.puzzle) return;
    const result = calculateResult(state);
    const text = generateShareText(result, state.puzzle);
    await copyToClipboard(text);
}

function handleReview(): void {
    renderReview(app, state, () => {
        state.screen = 'result';
        renderApp();
    });
}

// ===== Init =====
async function init(): Promise<void> {
    stats = loadStats();

    if (hasPlayedToday(stats)) {
        // Already played today — try to restore last result for display
        const puzzle = await loadPuzzle();
        const lastResult = stats.history[stats.history.length - 1];
        if (lastResult) {
            state = {
                ...createInitialState(),
                puzzle,
                isFinished: true,
                screen: 'result',
                answers: lastResult.answers.map((correct, i) =>
                    correct ? puzzle.questions[i]?.correct ?? 0 : -1
                ),
                times: Array(puzzle.questions.length).fill(Math.floor(lastResult.totalTime / puzzle.questions.length)),
            };
        } else {
            state = {
                ...createInitialState(),
                isFinished: true,
            };
        }
    }

    renderApp();
}

init();
