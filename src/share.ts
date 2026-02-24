import type { DayResult, Puzzle } from './types';

export function generateShareText(result: DayResult, _puzzle: Puzzle): string {
    const emojiGrid = result.answers
        .map((correct) => (correct ? '🟩' : '🟥'))
        .join(' ');

    const minutes = Math.floor(result.totalTime / 60);
    const seconds = result.totalTime % 60;
    const timeStr = `${minutes}:${String(seconds).padStart(2, '0')}`;

    const lines = [
        `WTF.js Day #${result.day} 🧠`,
        '',
        emojiGrid,
        `${result.score}/5 ⏱️ ${timeStr}`,
        '',
        'Do you really know your code?',
        '👉 wtfjs.dev',
    ];

    return lines.join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            return true;
        } catch {
            return false;
        } finally {
            document.body.removeChild(textarea);
        }
    }
}
