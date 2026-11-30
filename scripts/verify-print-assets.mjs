import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { allExamNotes, getNotesBySubjectSemesterAndScope } from '../src/data/examNotes/index.js';
import { mathOfficial } from '../src/data/garden/mathOfficial.js';
import { getReviewStudy } from '../src/data/examNotes/reviewStudy.js';
import { reviewQuestions } from '../src/data/examNotes/reviewQuestions.js';
import { reviewTasks } from '../src/data/examNotes/reviewTasks.js';

const hash = data => createHash('sha256').update(data).digest('hex');
const pdfRoot = 'public/downloads/pdf';
const htmlRoot = 'public/downloads/html';
const manifest = JSON.parse(fs.readFileSync(`${pdfRoot}/manifest.json`, 'utf8'));
const unitIds = Object.keys(allExamNotes);
assert.equal(manifest.length, 48);
assert.equal(new Set(manifest.map(m => m.pdfFileName)).size, 48);
assert.deepEqual(Object.keys(reviewQuestions), unitIds);
const codes = new Set();
const types = new Set();
let questions = 0;
let points = 0;

for (const id of unitIds) {
  const study = getReviewStudy(id);
  const items = study.groups.flatMap(g => {
    assert.ok(g.steps.length >= 2 && g.trap, `${id} ${g.type}`);
    types.add(g.type);
    return g.questions;
  });
  assert.equal(items.length, reviewQuestions[id].length + (reviewTasks[id]?.length ?? 0), id);
  assert.ok(study.points.length && (study.curriculum.length || study.scopeGoal), id);
  for (const [code] of study.curriculum) codes.add(code);
  for (const p of study.points) {
    assert.ok(p.title && p.definition && p.example && p.formulaOrRule && p.trapAlert, p.id);
  }
  for (const [index, q] of items.entries()) {
    assert.equal(q.number, index + 1, id);
    assert.ok(q.stem && q.a && q.steps.length && q.type, `${id} ${q.number}`);
    if (q.opts) assert.ok(q.opts.length > 1 && q.opts.every(Boolean), `${id} ${q.number}`);
    if (q.codes) assert.ok(q.codes.every(code => study.curriculum.some(([c]) => c === code)), id);
  }
  questions += items.length;
  points += study.points.length;
}
assert.deepEqual([...codes].sort(), mathOfficial[6].map(([code]) => code).sort());

for (const m of manifest) {
  const pdf = fs.readFileSync(`${pdfRoot}/${m.pdfFileName}`);
  const html = fs.readFileSync(`${htmlRoot}/${m.htmlFileName}`, 'utf8').replace(/\r\n/g, '\n');
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.equal(pdf.length, m.sizeBytes);
  assert.equal(hash(pdf), m.pdfSha256, m.pdfFileName);
  assert.equal(hash(html), m.htmlSha256, m.htmlFileName);
  assert.equal(m.pdfUrl, `/Sixth/downloads/pdf/${m.pdfFileName}`);
  assert.equal(m.htmlUrl, `/Sixth/downloads/html/${m.htmlFileName}`);
  const notes = getNotesBySubjectSemesterAndScope(m.subjectId, m.semester, m.scope);
  assert.equal(notes.length, m.unitCount);
  const expected = notes.flatMap(n => {
    const study = getReviewStudy(n.unitId);
    return study.groups.flatMap(g => g.questions.map(q => `${n.unitId}-${q.number}`));
  });
  const ids = (text, attr) => [...text.matchAll(new RegExp(`data-${attr}="([^"]+)"`, 'g'))].map(match => match[1]);
  const knowledgeStart = html.indexOf('id="knowledge"');
  const practiceStart = html.indexOf('id="practice"');
  const answersStart = html.indexOf('id="answers"');
  assert.ok(knowledgeStart > 0 && knowledgeStart < practiceStart && practiceStart < answersStart, m.htmlFileName);
  assert.deepEqual(ids(html.slice(knowledgeStart, practiceStart), 'point'),
    notes.flatMap(n => getReviewStudy(n.unitId).points.map(p => p.id)), m.htmlFileName);
  const practice = html.slice(practiceStart, answersStart);
  assert.deepEqual(ids(practice, 'question'), expected, m.htmlFileName);
  assert.deepEqual(ids(practice, 'answer'), [], m.htmlFileName);
  assert.deepEqual(ids(html.slice(answersStart), 'answer'), expected, m.htmlFileName);
  assert.doesNotMatch(html, /url\(fonts\/|<script\s+src|<link\s+[^>]*rel="stylesheet"/);
  for (const heading of ['我的段考複習路線', '訂正與隔日回想', '版本查核']) {
    assert.ok(html.includes(heading), m.htmlFileName);
  }
  if (m.semester === '6B' && m.scope === 'final') {
    assert.equal(hash(fs.readFileSync(`${pdfRoot}/${m.subjectId}_6B_graduation.pdf`)), m.pdfSha256);
  }
}
console.log(`PASS: ${unitIds.length} units, ${codes.size} math codes, ${points} knowledge points, ${questions} questions in ${types.size} formats, 48 matching HTML/PDF packages and 8 graduation aliases.`);
