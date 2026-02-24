// ===== Puzzle Data =====
export interface Question {
    id: string;
    language: string;
    code: string;
    options: string[];
    correct: number; // index in options[]
    explanation: string;
}

export interface Puzzle {
    date: string;
    day: number;
    questions: Question[];
}

// ===== Game State =====
export type Screen = 'home' | 'question' | 'explanation' | 'result';

export interface GameState {
    puzzle: Puzzle | null;
    currentQuestion: number;
    answers: (number | null)[]; // user-selected option index, null = timeout
    times: number[]; // seconds per question
    timerValue: number;
    screen: Screen;
    isFinished: boolean;
}

// ===== Persistence =====
export interface DayResult {
    date: string;
    day: number;
    score: number;
    totalTime: number;
    answers: boolean[]; // true = correct
}

export interface GameStats {
    currentStreak: number;
    bestStreak: number;
    totalGames: number;
    totalCorrect: number;
    lastPlayedDate: string; // YYYY-MM-DD
    history: DayResult[];
}
