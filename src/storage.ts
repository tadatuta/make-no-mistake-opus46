import type { GameStats, DayResult } from './types';

const STORAGE_KEY = 'wtfjs_stats';

function getDefaultStats(): GameStats {
    return {
        currentStreak: 0,
        bestStreak: 0,
        totalGames: 0,
        totalCorrect: 0,
        lastPlayedDate: '',
        history: [],
    };
}

export function loadStats(): GameStats {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return getDefaultStats();
        return JSON.parse(raw) as GameStats;
    } catch {
        return getDefaultStats();
    }
}

export function saveStats(stats: GameStats): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export function getTodayDate(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function hasPlayedToday(stats: GameStats): boolean {
    return stats.lastPlayedDate === getTodayDate();
}

export function recordResult(stats: GameStats, result: DayResult): GameStats {
    const today = getTodayDate();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const isConsecutive = stats.lastPlayedDate === yesterdayStr;
    const newStreak = isConsecutive ? stats.currentStreak + 1 : 1;

    const updated: GameStats = {
        currentStreak: newStreak,
        bestStreak: Math.max(stats.bestStreak, newStreak),
        totalGames: stats.totalGames + 1,
        totalCorrect: stats.totalCorrect + result.score,
        lastPlayedDate: today,
        history: [...stats.history, result],
    };

    saveStats(updated);
    return updated;
}
