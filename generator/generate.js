/**
 * WTF.js Puzzle Generator
 *
 * Usage:
 *   GEMINI_API_KEY=your_key node generate.js --date 2026-02-24 --day 2
 *
 * Generates a puzzle JSON file in ../public/puzzles/
 */

import { GoogleGenAI } from '@google/genai';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SYSTEM_PROMPT = `You are a code puzzle generator for the game "WTF.js" — a daily code challenge where developers guess what code outputs.

Generate exactly 5 code puzzle questions. Each question must:
1. Show a short code snippet (3-8 lines) that has a non-obvious or tricky output
2. Have exactly 4 answer options (one correct)
3. Test genuine language gotchas, edge cases, or lesser-known behaviors
4. Cover different languages: mix JavaScript, TypeScript, Python, Go, Rust
5. Have a clear, educational explanation

The puzzles should be tricky but FAIR — the answer should be deterministic and verifiable.

Respond with ONLY valid JSON matching this exact schema:
{
  "date": "YYYY-MM-DD",
  "day": <number>,
  "questions": [
    {
      "id": "q1",
      "language": "javascript|typescript|python|go|rust",
      "code": "<code snippet>",
      "options": ["option1", "option2", "option3", "option4"],
      "correct": <0-3 index of correct answer>,
      "explanation": "<why this is the correct answer>"
    }
  ]
}`;

async function generatePuzzle(date, day) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('Error: GEMINI_API_KEY environment variable is required.');
        process.exit(1);
    }

    const ai = new GoogleGenAI({ apiKey });

    console.log(`Generating puzzle for ${date} (Day #${day})...`);

    const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Generate a puzzle set for date ${date}, day number ${day}. Make the questions progressively harder (q1 = easy, q5 = hard).`,
        config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            temperature: 0.9,
        },
    });

    const text = response.text;
    const puzzle = JSON.parse(text);

    // Validate structure
    if (!puzzle.questions || puzzle.questions.length !== 5) {
        throw new Error(`Expected 5 questions, got ${puzzle.questions?.length}`);
    }

    // Force correct date/day
    puzzle.date = date;
    puzzle.day = day;

    // Write to file
    const outDir = join(__dirname, '..', 'public', 'puzzles');
    mkdirSync(outDir, { recursive: true });
    const outPath = join(outDir, `${date}.json`);
    writeFileSync(outPath, JSON.stringify(puzzle, null, 2));

    console.log(`✅ Puzzle saved to ${outPath}`);
    return puzzle;
}

// Parse CLI args
const args = process.argv.slice(2);
const dateIdx = args.indexOf('--date');
const dayIdx = args.indexOf('--day');

const date = dateIdx !== -1 ? args[dateIdx + 1] : new Date().toISOString().slice(0, 10);
const day = dayIdx !== -1 ? parseInt(args[dayIdx + 1], 10) : 1;

generatePuzzle(date, day).catch((err) => {
    console.error('Generation failed:', err);
    process.exit(1);
});
