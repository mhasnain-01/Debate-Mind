import { askGroq } from './groq.js';
import { askGemini } from './gemini.js';
import { demoRound } from './demo.js';
import { SYSTEM_PROMPT, FALLACIES, buildUserPrompt } from './prompts.js';

const MAX = { logic: 30, evidence: 30, rebuttal: 25, clarity: 15 };

function providers() {
  if (process.env.DEMO_MODE === 'true') return [];
  return [
    process.env.GROQ_API_KEY && { name: 'Groq', ask: askGroq },
    process.env.GEMINI_API_KEY && { name: 'Gemini', ask: askGemini },
  ].filter(Boolean);
}

export const providerNames = () => providers().map((p) => p.name);

// Never trust AI output directly: check every field before saving it.
export function cleanResult(raw, argument) {
  if (typeof raw?.rebuttal !== 'string' || !raw.rebuttal.trim() || !raw.scores) {
    throw new Error('The AI reply was incomplete.');
  }
  const scores = {};
  for (const [key, max] of Object.entries(MAX)) {
    const value = Number(raw.scores[key]);
    if (!Number.isFinite(value)) throw new Error(`The AI reply had no ${key} score.`);
    scores[key] = Math.min(max, Math.max(0, Math.round(value)));
  }
  const lower = argument.toLowerCase();
  const fallacies = (Array.isArray(raw.fallacies) ? raw.fallacies : [])
    .map((f) => ({
      type: FALLACIES.find((name) => name.toLowerCase() === String(f?.type).toLowerCase()),
      quote: String(f?.quote ?? '').trim(),
      explanation: String(f?.explanation ?? '').trim(),
    }))
    // Keep a fallacy only if its name is known and the student really wrote the quote.
    .filter((f) => f.type && f.quote && lower.includes(f.quote.toLowerCase()));

  return {
    reply: raw.rebuttal.trim(),
    fallacies,
    scores,
    total: Object.values(scores).reduce((a, b) => a + b, 0),
    strength: String(raw.strength ?? '').trim(),
    improvement: String(raw.improvement ?? '').trim(),
  };
}

export async function judgeRound(debate, argument, { useDemo = false } = {}) {
  const list = useDemo ? [] : providers();
  if (list.length === 0) {
    return { ...cleanResult(demoRound(debate, argument), argument), source: 'Demo' };
  }

  const userPrompt = buildUserPrompt(debate, argument);
  for (const provider of list) {
    try {
      const text = await provider.ask(SYSTEM_PROMPT, userPrompt);
      const json = JSON.parse(text.replace(/^\s*```(?:json)?|```\s*$/g, ''));
      return { ...cleanResult(json, argument), source: provider.name };
    } catch (error) {
      console.error(`${provider.name} failed: ${error.message}`);
    }
  }
  const error = new Error('The AI could not answer (limit reached, wrong key or no internet). Try again in a minute.');
  error.status = 503;
  throw error;
}
