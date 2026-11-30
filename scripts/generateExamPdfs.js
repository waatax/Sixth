import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import katex from 'katex';
import { chromium } from 'playwright';
import { getExamHandoutInfo, getNotesBySubjectSemesterAndScope } from '../src/data/examNotes/index.js';
import { getUnitDiagram } from '../src/data/examNotes/unitDiagrams.js';
import { curriculumSource, scopeNotice } from '../src/data/examNotes/reviewCurriculum.js';
import { getReviewStudy, reviewAnswerFields } from '../src/data/examNotes/reviewStudy.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const htmlDirectory = path.join(root, 'public/downloads/html');
const pdfDirectory = path.join(root, 'public/downloads/pdf');
const fontDirectory = path.join(root, 'node_modules/katex/dist');
const subjects = ['math', 'science', 'mandarin', 'social', 'english', 'arts', 'health_pe', 'integrative'];
const semesters = ['6A', '6B'];
const scopes = ['midterm', 'final', 'all'];
const htmlOnly = process.argv.includes('--html-only');
const check = process.argv.includes('--check');
const force = process.argv.includes('--force');
const edition = 'white-print-2026-11-30';
const hash = content => createHash('sha256').update(content).digest('hex');

// Offline HTML must carry its math fonts. Keep only WOFF2 to avoid duplicates.
const katexCss = fs.readFileSync(path.join(fontDirectory, 'katex.min.css'), 'utf8')
  .replace(/url\(fonts\/([^)]*\.woff2)\) format\("woff2"\)[^;}]+/g, (_, font) =>
    `url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDirectory, 'fonts', font)).toString('base64')}) format("woff2")`);

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = text => String(text ?? '').replace(/[&<>"]/g, ch => entities[ch]);
function rich(text) {
  return String(text ?? '').replace(/\*\*/g, '').split(/(\$[^$\n]+\$)/g).map((part, i) =>
    i % 2 ? katex.renderToString(part.slice(1, -1), { throwOnError: false, strict: false }) : escape(part).replace(/\n/g, '<br>'),
  ).join('');
}
const list = (items, tag = 'ul') => `<${tag}>${items.map(i => `<li>${rich(i)}</li>`).join('')}</${tag}>`;
const field = (label, value) => value ? `<p><strong>${label}</strong>　${rich(value)}</p>` : '';

function unitChapter({ note, study }) {
  const diagram = getUnitDiagram(note.unitId);
  const formulas = note.keyFormulas?.map(f =>
    field(escape(f.name), /\\(?:text|frac|times|div|circ|quad|cdot)\b/.test(f.formula) ? `$${f.formula}$` : f.formula) +
    (f.detail ? `<p>${rich(f.detail)}</p>` : '')).join('');
  return `<section id="${note.unitId}" class="chapter">
    <h3>${escape(note.title)}</h3>
    ${study.curriculum.length ? `<ul class="codes">${study.curriculum.map(([code, label]) =>
      `<li><b>${code}</b>　${escape(label)}</li>`).join('')}</ul>` : field('第三學習階段的複習目標', study.scopeGoal)}
    <h4>知識點、例子與易錯處</h4>
    ${study.points.map(p => `<article data-point="${p.id}"><h5>${escape(p.title)}</h5><p>${rich(p.definition)}</p>
      ${field('例子', p.example)}${field('解題規則', p.formulaOrRule)}${field('易錯處', p.trapAlert.replace(/^【[^】]+】/, ''))}</article>`).join('')}
    ${diagram ? `<figure>${diagram.svg}<figcaption>${escape(diagram.title)}　${escape(diagram.subtitle)}</figcaption></figure>` : ''}
    <h4>觀念整理</h4>${list(note.coreConcepts)}
    ${formulas ? `<h4>公式與規則</h4>${formulas}` : ''}
    ${note.examPitfalls?.length ? `<h4>常見失分</h4>${list(note.examPitfalls)}` : ''}
    ${note.supplements?.length ? `<h4>補充觀念與查閱</h4>${list(note.supplements)}` : ''}
    <div class="self-check"><h4>自我檢核</h4>
    <ul class="checks">${note.selfChecklist.map(c => `<li>□　${rich(c)}</li>`).join('')}</ul></div>
  </section>`;
}

function practiceChapter({ note, study }) {
  return `<section class="chapter">
    <h3>${escape(note.title)}</h3>
    ${study.groups.map(g => `<div class="type-guide">
      <h4>${g.type} · ${g.questions.length} 題</h4>${list(g.steps, 'ol')}${field('易錯處', g.trap)}</div>
      ${g.questions.map(q => `<article data-question="${note.unitId}-${q.number}">
        <h5>第 ${q.number} 題 · ${escape(q.type)}${q.codes?.length ? `（${q.codes.join('、')}）` : ''}</h5>
        <p>${rich(q.stem)}</p>
        ${q.audio ? '<p>請同伴念題，逐字稿在詳解頁。</p>' : ''}
        ${q.opts?.length ? `<ol class="options" type="A">${q.opts.map(o => `<li>${rich(o)}</li>`).join('')}</ol>` : ''}
        <div class="writing-space"></div>${q.opts?.length ? '' : '<div class="writing-space"></div>'}
      </article>`).join('')}`).join('')}
  </section>`;
}

function answerChapter({ note, study }) {
  return `<section class="chapter">
    <h3>${escape(note.title)}</h3>
    ${study.groups.flatMap(g => g.questions.map(q => `<article data-answer="${note.unitId}-${q.number}">
      <h5>第 ${q.number} 題 · ${escape(q.type)}</h5>
      ${field('逐字稿', q.audio)}
      ${field(['口說', '寫作', '實作'].includes(q.k) ? '參考作答' : '答案', q.a)}
      ${field('審題線索', q.hint)}
      ${list(q.steps, 'ol')}
      ${reviewAnswerFields.map(([key, label]) => field(label, q[key])).join('')}
    </article>`)).join('')}
  </section>`;
}

function handout(info, notes) {
  const units = notes.map(note => ({ note, study: getReviewStudy(note.unitId) }));
  const body = `<header><button class="print-button" type="button" onclick="window.print()">列印／另存 PDF</button><p class="series">小小學習島　六年級段考複習</p>
    <h1>${escape(info.subjectName)} · ${escape(info.semesterLabel)}<br>${escape(info.scopeName)}</h1>
    <p>姓名 ____________________　班級 __________　考試日期 __________</p>
    <p>課本版本／冊次 ____________________　學校實際範圍 ____________________</p>
  </header>
  <nav class="plan" aria-labelledby="plan-title">
    <h2 id="plan-title">我的段考複習路線</h2>
    <p><a href="#knowledge">讀懂知識點</a>　·　<a href="#practice">分題型試做</a>　·　<a href="#answers">對照詳解與訂正</a></p>
    <p>試做時先把詳解頁收起來。訂正時在題號旁寫下是哪一步卡住，隔天遮住詳解再做一次。</p>
    <table><thead><tr><th>複習單元</th><th>讀懂</th><th>試做</th><th>重做</th></tr></thead><tbody>
    ${units.map(({note, study}) => `<tr><td><a href="#${note.unitId}">${escape(note.title)}</a>（${study.questionCount} 題）</td><td>□</td><td>□</td><td>□</td></tr>`).join('')}
    </tbody></table>
    <p><strong>版本查核</strong>　${escape(scopeNotice)}</p>
    <p class="sources"><a href="${curriculumSource}">國教院正式課綱（naer.edu.tw/PageSyllabus?fid=52）</a></p>
  </nav>
  <main>
    <section id="knowledge"><h2>知識點複習</h2>${units.map(unitChapter).join('')}</section>
    <section id="practice" class="new-page"><h2>分題型練習</h2><p>題號按單元重新起算。請保留算式、文字依據或操作紀錄。</p>${units.map(practiceChapter).join('')}</section>
    <section id="answers" class="new-page"><h2>答案與解題步驟</h2>${units.map(answerChapter).join('')}</section>
    <section class="correction"><h2>訂正與隔日回想</h2><p>單元與題號 __________________　複習日期 __________</p>
      <p>我卡住的觀念或步驟</p><div class="writing-space"></div>
      <p>我的正確做法</p><div class="writing-space"></div><div class="writing-space"></div></section>
  </main>`;
  return `<!doctype html>
<html lang="zh-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(info.fullTitle)}</title>
<style>
${body.includes('class="katex"') ? katexCss : ''}
@page {
  size: A4 portrait;
  margin: 12mm 13mm 15mm;
  @bottom-right { content: counter(page) " / " counter(pages); font-size: 9pt; color: #46534d; }
}
* { box-sizing: border-box; }
html, body { background: #fff !important; }
body { margin: 0; color: #172b24; font: 10.5pt/1.55 "Microsoft JhengHei", "PingFang TC", "Noto Sans CJK TC", sans-serif; overflow-wrap: anywhere; }
header { border-bottom: 2px solid #294b3b; padding-bottom: .6em; }
.series { color: #3b584a; font-weight: 700; }
h1, h2, h3, h4, h5, figure, figcaption { break-after: avoid; }
h1 { font-size: 21pt; line-height: 1.35; margin: .25em 0 .65em; }
h2 { font-size: 16pt; margin: 1em 0 .45em; }
h3 { font-size: 13pt; border-bottom: 1px solid #90a296; margin: 1em 0 .45em; }
h4 { font-size: 11.5pt; margin: .8em 0 .25em; }
h5 { font-size: 10.5pt; margin: 0 0 .2em; }
p { margin: .25em 0; orphans: 2; widows: 2; }
a { color: #214d3c; text-underline-offset: .18em; }
ol, ul { margin: .25em 0; padding-inline-start: 1.55em; }
li { margin-bottom: .18em; break-inside: avoid; }
.checks, .codes { list-style: none; padding: 0; }
.codes b { font-family: monospace; }
table { border-collapse: collapse; width: 100%; margin: .6em 0; }
th, td { border: 1px solid #90a296; text-align: start; padding: .25em .5em; }
tr, figure, article, .correction, .type-guide, .self-check { break-inside: avoid; }
article { border-top: 1px solid #bbc7bf; padding: .45em 0; }
.type-guide { margin: .6em 0; border-inline-start: 2px solid #507461; padding: .1em .65em; break-after: avoid; }
.type-guide h4 { margin-top: 0; }
figure { max-width: 130mm; margin: .75em auto; text-align: center; }
svg { width: 100%; height: auto; max-height: 53mm; color: #172b24; }
figcaption { font-size: 9pt; text-align: start; }
.options { list-style: upper-alpha; }
.writing-space { border-bottom: 1px solid #bcc7c0; height: 1.45em; margin-bottom: .18em; }
.correction { margin-top: 1em; }
.new-page { break-before: page; }
.sources { font-size: 9pt; }
.katex { white-space: normal; }
.print-button { float: right; padding: .3em .7em; font: inherit; border: 1px solid #507461; border-radius: .35em; background: white; cursor: pointer; }
@media print { .print-button { display: none; } }
@media screen { body { max-width: 185mm; margin: 0 auto; padding: 1rem; } }
</style>
</head><body>${body}</body></html>\n`;
}

async function render(page, htmlFile, pdfFile) {
  await page.goto(pathToFileURL(htmlFile).href);
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true });
  fs.writeFileSync(pdfFile, pdf);
}

async function main() {
  fs.mkdirSync(htmlDirectory, { recursive: true });
  fs.mkdirSync(pdfDirectory, { recursive: true });
  const manifest = [];
  const manifestFile = path.join(pdfDirectory, 'manifest.json');
  const priorManifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : [];
  const browserPath = process.env.EXAM_REVIEW_BROWSER;
  const browser = htmlOnly || check ? null : await chromium.launch(browserPath ? { executablePath: browserPath } : {});
  try {
    const page = await browser?.newPage();
    for (const subject of subjects) for (const semester of semesters) for (const scope of scopes) {
      const info = getExamHandoutInfo(subject, semester, scope);
      const notes = getNotesBySubjectSemesterAndScope(subject, semester, scope);
      const htmlFile = path.join(htmlDirectory, info.htmlFileName);
      const pdfFile = path.join(pdfDirectory, info.pdfFileName);
      const content = handout(info, notes).replace(/[ \t]+$/gm, '');
      const htmlSha256 = hash(content);
      const previous = fs.existsSync(htmlFile) ? fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n') : '';
      if (check) {
        if (previous !== content) throw new Error(`列印版尚未同步：${info.htmlFileName}`);
        continue;
      }
      if (previous !== content) fs.writeFileSync(htmlFile, content);
      if (!page) continue;
      const prior = priorManifest.find(item => item.pdfFileName === info.pdfFileName);
      if (force || prior?.htmlSha256 !== htmlSha256 || !fs.existsSync(pdfFile) || hash(fs.readFileSync(pdfFile)) !== prior.pdfSha256) {
        await render(page, htmlFile, pdfFile);
        console.log(info.pdfFileName);
      }
      if (semester === '6B' && scope === 'final') {
        fs.copyFileSync(pdfFile, path.join(pdfDirectory, `${subject}_6B_graduation.pdf`));
      }
      const pdf = fs.readFileSync(pdfFile);
      manifest.push({ ...info, unitCount: notes.length, sizeBytes: pdf.length, htmlSha256, pdfSha256: hash(pdf), edition });
    }
    if (page) fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
  } finally {
    await browser?.close();
  }
}

await main();
