// 🏆 小六段考滿分 ＆ 學力統測頂標（五標診斷與跨模組學習進度整合引擎）
import { coursesData } from '../data/courses.js';
import { unitExamScopeMap, getUnitVersionFocus } from '../data/examNotes/index.js';

export const STORAGE_KEY = 'sixth_unit_top_standard_v1';

export const FIVE_STANDARDS = [
  { id: 'top', name: '頂標', pr: 'PR 88+', minScore: 88, color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.12)', emoji: '👑', label: '精熟 A++・頂標領航' },
  { id: 'front', name: '前標', pr: 'PR 75+', minScore: 76, color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)', emoji: '💎', label: '精熟 A・前標穩健' },
  { id: 'avg', name: '均標', pr: 'PR 50+', minScore: 62, color: '#059669', bg: 'rgba(5, 150, 105, 0.12)', emoji: '⭐', label: '基礎 B++・均標達陣' },
  { id: 'back', name: '後標', pr: 'PR 25+', minScore: 45, color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)', emoji: '🌱', label: '基礎 B・穩步成長' },
  { id: 'bottom', name: '起步', pr: '暖身中', minScore: 0, color: '#64748b', bg: 'rgba(100, 116, 139, 0.12)', emoji: '🚀', label: '探索起步・每天進步' }
];

export function standardForScore(score) {
  const n = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  return FIVE_STANDARDS.find((s) => n >= s.minScore) || FIVE_STANDARDS[4];
}

function safeJson(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function readTopStandardStore() {
  const data = safeJson(STORAGE_KEY, { version: 1, units: {}, streakBest: 0, arenasCompleted: 0 });
  if (!data || typeof data !== 'object' || typeof data.units !== 'object') {
    return { version: 1, units: {}, streakBest: 0, arenasCompleted: 0 };
  }
  return data;
}

export function recordUnitQuestResult(unitId, correct, total, bonusCombo = 0) {
  const store = readTopStandardStore();
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const prev = store.units[unitId] || { bestPct: 0, attempts: 0, totalCorrect: 0, lastAt: 0 };
  const next = {
    ...store,
    streakBest: Math.max(store.streakBest || 0, bonusCombo),
    arenasCompleted: (store.arenasCompleted || 0) + 1,
    units: {
      ...store.units,
      [unitId]: {
        bestPct: Math.max(prev.bestPct || 0, pct),
        lastPct: pct,
        attempts: (prev.attempts || 0) + 1,
        totalCorrect: (prev.totalCorrect || 0) + correct,
        lastAt: Date.now()
      }
    }
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {}
  return next;
}

export function getUnitMasterySummary(unitId) {
  const store = readTopStandardStore();
  const unitRec = store.units[unitId];
  const quizStars = safeJson('sixth_unit_stars', {});
  const studio = safeJson('sixth-studio-v1', { records: {} });
  const masteredConcepts = safeJson(`sixth_mastered_concepts_${unitId}`, []);
  const selfChecks = safeJson(`sixth_dossier_self_${unitId}`, []);

  // Studio accuracy for this unit
  const studioKeys = Object.keys(studio.records || {}).filter((k) => k.startsWith(`${unitId}:`) || k.startsWith(`${unitId}-`));
  let studioScore = 0;
  if (studioKeys.length > 0) {
    const masteredCount = studioKeys.filter((k) => (studio.records[k]?.streak || 0) >= 1 && !studio.records[k]?.wrong).length;
    studioScore = Math.round((masteredCount / Math.max(4, studioKeys.length)) * 85);
  }

  const starScore = (Number(quizStars[unitId]) || 0) * 30; // up to 90
  const conceptBonus = Math.min(20, (Array.isArray(masteredConcepts) ? masteredConcepts.length : 0) * 5);
  const selfBonus = Math.min(16, (Array.isArray(selfChecks) ? selfChecks.length : 0) * 4);
  const questScore = unitRec?.bestPct || 0;

  const base = Math.max(questScore, starScore, studioScore);
  const composite = Math.min(100, base > 0 ? Math.max(base, Math.round(base * 0.82 + conceptBonus + selfBonus)) : conceptBonus + selfBonus);
  const std = standardForScore(composite);

  return {
    unitId,
    score: composite,
    standard: std,
    attempts: unitRec?.attempts || 0,
    conceptCount: Array.isArray(masteredConcepts) ? masteredConcepts.length : 0,
    selfCheckCount: Array.isArray(selfChecks) ? selfChecks.length : 0,
    toTopStandard: Math.max(0, 88 - composite)
  };
}

export function getAllSubjectsRadarSummary(semesterFilter = 'all', scopeFilter = 'all') {
  return coursesData.subjects.map((sub) => {
    const allUnits = coursesData.units[sub.id] || [];
    const filtered = allUnits.filter((u) => {
      const scopeObj = unitExamScopeMap[u.id];
      const matchSem = semesterFilter === 'all' || u.semester === semesterFilter;
      const matchScope = scopeFilter === 'all' || scopeObj?.scope === scopeFilter;
      return matchSem && matchScope;
    });
    const targetUnits = filtered.length > 0 ? filtered : allUnits;
    const summaries = targetUnits.map((u) => ({
      unit: u,
      ...getUnitMasterySummary(u.id),
      scopeInfo: unitExamScopeMap[u.id],
      versionFocus: getUnitVersionFocus(u.id)
    }));
    const avgScore = summaries.length
      ? Math.round(summaries.reduce((acc, s) => acc + s.score, 0) / summaries.length)
      : 0;
    const practicedCount = summaries.filter((s) => s.score > 0).length;
    const topStandardCount = summaries.filter((s) => s.score >= 88).length;
    return {
      subject: sub,
      avgScore,
      standard: standardForScore(avgScore),
      practicedCount,
      topStandardCount,
      totalUnits: summaries.length,
      units: summaries
    };
  });
}
