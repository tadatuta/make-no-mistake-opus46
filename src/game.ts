import type { Puzzle, GameState, DayResult } from './types';
import { getTodayDate } from './storage';

export function createInitialState(): GameState {
    return {
        puzzle: null,
        currentQuestion: 0,
        answers: [],
        times: [],
        timerValue: 30,
        screen: 'home',
        isFinished: false,
    };
}

export async function loadPuzzle(): Promise<Puzzle> {
    const today = getTodayDate();
    const basePath = import.meta.env.BASE_URL || './';
    const url = `${basePath}puzzles/${today}.json`;

    try {
        const res = await fetch(url);
        if (res.ok) {
            return (await res.json()) as Puzzle;
        }
    } catch {
        // fallback below
    }

    // Fallback: load the bundled default puzzle
    const fallbackRes = await fetch(`${basePath}puzzles/2026-02-23.json`);
    if (fallbackRes.ok) {
        return (await fallbackRes.json()) as Puzzle;
    }

    // Hardcoded emergency fallback
    return getEmergencyPuzzle(today);
}

function getEmergencyPuzzle(date: string): Puzzle {
    return {
        date,
        day: 1,
        questions: [
            {
                id: 'q1',
                language: 'javascript',
                code: 'console.log(typeof null);',
                options: ['"null"', '"object"', '"undefined"', 'Error'],
                correct: 1,
                explanation: 'This is one of JavaScript\'s most famous quirks. typeof null returns "object" due to a historical bug in the language that was never fixed for backward compatibility.',
            },
            {
                id: 'q2',
                language: 'python',
                code: 'print(bool("False"))',
                options: ['False', 'True', 'Error', '"False"'],
                correct: 1,
                explanation: 'Any non-empty string in Python is truthy. The string "False" has 5 characters, so bool("False") returns True. Only an empty string "" is falsy.',
            },
            {
                id: 'q3',
                language: 'javascript',
                code: 'console.log(0.1 + 0.2 === 0.3);',
                options: ['true', 'false', 'Error', 'NaN'],
                correct: 1,
                explanation: 'Due to IEEE 754 floating-point arithmetic, 0.1 + 0.2 = 0.30000000000000004, which is not exactly equal to 0.3. This is a classic gotcha in all languages using floating-point numbers.',
            },
            {
                id: 'q4',
                language: 'javascript',
                code: 'const a = [1, 2, 3];\na[10] = 99;\nconsole.log(a.length);',
                options: ['3', '4', '11', 'Error'],
                correct: 2,
                explanation: 'Setting a[10] = 99 creates "holes" in the array (indices 3-9 are empty). The length property is always one more than the highest index, so it becomes 11.',
            },
            {
                id: 'q5',
                language: 'python',
                code: 'x = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))',
                options: ['3', '4', 'Error', '[1, 2, 3]'],
                correct: 1,
                explanation: 'In Python, y = x does not create a copy — both variables point to the same list object. When you append to y, you also modify x. So len(x) returns 4.',
            },
        ],
    };
}

export function checkAnswer(state: GameState, selectedIndex: number): boolean {
    if (!state.puzzle) return false;
    const question = state.puzzle.questions[state.currentQuestion];
    if (!question) return false;
    return selectedIndex === question.correct;
}

export function calculateResult(state: GameState): DayResult {
    const puzzle = state.puzzle!;
    const correctAnswers = state.answers.map((answer, i) => {
        const question = puzzle.questions[i];
        return answer !== null && question !== undefined && answer === question.correct;
    });

    return {
        date: puzzle.date,
        day: puzzle.day,
        score: correctAnswers.filter(Boolean).length,
        totalTime: state.times.reduce((a, b) => a + b, 0),
        answers: correctAnswers,
    };
}
