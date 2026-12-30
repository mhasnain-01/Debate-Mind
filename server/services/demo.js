// Demo mode: simple word rules instead of AI, so the app can be shown without a key.
import { readFileSync } from 'node:fs';

const replies = JSON.parse(readFileSync(new URL('../data/demoReplies.json', import.meta.url), 'utf8'));

const rules = [
  ['Bandwagon', /\b(everyone|everybody) (knows|agrees|thinks|does|is)\b|\bmost people (think|believe|agree)\b/i, 'Popular opinion does not prove a claim is true.'],
  ['False dilemma', /\beither\b.+\bor\b/i, 'This offers only two choices when more may exist.'],
  ['Slippery slope', /\b(will|would) (eventually |surely )?lead to\b|\bnext thing\b|\bbefore long\b/i, 'This predicts a chain of events without showing each step.'],
  ['Appeal to authority', /\b(experts|scientists|famous people) (say|agree)\b/i, 'Name the source and show why it is reliable.'],
  ['Ad hominem', /\b(stupid|idiot|foolish|ignorant|dumb)\b/i, 'This attacks a person instead of the argument.'],
  ['Hasty generalization', /\b(all|every) \w+ (are|is|do|does)\b|\b(always|never)\b/i, 'This is a very wide claim that needs much more proof.'],
];

export function demoRound(debate, argument) {
  const sentences = argument.match(/[^.!?]+[.!?]*/g) ?? [argument];
  const fallacies = [];
  for (const [type, pattern, explanation] of rules) {
    const sentence = sentences.find((s) => pattern.test(s));
    if (sentence) fallacies.push({ type, quote: sentence.trim(), explanation });
  }

  const words = argument.split(/\s+/).length;
  const hasEvidence = /\d|study|research|report|survey|for example|for instance|according to/i.test(argument);
  const hasReason = /\b(because|since|therefore|so that|as a result)\b/i.test(argument);
  const opponent = debate.side === 'for' ? 'against' : 'for';

  return {
    rebuttal: replies[debate.rounds.length % replies.length]
      .replaceAll('{topic}', debate.topic)
      .replaceAll('{opponent}', opponent),
    fallacies,
    scores: {
      logic: (hasReason ? 24 : 18) - fallacies.length * 4,
      evidence: hasEvidence ? 22 : 10,
      rebuttal: words > 60 ? 18 : 14,
      clarity: sentences.length > 1 ? 12 : 9,
    },
    strength: hasReason ? 'You gave a reason for your claim.' : 'You stated your position clearly.',
    improvement: hasEvidence ? 'Explain how your evidence proves the claim.' : 'Add a fact or a real example to support your claim.',
  };
}
