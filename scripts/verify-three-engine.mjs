// Verify Three-Engine core algorithms, guardrails, prompt generator, and SSR rendering of all /engine routes.
import assert from "node:assert/strict";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";
import { gardenLessons } from "../src/data/elementaryGarden.js";
import {
  ARCHITECTURAL_GUARDRAILS,
  EDUCATION_STAGES,
  REUSABLE_PROMPT_PATTERNS,
  SIX_MODULES,
} from "../src/data/threeEngineData.js";
import {
  addAbExperiment,
  addQuestionBookItem,
  analyzeLessonMetalearning,
  classifyFaultCode,
  computeJourneyPhase,
  computeOctalysisProfile,
  computePruningMetrics,
  diagnoseTelemetry,
  emptyEngine,
  evaluateFeynmanExplanation,
  generateEnginePrompt,
  readEngine,
  recordSprint,
  reviewQuestionBookItem,
  saveEngine,
  saveFeynmanEntry,
  stageById,
  togglePruneItem,
} from "../src/utils/threeEngine.js";
import { emptyGarden, recordGardenAnswer } from "../src/utils/gardenEngine.js";
import { emptyIsland } from "../src/utils/islandGame.js";

// 1. Five education stages & Guardrail #2 (elementary never allows public ranking)
assert.equal(EDUCATION_STAGES.length, 5);
assert.equal(SIX_MODULES.length, 6);
assert.equal(ARCHITECTURAL_GUARDRAILS.length, 4);
assert.equal(stageById("elementary").publicRankAllowed, false, "Guardrail #2: elementary must hide public rank");
assert.equal(stageById("elementary").hatBalance.white >= 90, true);
assert.equal(stageById("certification").gamificationCode, "pure-implicit");

// 2. Every one of the 297 lessons maps cleanly into First-Principles + 3-Column Metalearning
for (const lesson of gardenLessons) {
  const m = analyzeLessonMetalearning(lesson);
  assert.ok(m.axiom && m.axiom.length >= 6, `axiom missing: ${lesson.id}`);
  assert.ok(m.columns.concept && m.columns.fact && m.columns.procedure, `3-col missing: ${lesson.id}`);
  assert.ok(m.bottleneck && m.transferScene && m.forwardPrompt, `meta fields missing: ${lesson.id}`);
  assert.ok(m.idiotIndex.score >= 1, `idiot index invalid: ${lesson.id}`);
}

// 3. Elon Musk 5-step pruning & 10% add-back rule
const sampleItems = Array.from({ length: 10 }, (_, i) => ({ id: `t-${i}`, minutes: 10 }));
let eng = emptyEngine();
for (let i = 0; i < 5; i++) eng = togglePruneItem(eng, `t-${i}`);
const cutMore = computePruningMetrics(sampleItems, eng.prunedIds, eng.restoredIds);
assert.equal(cutMore.prunedCount, 5);
assert.equal(cutMore.minutesSaved, 50);
assert.equal(cutMore.muskStatus, "can-cut-more");

// Restore 1 out of 5 -> 20% add-back -> optimal Musk zone (10–25%)
eng = togglePruneItem(eng, "t-0");
const optimal = computePruningMetrics(sampleItems, eng.prunedIds, eng.restoredIds);
assert.equal(optimal.addBackRatio, 20);
assert.equal(optimal.muskStatus, "optimal");

// 4. Question-Book SRS + Telemetry Fault Codes + Flow Zone + Safety Margin
const now = Date.parse("2026-12-08T04:00:00Z");
eng = addQuestionBookItem(eng, { prompt: "為什麼催化劑不改變 K？", answer: "同倍降低正逆活化能", subject: "化學", faultCode: "ERR-C" }, now);
assert.equal(eng.questionBook.length, 1);
const cardId = eng.questionBook[0].id;
eng = reviewQuestionBookItem(eng, cardId, true, now);
assert.equal(eng.questionBook[0].streak, 1);
assert.equal(classifyFaultCode({ type: "num" }), "ERR-P");
assert.equal(classifyFaultCode({ type: "pair" }), "ERR-F");
assert.equal(classifyFaultCode({ type: "mcq", tf: true }), "ERR-C");
assert.equal(classifyFaultCode({ type: "mcq", kind: "生活應用" }, 22000, true), "ERR-T");

let gp = emptyGarden();
const firstLesson = gardenLessons[0];
gp = recordGardenAnswer(gp, firstLesson.questions[0], true, now);
gp = recordGardenAnswer(gp, firstLesson.questions[1], false, now);
const diag = diagnoseTelemetry(gp, eng, gardenLessons);
assert.equal(diag.totalAttempts, 2);
assert.equal(diag.overallAccuracy, 50);
assert.equal(diag.flowZone.id, "anxiety");
assert.ok(diag.weakestSubject !== null);

// 5. Feynman depth-illusion detector
const shallow = evaluateFeynmanExplanation("用公式系統定義公理", "向量內積");
const deep = evaluateFeynmanExplanation(
  "向量內積就像看太陽光把一根斜放的木棍影子投在地面上有多長。因為夾角越小影子越長，所以當兩根木棍垂直時影子為零，這不是死背公式而是幾何投影本質。",
  "向量內積",
);
assert.ok(deep.score > shallow.score + 35, `Feynman scoring must separate depth (${deep.score}) from jargon (${shallow.score})`);
assert.equal(deep.checks.hasExample, true);
assert.equal(deep.checks.hasWhy, true);

// 6. Octalysis, Journey Phase, Sprints, A/B Experiments & Storage resilience
eng = recordSprint(eng, { minutes: 25, mode: "25min", label: "番茄" }, now);
eng = saveFeynmanEntry(eng, { topic: "向量", text: "白話解釋", score: deep.score, verdict: deep.verdict }, now);
eng = addAbExperiment(eng, { hypothesis: "前向盲測較佳", variantA: "先看詳解", variantB: "先盲測", scoreA: 60, scoreB: 85 }, now);
assert.equal(eng.abExperiments[0].winner, "B");

const octa = computeOctalysisProfile(eng, emptyIsland(), { complete: 2, mastered: 1, reads: 3, subjects: 2 });
assert.equal(octa.drives.length, 8);
assert.ok(octa.whiteRatio >= 65);
const phase = computeJourneyPhase(eng, emptyIsland(), { complete: 3, mastered: 1, reads: 3 });
assert.equal(phase.current.id, "scaffolding");

// Storage safety
const mem = {
  v: null,
  getItem() { return this.v; },
  setItem(_, val) { this.v = val; },
};
assert.equal(saveEngine(eng, mem), true);
assert.equal(readEngine(mem).questionBook.length, 1);
assert.deepEqual(readEngine({ getItem: () => "{broken" }), emptyEngine());
assert.deepEqual(readEngine({ getItem() { throw Error("blocked"); } }), emptyEngine());

// 7. All 4 Reusable Prompt Patterns generate non-empty stage-adapted prompts
for (const pat of REUSABLE_PROMPT_PATTERNS) {
  for (const st of EDUCATION_STAGES) {
    const out = generateEnginePrompt(pat.id, { stage: st.id, subject: "數學", topic: "分數", deadline: "14 天" });
    assert.ok(out.includes(st.fullName) && out.includes("不可妥協系統防錯紅線"), `${pat.id}/${st.id}`);
  }
}

// 8. SSR verify every /engine route renders cleanly without NaN, undefined, or duplicate IDs
const vite = await createServer({
  server: { middlewareMode: true, watch: null },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
  logLevel: "error",
});
try {
  const { default: ThreeEnginePage } = await vite.ssrLoadModule("/src/pages/island/ThreeEnginePage.jsx");
  const { IslandProvider } = await vite.ssrLoadModule("/src/pages/island/IslandContext.jsx");
  const { ThemeProvider } = await vite.ssrLoadModule("/src/context/ThemeContext.jsx");
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.localStorage = {
    getItem() { throw Error("disabled"); },
    setItem() { throw Error("disabled"); },
  };
  for (const modId of [undefined, "pruning", "sprint", "arena", "drill", "telemetry", "feynman", "prompts"]) {
    const route = modId ? `/engine/${modId}` : "/engine";
    const html = renderToString(
      React.createElement(
        ThemeProvider,
        null,
        React.createElement(
          MemoryRouter,
          { initialEntries: [route] },
          React.createElement(
            IslandProvider,
            null,
            React.createElement(ThreeEnginePage, { moduleId: modId }),
          ),
        ),
      ),
    );
    assert.ok(html.includes("三引擎核心學習實驗室"), route);
    assert.ok(!html.includes("NaN") && !html.includes("undefined"), `clean check: ${route}`);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `Duplicate IDs on ${route}`);
  }
  console.log("PASS: Three-Engine 5 stages, 6 modules, 297 metalearning maps, Musk 10% pruning, telemetry fault codes, Feynman depth detector, 4 AI prompt patterns, storage resilience, and 8 /engine SSR routes verified.");
} finally {
  await vite.close();
}
