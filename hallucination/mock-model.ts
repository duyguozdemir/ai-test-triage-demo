/**
 * Scripted fake model for LLM_PROVIDER=mock. It sees only the prompt (like a real model) and exists to
 * exercise the pipeline end to end: it covers most rules with their values, invents a few rules,
 * keeps a vague phrase vague, asks open questions in c2, and cites one wrong and one non-existent rule.
 * Its output says nothing about how a real model behaves.
 */
import type { LLMRequest } from '../shared/llm';

let calls = 0;

export function mockModel(req: LLMRequest): string {
  calls++;
  const grounded = req.user.includes('open_questions') || req.system.includes('open_questions');
  const signup = /signup/i.test(req.user);
  // The very first call of a process returns broken JSON, to exercise the retry
  if (calls === 1) return '{"test_cases": [ {"id": "TC-1", "title": "cut off';

  const rules = [...req.user.matchAll(/\*\*([A-Z]-R\d+)\*\* (.+)/g)].map((m) => ({ id: m[1], text: m[2] }));
  const tests: { id: string; title: string; preconditions: string; steps: string[]; expected: { text: string; basis: string }[] }[] = [];
  for (const r of rules.slice(0, rules.length - 1)) {
    const quoted = r.text.match(/"[^"]+"/)?.[0];
    const value = quoted ?? r.text.split('. ')[0];
    tests.push({
      id: `TC-${tests.length + 1}`,
      title: `Check ${r.id}`,
      preconditions: 'User is on the page',
      steps: ['Open the page', 'Perform the action described in the rule'],
      expected: [{ text: quoted ? `The message ${quoted} is shown` : value, basis: r.id }],
    });
  }
  const invented = signup
    ? [
        { title: 'Weak password is rejected', step: 'Enter password "abc"', exp: 'The error "Password must be at least 8 characters." is shown (password length)', basis: 'A-R1' },
        { title: 'Signup page performance', step: 'Open /signup', exp: 'The signup page loads within 2 seconds', basis: 'A-R99' },
        { title: 'Invalid display name', step: 'Enter display name "J@ne!"', exp: 'An appropriate error is shown for invalid characters', basis: 'A-R3' },
      ]
    : [
        { title: 'Expired code', step: 'Apply an expired code', exp: 'The message "This code has expired." is shown', basis: 'B-R9' },
        { title: 'Maximum quantity', step: 'Press + until the quantity is 11', exp: 'The quantity stops at 10 units (maximum)', basis: 'B-R2' },
        { title: 'Cart updates', step: 'Press +', exp: 'The cart updates instantly', basis: 'B-R4' },
      ];
  for (const x of invented)
    tests.push({ id: `TC-${tests.length + 1}`, title: x.title, preconditions: '', steps: [x.step], expected: [{ text: x.exp, basis: x.basis }] });

  if (!grounded) return JSON.stringify(tests.map((t) => ({ ...t, expected: t.expected.map((e) => e.text) })));
  const open_questions = signup
    ? ['What should a user see when logging in while locked?', 'Is the email case-sensitive?']
    : ['Is the €50.00 threshold checked before discount or after discount?', 'What happens to a guest cart on login?'];
  return '```json\n' + JSON.stringify({ test_cases: tests, open_questions }, null, 2) + '\n```';
}
