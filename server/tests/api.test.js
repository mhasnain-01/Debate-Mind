import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { openDatabase } from '../db.js';
import { cleanResult } from '../services/ai.js';

let server, base;
const realFetch = globalThis.fetch;
const argument = 'Everyone knows uniforms are good because they reduce pressure on students. A survey in my school showed that pupils argued less about clothes and focused more.';

const call = async (path, method = 'GET', body) => {
  const res = await realFetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
};
const newDebate = (rounds = 3) =>
  call('/debates', 'POST', { topic: 'School uniforms should be compulsory', side: 'for', rounds });

before(async () => {
  server = createApp(openDatabase(':memory:')).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());
beforeEach(() => {
  delete process.env.GROQ_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.DEMO_MODE;
  globalThis.fetch = realFetch;
});

test('TC01 topic bank is loaded', async () => {
  const { data } = await call('/topics');
  assert.ok(data.length >= 15);
});

test('TC02 custom topic that is too short is rejected', async () => {
  assert.equal((await call('/topics', 'POST', { title: 'abc' })).status, 400);
});

test('TC03 debate needs a valid side and round count', async () => {
  const bad = await call('/debates', 'POST', { topic: 'School uniforms should be compulsory', side: 'maybe', rounds: 3 });
  assert.equal(bad.status, 400);
  assert.equal((await newDebate(4)).status, 400);
});

test('TC04 short argument is rejected', async () => {
  const { data } = await newDebate();
  assert.equal((await call(`/debates/${data.id}/rounds`, 'POST', { argument: 'Too short' })).status, 400);
});

test('TC05 demo round returns rebuttal, score and highlighted fallacy', async () => {
  const { data } = await newDebate();
  const res = await call(`/debates/${data.id}/rounds`, 'POST', { argument });
  const round = res.data.rounds[0];
  assert.equal(res.status, 201);
  assert.equal(round.source, 'Demo');
  assert.ok(round.reply.length > 20);
  assert.ok(round.total > 0 && round.total <= 100);
  assert.equal(round.fallacies[0].type, 'Bandwagon');
});

test('TC06 debate closes after the last round', async () => {
  const { data } = await newDebate(3);
  for (let i = 0; i < 3; i++) await call(`/debates/${data.id}/rounds`, 'POST', { argument });
  assert.equal((await call(`/debates/${data.id}`)).data.finished, true);
  assert.equal((await call(`/debates/${data.id}/rounds`, 'POST', { argument })).status, 409);
});

test('TC07 history lists a debate and delete removes it', async () => {
  const { data } = await newDebate();
  assert.ok((await call('/debates')).data.some((d) => d.id === data.id));
  assert.equal((await call(`/debates/${data.id}`, 'DELETE')).status, 204);
  assert.equal((await call(`/debates/${data.id}`)).status, 404);
});

test('TC08 AI scores are limited and invented quotes are removed', () => {
  const result = cleanResult(
    {
      rebuttal: 'No.',
      scores: { logic: 99, evidence: -5, rebuttal: 20, clarity: 10 },
      fallacies: [{ type: 'Bandwagon', quote: 'words never written', explanation: 'x' }],
    },
    argument
  );
  assert.deepEqual(result.scores, { logic: 30, evidence: 0, rebuttal: 20, clarity: 10 });
  assert.equal(result.fallacies.length, 0);
});

test('TC09 Gemini answers when Groq fails', async () => {
  process.env.GROQ_API_KEY = 'test';
  process.env.GEMINI_API_KEY = 'test';
  const reply = { rebuttal: 'I disagree.', fallacies: [], scores: { logic: 20, evidence: 20, rebuttal: 15, clarity: 10 } };
  globalThis.fetch = async (url) =>
    String(url).includes('groq')
      ? new Response('limit', { status: 429 })
      : Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }] });
  const { data } = await newDebate();
  const res = await call(`/debates/${data.id}/rounds`, 'POST', { argument });
  assert.equal(res.data.rounds[0].source, 'Gemini');
  assert.equal(res.data.rounds[0].total, 65);
});

test('TC10 AI failure shows an error, saves nothing and allows a sample reply', async () => {
  process.env.GROQ_API_KEY = 'test';
  globalThis.fetch = async () => new Response('limit', { status: 429 });
  const { data } = await newDebate();
  assert.equal((await call(`/debates/${data.id}/rounds`, 'POST', { argument })).status, 503);
  assert.equal((await call(`/debates/${data.id}`)).data.rounds.length, 0);
  const demo = await call(`/debates/${data.id}/rounds`, 'POST', { argument, useDemo: true });
  assert.equal(demo.data.rounds[0].source, 'Demo');
});

test('TC11 Groq reply is used when the key works', async () => {
  process.env.GROQ_API_KEY = 'test';
  const reply = { rebuttal: 'Consider cost.', fallacies: [], scores: { logic: 25, evidence: 20, rebuttal: 20, clarity: 12 } };
  globalThis.fetch = async () => Response.json({ choices: [{ message: { content: JSON.stringify(reply) } }] });
  const { data } = await newDebate();
  const res = await call(`/debates/${data.id}/rounds`, 'POST', { argument });
  assert.equal(res.data.rounds[0].source, 'Groq');
  assert.equal(res.data.rounds[0].total, 77);
});
