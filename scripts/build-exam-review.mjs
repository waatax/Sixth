import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadData } from './enrich-exam-practice.mjs';
import { allExamNotes } from '../src/data/examNotes/index.js';

const { units } = await loadData();
const forReview = ({ k, type, test, stem, opts, a, hint, steps, why, verify, trap, more }) =>
  ({ k, type, test, stem, opts, a, hint, steps, why, verify, trap, more });

function selectQuestions(questions) {
  const types = new Set(questions.map(q => q.k));
  const topics = new Set(questions.map(q => q.type));
  const pool = [...questions].reverse();
  const selected = [];
  while (types.size || topics.size) {
    // Cover the answer format and the specific skill. Prefer a question with an
    // explicit explanation and a check when several cover the same ground.
    const score = q => 10 * (Number(types.has(q.k)) + Number(topics.has(q.type)))
      + Number(Boolean(q.why)) + Number(Boolean(q.verify)) + Number(Boolean(q.more));
    const q = pool.reduce((best, candidate) => score(candidate) > score(best) ? candidate : best);
    selected.push(q);
    types.delete(q.k);
    topics.delete(q.type);
  }
  return questions.filter(q => selected.includes(q)).map(forReview);
}

const blocks = Object.keys(allExamNotes).map(unitId => {
  const questions = selectQuestions(units[unitId].qs);
  return `  "${unitId}": [\n${questions.map(q => '    ' + JSON.stringify(q)).join(',\n')}\n  ]`;
});
const output = `// 由 node scripts/build-exam-review.mjs 產生；原始題目在 scripts/exam-practice-data/。\nexport const reviewQuestions = {\n${blocks.join(',\n')}\n};\n`;
const filename = fileURLToPath(new URL('../src/data/examNotes/reviewQuestions.js', import.meta.url));
if (process.argv.includes('--check')) {
  if (fs.readFileSync(filename, 'utf8').replace(/\r\n/g, '\n') !== output) {
    throw new Error('段考複習題尚未同步。請執行 node scripts/build-exam-review.mjs。');
  }
} else {
  fs.writeFileSync(filename, output);
}
