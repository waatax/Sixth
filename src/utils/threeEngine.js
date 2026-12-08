// Three-Engine Core State & Cognitive Algorithms (v4.5 — Pure, Immutable, SSR-safe)
// Storage lives independently under "sixth-engine-v1" so legacy island/garden records remain untouched.
import {
  BARTLE_TYPES,
  EDUCATION_STAGES,
  FAULT_CODES,
  JOURNEY_PHASES,
  OCTALYSIS_DRIVES,
  STAGE_CURRICULUM_PACKS,
} from "../data/threeEngineData.js";

export const ENGINE_STORAGE = "sixth-engine-v1";
const DAY = 86400000;
const SRS_DAYS = [1, 3, 7, 14];

const VALID_STAGES = new Set(EDUCATION_STAGES.map((s) => s.id));
const VALID_BARTLE = new Set(BARTLE_TYPES.map((b) => b.id));
const VALID_FAULTS = new Set(Object.keys(FAULT_CODES));

export const DEFAULT_PILOT_WEEK = [
  { id: "pw-1", label: "投入 10% 課前研究：拆解核心公理與「概念／事實／程序」三欄", done: false },
  { id: "pw-2", label: "執行馬斯克五步減法：標記至少 1 個高白痴指數單元暫緩裁剪", done: false },
  { id: "pw-3", label: "完成 1 次試跑衝刺（5/25/50 分）測試真實專注負荷", done: false },
  { id: "pw-4", label: "做 1 次前向盲測或實戰小考，建立首批遙測基線數據", done: false },
];

export const emptyEngine = () => ({
  version: 1,
  stage: "elementary",
  bartle: "explorer",
  missionGoal: "",
  examDate: "",
  examTargetScore: 80,
  prunedIds: [],
  restoredIds: [],
  emphasizedIds: [],
  customTopics: [],
  pilotWeek: DEFAULT_PILOT_WEEK.map((x) => ({ ...x })),
  questionBook: [],
  telemetryLog: [],
  sprints: [],
  feynmanEntries: [],
  abExperiments: [],
  parallelTasks: [
    { id: "pt-1", track: "A", title: "主線直接實戰：完成 1 堂高遷移核心單元", minutes: 20, done: false },
    { id: "pt-2", track: "B", title: "並行閉卷提取：複習 3 張問題筆記本卡片", minutes: 5, done: false },
  ],
  projectMilestones: [
    { id: "pm-1", title: "定義最小可驗證作品標準（極限思維）", done: false },
    { id: "pm-2", title: "動手做出第 1 版原型並記錄卡關前置知識", done: false },
    { id: "pm-3", title: "執行 3 分鐘費曼白話驗收並修正盲區", done: false },
  ],
  struggleLockEnabled: false,
});

const safeText = (v, max = 400) => String(v ?? "").slice(0, max);
const safeNum = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

export function readEngine(storage = globalThis.localStorage) {
  try {
    const raw = JSON.parse(storage.getItem(ENGINE_STORAGE));
    const clean = emptyEngine();
    if (raw?.version !== 1) return clean;
    if (VALID_STAGES.has(raw.stage)) clean.stage = raw.stage;
    if (VALID_BARTLE.has(raw.bartle)) clean.bartle = raw.bartle;
    clean.missionGoal = safeText(raw.missionGoal, 140);
    clean.examDate = /^\d{4}-\d{2}-\d{2}$/.test(raw.examDate || "") ? raw.examDate : "";
    clean.examTargetScore = Math.max(50, Math.min(100, safeNum(raw.examTargetScore, 80)));
    clean.struggleLockEnabled = raw.struggleLockEnabled === true;

    if (Array.isArray(raw.prunedIds))
      clean.prunedIds = [...new Set(raw.prunedIds.map((x) => safeText(x, 64)).filter(Boolean))].slice(0, 400);
    if (Array.isArray(raw.restoredIds))
      clean.restoredIds = [...new Set(raw.restoredIds.map((x) => safeText(x, 64)).filter(Boolean))].slice(0, 400);
    if (Array.isArray(raw.emphasizedIds))
      clean.emphasizedIds = [...new Set(raw.emphasizedIds.map((x) => safeText(x, 64)).filter(Boolean))].slice(0, 400);

    if (Array.isArray(raw.customTopics)) {
      clean.customTopics = raw.customTopics
        .filter((x) => x && x.id && x.title)
        .slice(0, 40)
        .map((x) => ({
          id: safeText(x.id, 64),
          stage: VALID_STAGES.has(x.stage) ? x.stage : clean.stage,
          subject: safeText(x.subject || "自訂科目", 40),
          title: safeText(x.title, 80),
          axiom: safeText(x.axiom || "鎖定最核心不可妥協原理", 180),
          concepts: [safeText(x.concept || "核心原理理解", 120)],
          facts: [safeText(x.fact || "高頻必記門檻", 120)],
          procedures: [safeText(x.procedure || "直接實戰演練", 120)],
          bottleneck: safeText(x.bottleneck || "真實考場遷移與時間分配", 120),
          examFreq: Math.max(1, Math.min(100, Math.round(safeNum(x.examFreq, 50)))),
          idiotIndex: Math.max(0.5, Math.min(9.9, Number(safeNum(x.idiotIndex, 1.8).toFixed(1)))),
          minutes: Math.max(5, Math.min(600, Math.round(safeNum(x.minutes, 45)))),
          prunable: safeNum(x.idiotIndex, 1.8) >= 2.5,
          isCustom: true,
        }));
    }

    if (Array.isArray(raw.pilotWeek) && raw.pilotWeek.length === DEFAULT_PILOT_WEEK.length) {
      clean.pilotWeek = DEFAULT_PILOT_WEEK.map((def, i) => ({
        ...def,
        done: Boolean(raw.pilotWeek[i]?.done),
      }));
    }

    if (Array.isArray(raw.questionBook)) {
      clean.questionBook = raw.questionBook
        .filter((x) => x && x.id && x.prompt)
        .slice(-120)
        .map((x) => ({
          id: safeText(x.id, 64),
          prompt: safeText(x.prompt, 260),
          answer: safeText(x.answer, 320),
          subject: safeText(x.subject || "綜合", 32),
          lessonId: safeText(x.lessonId || "", 64),
          faultCode: VALID_FAULTS.has(x.faultCode) ? x.faultCode : "ERR-C",
          streak: Math.max(0, Math.min(4, Math.floor(safeNum(x.streak, 0)))),
          due: safeNum(x.due, 0),
          createdAt: safeNum(x.createdAt, 0),
        }));
    }

    if (Array.isArray(raw.telemetryLog)) {
      clean.telemetryLog = raw.telemetryLog
        .filter((x) => x && Number.isFinite(x.time))
        .slice(-160)
        .map((x) => ({
          time: x.time,
          lessonId: safeText(x.lessonId || "", 64),
          subject: safeText(x.subject || "math", 32),
          qType: safeText(x.qType || "mcq", 16),
          correct: Boolean(x.correct),
          latencyMs: Math.max(200, Math.min(600000, safeNum(x.latencyMs, 6000))),
          usedHint: Boolean(x.usedHint),
          faultCode: VALID_FAULTS.has(x.faultCode) ? x.faultCode : null,
        }));
    }

    if (Array.isArray(raw.sprints)) {
      clean.sprints = raw.sprints
        .filter((x) => x && Number.isFinite(x.time))
        .slice(-60)
        .map((x) => ({
          id: safeText(x.id || String(x.time), 40),
          time: x.time,
          minutes: Math.max(1, Math.min(120, Math.floor(safeNum(x.minutes, 5)))),
          mode: safeText(x.mode || "5min", 24),
          label: safeText(x.label || "專注衝刺", 80),
        }));
    }

    if (Array.isArray(raw.feynmanEntries)) {
      clean.feynmanEntries = raw.feynmanEntries
        .filter((x) => x && x.id && x.text)
        .slice(-40)
        .map((x) => ({
          id: safeText(x.id, 64),
          topic: safeText(x.topic || "概念驗收", 80),
          lessonId: safeText(x.lessonId || "", 64),
          text: safeText(x.text, 600),
          score: Math.max(0, Math.min(100, Math.round(safeNum(x.score, 60)))),
          verdict: safeText(x.verdict || "", 120),
          time: safeNum(x.time, 0),
        }));
    }

    if (Array.isArray(raw.abExperiments)) {
      clean.abExperiments = raw.abExperiments
        .filter((x) => x && x.id && x.variantA && x.variantB)
        .slice(-30)
        .map((x) => ({
          id: safeText(x.id, 64),
          hypothesis: safeText(x.hypothesis || "", 140),
          variantA: safeText(x.variantA, 80),
          variantB: safeText(x.variantB, 80),
          scoreA: Math.max(0, Math.min(100, Math.round(safeNum(x.scoreA, 0)))),
          scoreB: Math.max(0, Math.min(100, Math.round(safeNum(x.scoreB, 0)))),
          winner: ["A", "B", "tie", "running"].includes(x.winner) ? x.winner : "running",
          time: safeNum(x.time, 0),
        }));
    }

    if (Array.isArray(raw.parallelTasks) && raw.parallelTasks.length > 0) {
      clean.parallelTasks = raw.parallelTasks
        .filter((x) => x && x.id && x.title)
        .slice(0, 24)
        .map((x) => ({
          id: safeText(x.id, 40),
          track: x.track === "B" ? "B" : "A",
          title: safeText(x.title, 100),
          minutes: Math.max(5, Math.min(90, Math.round(safeNum(x.minutes, 15)))),
          done: Boolean(x.done),
        }));
    }

    if (Array.isArray(raw.projectMilestones) && raw.projectMilestones.length > 0) {
      clean.projectMilestones = raw.projectMilestones
        .filter((x) => x && x.id && x.title)
        .slice(0, 20)
        .map((x) => ({
          id: safeText(x.id, 40),
          title: safeText(x.title, 120),
          done: Boolean(x.done),
        }));
    }

    return clean;
  } catch {
    return emptyEngine();
  }
}

export function saveEngine(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(ENGINE_STORAGE, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function stageById(stageId) {
  return EDUCATION_STAGES.find((s) => s.id === stageId) || EDUCATION_STAGES[0];
}

export function bartleById(bartleId) {
  return BARTLE_TYPES.find((b) => b.id === bartleId) || BARTLE_TYPES[1];
}

// Learning Idiot Index formula: time-cost vs real exam/transfer frequency
export function calculateIdiotIndex(minutes, examFreq) {
  const safeMins = Math.max(5, safeNum(minutes, 30));
  const safeFreq = Math.max(4, Math.min(100, safeNum(examFreq, 50)));
  // Normalized so 35m @ 90% freq ≈ 1.0, 120m @ 10% freq ≈ 6.0+
  const raw = (safeMins / 35) * (90 / safeFreq);
  return Math.max(0.6, Math.min(9.9, Number(raw.toFixed(1))));
}

// Deterministic Metalearning & First-Principles Analyzer for every elementary lesson (297 lessons)
export function analyzeLessonMetalearning(lesson) {
  if (!lesson) return null;
  const p = lesson.panels || [];
  const hasMath = lesson.subject === "math";
  const hasSci = lesson.subject === "science";
  const hasEng = lesson.subject === "english";
  const hasCodes = (lesson.codes || []).length > 0;

  const concept = p[0] ? `${p[0].label}：${p[0].value}` : lesson.goal;
  const fact = p[1] ? `${p[1].label}：${p[1].value}` : lesson.trap;
  const procedure = p[2]
    ? `${p[2].label}：${p[2].value}`
    : "脫離課文提示，直接做真實情境提取題驗證遷移";

  const primaryPillar = hasMath || lesson.questions?.some((q) => q.type === "num" || q.type === "ord")
    ? "procedure"
    : hasEng || lesson.questions?.some((q) => q.type === "pair")
      ? "fact"
      : "concept";

  const pillarMeta = {
    concept: { id: "concept", label: "概念理解", badge: "💡 概念核心", tip: "用費曼白話與具體圖解打通『為什麼』，禁止死背" },
    fact: { id: "fact", label: "事實記憶", badge: "📌 事實提取", tip: "用閉卷提問卡＋1/3/7/14天 SRS 對抗遺忘曲線" },
    procedure: { id: "procedure", label: "程序演練", badge: "⚙️ 程序實戰", tip: "直接動手做題並用時間切片將步驟練成反射直覺" },
  }[primaryPillar];

  const corePriority = hasCodes || hasMath || hasSci ? "core" : lesson.subject === "mandarin" || hasEng ? "essential" : "enrich";
  const idiotScore = corePriority === "core" ? 1.1 : corePriority === "essential" ? 1.5 : 2.6;
  const roiLabel = corePriority === "core" ? "核心公理・高遷移" : corePriority === "essential" ? "主科骨幹・必保底" : "素養延伸・可彈性裁剪";

  const firstSentence = (lesson.explanation || "").split("。")[0];
  const axiom = firstSentence ? `${firstSentence}。` : lesson.goal;

  const transferScene = hasMath
    ? "真實考題變形與生活消費、測量、比例決策場景"
    : hasSci
      ? "生活自然現象觀察、變因推論與實驗數據判讀"
      : hasEng
        ? "真實開口對話、聽力反應與情境語意辨識"
        : "跨單元閱讀理解、生活問題解決與素養應用";

  const forwardPrompt = `先別看圖解與說明！用你的直覺猜猜看：關於「${lesson.title}」，最大的關鍵原理或最容易踩的陷阱可能是什麼？`;

  return {
    lessonId: lesson.id,
    axiom,
    primaryPillar: pillarMeta,
    columns: { concept, fact, procedure },
    bottleneck: lesson.trap,
    idiotIndex: {
      score: idiotScore,
      priority: corePriority,
      roiLabel,
      prunable: corePriority === "enrich",
    },
    transferScene,
    forwardPrompt,
  };
}

// Compute Elon Musk's 5-Step Pruning & 10% Add-Back Metrics
export function computePruningMetrics(items, prunedIds = [], restoredIds = []) {
  const total = items.length;
  const prunedSet = new Set(prunedIds);
  const restoredSet = new Set(restoredIds);
  const activePruned = items.filter((it) => prunedSet.has(it.id));
  const minutesTotal = items.reduce((s, it) => s + (it.minutes || 5), 0);
  const minutesSaved = activePruned.reduce((s, it) => s + (it.minutes || 5), 0);
  const keptCount = Math.max(0, total - activePruned.length);
  const cutRatio = total ? Math.round((activePruned.length / total) * 100) : 0;

  const everPruned = activePruned.length + restoredSet.size;
  const addBackRatio = everPruned > 0 ? Math.round((restoredSet.size / everPruned) * 100) : 0;
  let muskVerdict = "尚未啟動減法裁剪：先檢視高白痴指數的邊緣單元，大膽標記暫緩！";
  let muskStatus = "idle";
  if (activePruned.length > 0 && addBackRatio < 10) {
    muskVerdict = "已開始降噪！馬斯克標準：若實戰後未補回約 10%，代表還有更多冗餘水分可砍。";
    muskStatus = "can-cut-more";
  } else if (addBackRatio >= 10 && addBackRatio <= 25) {
    muskVerdict = "精準落入馬斯克黃金減法區（補回率 10–25%）：降噪徹底且守住了關鍵骨幹！";
    muskStatus = "optimal";
  } else if (addBackRatio > 25) {
    muskVerdict = "補回率偏高（>25%）：先前可能誤刪了底層公理，建議優先保留核心主幹。";
    muskStatus = "over-cut";
  }

  return {
    total,
    keptCount,
    prunedCount: activePruned.length,
    restoredCount: restoredSet.size,
    minutesTotal,
    minutesSaved,
    cutRatio,
    addBackRatio,
    muskVerdict,
    muskStatus,
  };
}

// Fault-code classifier ("Say Bad News Loudly" Telemetry)
export function classifyFaultCode(question, latencyMs = 6000, usedHint = false) {
  if (!question) return "ERR-C";
  if (question.type === "num" || question.type === "ord") return "ERR-P";
  if (question.type === "pair") return "ERR-F";
  if (question.tf) return "ERR-C";
  if (usedHint || latencyMs > 18000) return "ERR-T";
  if (question.kind && /應用|進階|挑戰|素養/.test(question.kind)) return "ERR-T";
  if (question.kind && /計算|步驟/.test(question.kind)) return "ERR-P";
  return "ERR-C";
}

// 2D Roger Craig Subject × Question-Type Weakness Matrix
export function buildWeaknessMatrix(gardenProgress, lessons = [], grade = 6) {
  const types = ["mcq", "tf", "num", "ord", "pair"];
  const gradeLessons = lessons.filter((l) => l.grade === grade);
  const subjectIds = [...new Set(gradeLessons.map((l) => l.subject))];

  const rows = subjectIds.map((subId) => {
    const subLessons = gradeLessons.filter((l) => l.subject === subId);
    const cells = {};
    for (const tid of types) cells[tid] = { attempts: 0, correct: 0, accuracy: null, status: "untested" };

    for (const lesson of subLessons) {
      for (const q of lesson.questions || []) {
        const rec = gardenProgress?.records?.[q.key];
        if (!rec) continue;
        const tid = q.tf ? "tf" : q.type || "mcq";
        if (!cells[tid]) continue;
        cells[tid].attempts += rec.attempts;
        cells[tid].correct += rec.correct;
      }
    }
    for (const tid of types) {
      const c = cells[tid];
      if (c.attempts > 0) {
        c.accuracy = Math.round((c.correct / c.attempts) * 100);
        c.status = c.accuracy < 65 ? "bottleneck" : c.accuracy < 85 ? "growing" : "mastered";
      }
    }
    return { subjectId: subId, cells };
  });

  return { types, rows };
}

// Roger Craig Weakness Heatmap + Flow Channel + Safety Margin Telemetry Engine
export function diagnoseTelemetry(gardenProgress, engineState, lessons = [], now = Date.now()) {
  const bySubject = {};
  const byType = {};
  const faultCounts = { "ERR-C": 0, "ERR-F": 0, "ERR-P": 0, "ERR-T": 0 };
  let totalAttempts = 0;
  let totalCorrect = 0;
  let dueCount = 0;

  for (const lesson of lessons) {
    for (const q of lesson.questions || []) {
      const rec = gardenProgress?.records?.[q.key];
      if (!rec) continue;
      totalAttempts += rec.attempts;
      totalCorrect += rec.correct;
      if (rec.due <= now) dueCount++;

      const sub = (bySubject[lesson.subject] ||= { id: lesson.subject, attempts: 0, correct: 0, wrongKeys: [] });
      sub.attempts += rec.attempts;
      sub.correct += rec.correct;
      if (rec.wrong) sub.wrongKeys.push({ lessonId: lesson.id, lessonTitle: lesson.title, question: q });

      const qType = q.tf ? "tf" : q.type || "mcq";
      const t = (byType[qType] ||= { id: qType, attempts: 0, correct: 0 });
      t.attempts += rec.attempts;
      t.correct += rec.correct;
    }
  }

  const logs = engineState?.telemetryLog || [];
  let latencySum = 0;
  let latencyCount = 0;
  for (const ev of logs) {
    if (!ev.correct && ev.faultCode && faultCounts[ev.faultCode] !== undefined) {
      faultCounts[ev.faultCode]++;
    }
    if (Number.isFinite(ev.latencyMs)) {
      latencySum += ev.latencyMs;
      latencyCount++;
    }
  }
  const totalLoggedFaults = Object.values(faultCounts).reduce((a, b) => a + b, 0);
  if (totalLoggedFaults === 0) {
    for (const sub of Object.values(bySubject)) {
      for (const w of sub.wrongKeys) {
        const fc = classifyFaultCode(w.question, 8000, false);
        faultCounts[fc]++;
      }
    }
  }

  const subjectList = Object.values(bySubject)
    .map((s) => ({
      ...s,
      accuracy: s.attempts ? Math.round((s.correct / s.attempts) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.wrongKeys.length - a.wrongKeys.length);

  const typeList = Object.values(byType)
    .map((t) => ({
      ...t,
      accuracy: t.attempts ? Math.round((t.correct / t.attempts) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const overallAccuracy = totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : null;
  const avgLatencySec = latencyCount ? Number((latencySum / latencyCount / 1000).toFixed(1)) : null;

  // Csikszentmihalyi Flow Channel Calibration (coordinates cleanly separated from SVG text labels)
  let flowZone = {
    id: "calibrate",
    label: "等待基線訊號",
    color: "#55637a",
    advice: "先做 3 題直接實戰或 1 次小考，系統即可量測你的心流難度區間。",
    x: 42,
    y: 44,
  };
  if (overallAccuracy !== null) {
    if (overallAccuracy < 62) {
      flowZone = {
        id: "anxiety",
        label: "焦慮過載區（難度偏高）",
        color: "#be123c",
        advice: "正確率低於 62%，立刻切回「瓶頸鑽研室」做前置知識連鎖與時間切片降噪。",
        x: 24,
        y: 74,
      };
    } else if (overallAccuracy > 91) {
      flowZone = {
        id: "boredom",
        label: "舒適無聊區（難度偏低）",
        color: "#0e7490",
        advice: "正確率高於 91%，已達程序化門檻！請升級至跨科交錯小考或 Overkill 過度挑戰模式。",
        x: 78,
        y: 28,
      };
    } else {
      flowZone = {
        id: "flow",
        label: "黃金心流頻道（甜蜜點）",
        color: "#1c7a45",
        advice: "正確率落在 62–91% 最佳資訊增益區（合意的困難），保持目前節奏推進！",
        x: 52,
        y: 52,
      };
    }
  }

  const weakestSubject = subjectList[0] || null;
  const weakestType = typeList[0] || null;
  const topFaultEntry = Object.entries(faultCounts).sort((a, b) => b[1] - a[1])[0];
  const topFault = topFaultEntry && topFaultEntry[1] > 0 ? FAULT_CODES[topFaultEntry[0]] : null;

  const target = engineState?.examTargetScore || 80;
  const currentBaseline = overallAccuracy ?? 0;
  const srsBonus = Math.min(
    10,
    Math.round((Object.values(gardenProgress?.records || {}).filter((r) => r.streak >= 2).length / 10) * 5),
  );
  const projectedScore = overallAccuracy === null ? null : Math.min(100, currentBaseline + srsBonus);
  const safetyMargin = projectedScore === null ? null : projectedScore - target;

  return {
    totalAttempts,
    totalCorrect,
    overallAccuracy,
    avgLatencySec,
    dueCount,
    subjectList,
    typeList,
    faultCounts,
    topFault,
    weakestSubject,
    weakestType,
    flowZone,
    safetyMargin,
    projectedScore,
    targetScore: target,
  };
}

// Live Octalysis 8-Core-Drives Profile & Guardrail Health Audit
// Calibrated cleanly against each Education Stage's White/Black Hat baseline specification!
export function computeOctalysisProfile(engineState, island, stats = { complete: 0, mastered: 0, reads: 0, subjects: 0 }) {
  const stage = stageById(engineState?.stage);
  const totalAnswers = Object.values(island?.days || {}).reduce((n, d) => n + (d.answers || 0), 0);
  const totalGames = Object.values(island?.days || {}).reduce((n, d) => n + (d.games || 0), 0);
  const likes = island?.best?.likes || 0;
  const qbCount = engineState?.questionBook?.length || 0;
  const feynmanCount = engineState?.feynmanEntries?.length || 0;
  const abCount = engineState?.abExperiments?.length || 0;
  const sprintCount = engineState?.sprints?.length || 0;
  const prunedCount = engineState?.prunedIds?.length || 0;
  const customCount = engineState?.customTopics?.length || 0;

  const clamp = (n) => Math.max(8, Math.min(100, Math.round(n)));
  const isKids = stage.id === "elementary";
  const whiteBase = Math.round(stage.hatBalance.white * 0.52);
  const blackBase = Math.round(stage.hatBalance.black * 0.65);

  const scores = {
    1: clamp(whiteBase + (engineState?.missionGoal ? 22 : 0) + stats.subjects * 5 + (stage.primaryDrives.includes(1) ? 16 : 4)),
    2: clamp(whiteBase + (engineState?.examDate ? 8 : 0) + stats.complete * 6 + stats.mastered * 8 + (island?.checks?.length || 0) * 10 + (stage.primaryDrives.includes(2) ? 14 : 2)),
    3: clamp(whiteBase + feynmanCount * 15 + abCount * 14 + (stage.primaryDrives.includes(3) ? 16 : 2)),
    4: clamp(28 + qbCount * 9 + likes * 7 + (prunedCount + customCount) * 6 + (stage.primaryDrives.includes(4) ? 14 : 0)),
    5: clamp(24 + feynmanCount * 10 + (engineState?.bartle === "socializer" ? 18 : 0) + (stage.primaryDrives.includes(5) ? 14 : 0)),
    6: clamp((isKids ? 8 : blackBase) + sprintCount * 7 + (engineState?.examDate ? 10 : 0) + (stage.primaryDrives.includes(6) ? 12 : 0)),
    7: clamp((isKids ? 28 : Math.max(16, blackBase)) + Math.min(24, stats.reads * 4) + (stage.primaryDrives.includes(7) ? 14 : 0)),
    8: clamp(isKids ? 8 : blackBase + (stage.primaryDrives.includes(8) ? 14 : 0) + (engineState?.examDate ? 6 : 0)),
  };

  const whiteAvg = Math.round((scores[1] + scores[2] + scores[3]) / 3);
  const blackAvg = Math.round((scores[6] + scores[7] + scores[8]) / 3);
  const leftAvg = Math.round((scores[2] + scores[4] + scores[6]) / 3);
  const rightAvg = Math.round((scores[3] + scores[5] + scores[7]) / 3);
  const whiteRatio = Math.round((whiteAvg / Math.max(1, whiteAvg + blackAvg)) * 100);

  const gameHeavy = totalGames >= 4 && totalGames > stats.complete * 2;
  const healthMessage = gameHeavy
    ? "注意過度辯證與局部優化：遊戲場次明顯多於實戰課堂，建議回到直接實戰或費曼驗收！"
    : isKids
      ? "白帽顯性探索健康運作中：高內在好奇＋零黑帽焦慮懲罰。"
      : whiteRatio >= 54
        ? "動機結構健康：白帽掌控感穩居主導，適度黑帽僅用於突破拖延與考期起動。"
        : "黑帽緊迫度偏高：完成本次衝刺後，請務必執行白帽回歸（費曼整理或資產回顧）！";

  return {
    drives: OCTALYSIS_DRIVES.map((d) => ({ ...d, score: scores[d.id] })),
    whiteAvg,
    blackAvg,
    leftAvg,
    rightAvg,
    whiteRatio,
    totalAnswers,
    healthMessage,
    guardrailOk: !gameHeavy && (!isKids || whiteRatio >= 65),
  };
}

// Compute 4-Phase Octalysis Journey + Ultralearning 5-Step Execution State
export function computeJourneyPhase(engineState, island, stats = { complete: 0, mastered: 0, reads: 0 }) {
  const hasGradeOrGoal = (island?.grade || 0) > 0 || Boolean(engineState?.missionGoal) || engineState?.stage !== "elementary";
  const pilotDone = (engineState?.pilotWeek || []).filter((x) => x.done).length;
  const hasOnboarded =
    stats.complete >= 1 ||
    pilotDone >= 2 ||
    (engineState?.prunedIds?.length || 0) >= 1 ||
    (engineState?.sprints?.length || 0) >= 1;
  const hasScaffolding =
    stats.complete >= 3 ||
    stats.mastered >= 1 ||
    (engineState?.questionBook?.length || 0) >= 2 ||
    (island?.checks?.length || 0) >= 1;
  const hasEndgame =
    stats.mastered >= 3 ||
    ((engineState?.feynmanEntries?.length || 0) >= 2 && (engineState?.abExperiments?.length || 0) >= 1);

  let currentIndex = 0;
  if (hasEndgame) currentIndex = 3;
  else if (hasScaffolding) currentIndex = 2;
  else if (hasOnboarded) currentIndex = 1;
  else if (hasGradeOrGoal) currentIndex = 1;

  return {
    current: JOURNEY_PHASES[currentIndex],
    currentIndex,
    phases: JOURNEY_PHASES.map((p, idx) => ({
      ...p,
      status: idx < currentIndex ? "done" : idx === currentIndex ? "active" : "upcoming",
    })),
    nextMilestone:
      currentIndex === 0
        ? "選擇你的學習階段與目標，完成第一次課前探索"
        : currentIndex === 1
          ? "到「減法大廳」完成三欄拆解／試跑週或做完 1 堂微課，進入攀登期"
          : currentIndex === 2
            ? "完成跨日 SRS 複習、累積問題筆記本並執行費曼直覺驗收"
            : "持續低頻維護核心技能，記錄 A/B 學習實驗並以教代學邁向精通",
  };
}

// Module 6: Feynman Depth-Illusion Detector & Socratic Interrogator
export function evaluateFeynmanExplanation(rawText, topicTitle = "", axiom = "") {
  const text = String(rawText || "").trim();
  const len = [...text.replace(/\s+/g, "")].length;
  const hasExample = /例如|比如|就像|好比|舉例|生活|假設|譬如|像/.test(text);
  const hasWhy = /因為|所以|原理|因此|導致|才會|代表|本質|決定/.test(text);
  const hasContrast = /不是|而是|相反|如果|改變|陷阱|注意|差別/.test(text);
  const jargonHits = (text.match(/公理|定理|公式|定義|系統|機制|概念|程序|變因|向量|函數|守恆|要件/g) || []).length;
  const jargonJump = len < 45 && jargonHits >= 2;

  let score = 15;
  if (len >= 20) score += 18;
  if (len >= 45) score += 14;
  if (hasExample) score += 22;
  if (hasWhy) score += 21;
  if (hasContrast) score += 12;
  if (jargonJump) score -= 18;
  score = Math.max(5, Math.min(100, score));

  const probes = [];
  if (len < 25) {
    probes.push("這段解釋太簡短了——如果對方是完全沒學過的小學生，你會多講哪 2 句話讓他聽懂？");
  }
  if (!hasExample) {
    probes.push(`「${topicTitle || "這個觀念"}」在真實生活或考場裡的具體例子是什麼？請用「就像…」或「例如…」補上一個畫面。`);
  }
  if (!hasWhy) {
    probes.push("你說了『是什麼』，但還沒講透『為什麼一定成立』——請補上因果推導（因為…所以…）。");
  }
  if (!hasContrast) {
    probes.push("如果改變其中一個前提條件，結果會怎麼反轉？最容易搞混的誤區是什麼？");
  }
  if (jargonJump) {
    probes.push("偵測到『抽象術語跳躍』！請拿掉專有名詞，改用小學五年級也懂的日常白話重說一次。");
  }
  if (probes.length === 0) {
    probes.push("極高直覺深度！進階追問：你能不能把這個原理跟另一個不同領域的知識跨界連結？");
  }

  const verdict =
    score >= 82
      ? "深層直覺通過（無解釋深度錯覺）"
      : score >= 58
        ? "初步理解（建議補齊實例或因果推導）"
        : "偵測到解釋深度錯覺（請依下方蘇格拉底追問重構白話）";

  return {
    score,
    verdict,
    checks: {
      lengthOk: len >= 25,
      hasExample,
      hasWhy,
      hasContrast,
      jargonFree: !jargonJump,
    },
    probes,
    axiomRef: axiom,
  };
}

// Section 5: Reusable Production Prompt Generator
export function generateEnginePrompt(patternId, config = {}) {
  const stage = stageById(config.stage);
  const subject = config.subject || (stage.id === "elementary" ? "國小數學（分數與幾何）" : STAGE_CURRICULUM_PACKS[stage.id]?.topics?.[0]?.subject || "核心科目");
  const topic = config.topic || "分數除法與比例推理";
  const deadline = config.deadline || "30 天";
  const bottleneck = config.bottleneck || "ERR-T 情境遷移失敗（課本例題會做，換情境就卡關）";
  const userDraft = config.userDraft || "（貼上你的費曼白話解釋或解題思路）";

  const guardrailsBlock = [
    "【不可妥協系統防錯紅線】",
    "1. 嚴禁無意義鼓勵噪音或空洞 PBL 貼標籤，所有回饋必須指向可執行認知改善。",
    stage.id === "elementary"
      ? "2. 國小階段強制採高白帽顯性故事與具體圖解引導，嚴禁扣分、恐嚇、公開排名或未建立直覺前要求死背公式。"
      : `2. 依「${stage.fullName}」採用「${stage.gamificationMode}」，維持白帽環境 → 適度黑帽促動 → 白帽回歸節奏。`,
    "3. 嚴禁直接吐出完整詳解取代思考；先要求閉卷提取或僅給底層公理線索。",
    "4. 任何策略必須服務於真實遷移效果，並在關鍵考點保留安全邊際。",
  ].join("\n");

  if (patternId === "pruning-architect") {
    return `# Role：第一性原理課程架構師（馬斯克五步法 × Ultralearning 10% 後設學習）
你正在協助一位處於【${stage.fullName}】的學習者規劃「${subject} — ${topic}」（期限：${deadline}）。

## 強制執行四步輸出（嚴禁照搬傳統教科書目錄）
1. **剝除章節，提煉底層公理**：列出本主題不可違背的 3～5 條「第一性原理（物理定律級別）」，並區分哪些傳統做法只是可推翻的「人類建議」。
2. **知識三欄自動分類表**：將所有內容嚴格拆分為「💡 概念（需深度理解）」、「📌 事實（需 SRS 記憶提取）」與「⚙️ 程序（需高頻實戰自動化）」三欄。
3. **定位速率決定步驟（核心瓶頸）**：標出 80% 學習者最容易卡住的單一微技能瓶頸。
4. **計算學習白痴指數並執行減法裁剪**：明確列出「建議優先刪除或延後」的低 ROI 邊緣內容與刪除理由（以馬斯克標準：若未來實戰未補回約 10%，代表還刪得不夠徹底），並設計第 1 週的「試跑週（Pilot Week）」最小可行排程。

${guardrailsBlock}`;
  }

  if (patternId === "feynman-interrogator") {
    return `# Role：蘇格拉底／費曼深度追問官（好奇初學者 × 馬斯克測謊儀層層追問法）
對象階段：【${stage.fullName}】｜驗收主題：「${subject} — ${topic}」
學習者提交的解釋：
"""
${userDraft}
"""

## 任務規則
1. 專注尋找解釋中的「抽象術語跳躍」、「循環定義」與「解釋深度錯覺（以為看懂其實背誦）」。
2. 禁止直接替學習者寫出完美標準答案；每次只提出 2～3 個直擊盲區的層層追問：
   - 「這句話在現實生活中的具體畫面／例子是什麼？」
   - 「為什麼這個步驟一定要在那個步驟之前？」
   - 「如果改變某個前提條件，結論會怎麼反轉？」
3. 若學習者為高中／大學以上且尚未提出自己的推導嘗試，最多只提供一條底層公理線索，強制維持 10 分鐘掙扎推導保護。
4. 當學習者真正講透時，給出具體無關自尊的肯定並提出一個跨界連結問題（觸發 CD3 黃金角落創造力）。

${guardrailsBlock}`;
  }

  if (patternId === "rocket-telemetry") {
    return `# Role：火箭遙測分析師（Starship SN8 壞消息大聲說 × Direct-Then-Drill 瓶頸實驗室）
對象階段：【${stage.fullName}】｜科目主題：「${subject} — ${topic}」
近期錯誤與卡關紀錄：${bottleneck}

## 任務規則
1. **區分訊號與雜訊**：禁止說「加油，再試一次」等空洞噪音，直接將錯誤歸類為故障碼：
   - ERR-C（概念公理斷裂）/ ERR-F（事實提取遺漏）/ ERR-P（程序步驟跳漏）/ ERR-T（情境遷移失敗）。
2. **鎖定單一速率決定步驟**：不要就單一題目泛泛而談，指出拖垮整體表現的共通微技能瓶頸。
3. **生成單點鑽研微練習**：從五大工具（時間切片 / 認知成分拆解 / 模仿法 / 放大鏡法 / 前置知識連鎖）中挑選最適合的 1 種，設計一組 3 題「只練該瓶頸、不混雜已熟練步驟」的微訓練。
4. **遷移回歸驗證與安全邊際**：完成微訓練後，設計 1 題脫離提示的真實變形題驗證遷移，並評估目前核心盤的安全邊際與下次 SRS（1/3/7/14 天）提取日期。

${guardrailsBlock}`;
  }

  return `# Role：特種部隊專案調度官（反帕金森並行排程 × 心流動態校準）
對象階段：【${stage.fullName}】｜攻克目標：「${subject} — ${topic}」｜期限：${deadline}

## 任務規則
1. **拒絕帕金森模糊計畫**：嚴禁輸出「每天讀 1 小時課本」這種會被氣體膨脹定律吞噬的計畫。
2. **雙軌並行衝刺設計**：將目標拆解為可同步推進的獨立單元：
   - 軌道 A（深度實戰塊：${stage.defaultSprintMins} 分鐘）— 攻克高遷移核心公理或真實作品產出。
   - 軌道 B（碎片並行塊：5 分鐘啟動）— 問題筆記本閉卷提取、SRS 記憶字卡或錯題故障碼復盤。
3. **跨單元交錯學習（Interleaving）**：強制在相鄰衝刺間穿插不同題型或認知模式，避免同質機械刷題的流暢度錯覺。
4. **白帽 → 黑帽促動 → 白帽回歸**：設計明確的「5 分鐘極低門檻啟動動作」，在完成短期死線後立刻切回成就資產回顧與意義確認，避免陷入沉沒成本焦慮。

${guardrailsBlock}`;
}

// Immutable State Updaters
export function togglePruneItem(state, itemId) {
  const isPruned = state.prunedIds.includes(itemId);
  if (isPruned) {
    return {
      ...state,
      prunedIds: state.prunedIds.filter((id) => id !== itemId),
      restoredIds: [...new Set([...state.restoredIds, itemId])],
    };
  }
  return {
    ...state,
    prunedIds: [...state.prunedIds, itemId],
    emphasizedIds: state.emphasizedIds.filter((id) => id !== itemId),
  };
}

export function toggleEmphasizeItem(state, itemId) {
  const has = state.emphasizedIds.includes(itemId);
  return {
    ...state,
    emphasizedIds: has ? state.emphasizedIds.filter((id) => id !== itemId) : [...state.emphasizedIds, itemId],
    prunedIds: has ? state.prunedIds : state.prunedIds.filter((id) => id !== itemId),
  };
}

export function addCustomTopic(state, topic, now = Date.now()) {
  const title = safeText(topic.title || "", 80).trim();
  if (!title) return state;
  const minutes = Math.max(5, Math.min(600, Math.round(safeNum(topic.minutes, 45))));
  const examFreq = Math.max(1, Math.min(100, Math.round(safeNum(topic.examFreq, 50))));
  const idiotIndex = calculateIdiotIndex(minutes, examFreq);
  const item = {
    id: `ct-${now}-${Math.random().toString(36).slice(2, 5)}`,
    stage: VALID_STAGES.has(topic.stage) ? topic.stage : state.stage,
    subject: safeText(topic.subject || "自訂科目", 40).trim() || "自訂科目",
    title,
    axiom: safeText(topic.axiom || "先問：這章節最不可妥協的底層原理是什麼？", 180).trim(),
    concepts: [safeText(topic.concept || "核心原理與因果推導", 120).trim()],
    facts: [safeText(topic.fact || "必記門檻／關鍵定義（SRS 提取）", 120).trim()],
    procedures: [safeText(topic.procedure || "直接實戰解題或作品交付", 120).trim()],
    bottleneck: safeText(topic.bottleneck || "真實應用遷移斷點", 120).trim(),
    examFreq,
    idiotIndex,
    minutes,
    prunable: idiotIndex >= 2.5,
    isCustom: true,
  };
  return { ...state, customTopics: [item, ...state.customTopics].slice(0, 40) };
}

export function removeCustomTopic(state, id) {
  return {
    ...state,
    customTopics: state.customTopics.filter((t) => t.id !== id),
    prunedIds: state.prunedIds.filter((x) => x !== id),
    emphasizedIds: state.emphasizedIds.filter((x) => x !== id),
  };
}

export function togglePilotStep(state, id) {
  return {
    ...state,
    pilotWeek: (state.pilotWeek || DEFAULT_PILOT_WEEK).map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
  };
}

export function addQuestionBookItem(state, item, now = Date.now()) {
  const id = item.id || `qb-${now}-${Math.random().toString(36).slice(2, 6)}`;
  if (state.questionBook.some((x) => x.prompt === item.prompt)) return state;
  const next = {
    id,
    prompt: safeText(item.prompt, 260),
    answer: safeText(item.answer, 320),
    subject: safeText(item.subject || "綜合", 32),
    lessonId: safeText(item.lessonId || "", 64),
    faultCode: VALID_FAULTS.has(item.faultCode) ? item.faultCode : "ERR-C",
    streak: 0,
    due: now + DAY,
    createdAt: now,
  };
  return { ...state, questionBook: [next, ...state.questionBook].slice(0, 120) };
}

export function reviewQuestionBookItem(state, id, recalled, now = Date.now()) {
  return {
    ...state,
    questionBook: state.questionBook.map((card) => {
      if (card.id !== id) return card;
      const streak = recalled ? Math.min(4, card.streak + 1) : 0;
      const days = recalled ? SRS_DAYS[Math.max(0, streak - 1)] : 1;
      return { ...card, streak, due: now + days * DAY };
    }),
  };
}

export function removeQuestionBookItem(state, id) {
  return { ...state, questionBook: state.questionBook.filter((c) => c.id !== id) };
}

export function logTelemetryEvent(state, event, now = Date.now()) {
  const entry = {
    time: now,
    lessonId: safeText(event.lessonId || "", 64),
    subject: safeText(event.subject || "math", 32),
    qType: safeText(event.qType || "mcq", 16),
    correct: Boolean(event.correct),
    latencyMs: Math.max(200, Math.min(600000, safeNum(event.latencyMs, 6000))),
    usedHint: Boolean(event.usedHint),
    faultCode: !event.correct && VALID_FAULTS.has(event.faultCode) ? event.faultCode : null,
  };
  return { ...state, telemetryLog: [...state.telemetryLog, entry].slice(-160) };
}

export function recordSprint(state, sprint, now = Date.now()) {
  const entry = {
    id: `sp-${now}`,
    time: now,
    minutes: Math.max(1, Math.min(120, Math.round(safeNum(sprint.minutes, 5)))),
    mode: safeText(sprint.mode || "5min", 24),
    label: safeText(sprint.label || "專注衝刺", 80),
  };
  return { ...state, sprints: [entry, ...state.sprints].slice(0, 60) };
}

export function saveFeynmanEntry(state, entry, now = Date.now()) {
  const item = {
    id: `fey-${now}`,
    topic: safeText(entry.topic || "概念驗收", 80),
    lessonId: safeText(entry.lessonId || "", 64),
    text: safeText(entry.text, 600),
    score: Math.max(0, Math.min(100, Math.round(safeNum(entry.score, 60)))),
    verdict: safeText(entry.verdict || "", 120),
    time: now,
  };
  return { ...state, feynmanEntries: [item, ...state.feynmanEntries].slice(0, 40) };
}

export function addAbExperiment(state, exp, now = Date.now()) {
  const scoreA = Math.max(0, Math.min(100, Math.round(safeNum(exp.scoreA, 0))));
  const scoreB = Math.max(0, Math.min(100, Math.round(safeNum(exp.scoreB, 0))));
  const winner =
    scoreA === 0 && scoreB === 0 ? "running" : scoreA > scoreB ? "A" : scoreB > scoreA ? "B" : "tie";
  const item = {
    id: `ab-${now}`,
    hypothesis: safeText(exp.hypothesis || "比較兩種學習法的提取留存率", 140),
    variantA: safeText(exp.variantA || "先看範例再做題", 80),
    variantB: safeText(exp.variantB || "先盲測再看公理", 80),
    scoreA,
    scoreB,
    winner,
    time: now,
  };
  return { ...state, abExperiments: [item, ...state.abExperiments].slice(0, 30) };
}

export function addParallelTask(state, task, now = Date.now()) {
  const title = safeText(task.title || "", 100).trim();
  if (!title) return state;
  const item = {
    id: `pt-${now}`,
    track: task.track === "B" ? "B" : "A",
    title,
    minutes: Math.max(5, Math.min(90, Math.round(safeNum(task.minutes, 15)))),
    done: false,
  };
  return { ...state, parallelTasks: [...state.parallelTasks, item].slice(0, 24) };
}

export function toggleParallelTask(state, id) {
  return {
    ...state,
    parallelTasks: state.parallelTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
  };
}

export function removeParallelTask(state, id) {
  return { ...state, parallelTasks: state.parallelTasks.filter((t) => t.id !== id) };
}

export function addProjectMilestone(state, title, now = Date.now()) {
  const cleanTitle = safeText(title || "", 120).trim();
  if (!cleanTitle) return state;
  return {
    ...state,
    projectMilestones: [...state.projectMilestones, { id: `pm-${now}`, title: cleanTitle, done: false }].slice(0, 20),
  };
}

export function toggleProjectMilestone(state, id) {
  return {
    ...state,
    projectMilestones: state.projectMilestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m)),
  };
}
