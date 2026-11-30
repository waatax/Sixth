import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Trophy,
  Flame,
  Sparkles,
  BookOpen,
  FileText,
  Play,
  CheckCircle2,
  Lightbulb,
  Volume2,
  RotateCcw,
  ArrowRight,
  Compass,
  Check,
  Target,
  Layers
} from 'lucide-react';
import MathText from '../components/common/MathText';
import { coursesData } from '../data/courses';
import { TEXTBOOK_VERSIONS_108 } from '../data/curriculumCatalog108';
import { quizData } from '../data/quizData';
import { unitExamScopeMap } from '../data/examNotes';
import { getKnowledgePointsByUnit } from '../data/knowledgePoints';
import {
  FIVE_STANDARDS,
  getAllSubjectsRadarSummary,
  recordUnitQuestResult,
  standardForScore
} from '../utils/topStandardEngine';
import { useGamification } from '../context/GamificationContext';
import { speechEngine } from '../utils/speechHelper';
import { playSound, triggerHaptic } from '../utils/soundEffects';
import './TopStandardArenaPage.css';

const EXAM_SCOPES = [
  { id: 'all', sem: 'all', scope: 'all', label: '🏆 學力統測全範圍 (6上+6下)' },
  { id: '6A-midterm', sem: '6A', scope: 'midterm', label: '📘 6上期中考 (第1次段考)' },
  { id: '6A-final', sem: '6A', scope: 'final', label: '📗 6上期末考 (第2次段考)' },
  { id: '6B-midterm', sem: '6B', scope: 'midterm', label: '📙 6下期中考 (第1次段考)' },
  { id: '6B-final', sem: '6B', scope: 'final', label: '🎓 6下畢業考 (期末考)' }
];

const LETTERS = ['A', 'B', 'C', 'D'];

export default function TopStandardArenaPage() {
  const [searchParams] = useSearchParams();
  const focusUnitId = searchParams.get('unit') || '';
  const { addXp, addCoins, selectedTextbookVersion = 'all', setPreferredTextbookVersion } = useGamification();

  const initialSubject = useMemo(() => {
    if (!focusUnitId) return 'all';
    const found = coursesData.subjects.find((s) =>
      (coursesData.units[s.id] || []).some((u) => u.id === focusUnitId)
    );
    return found ? found.id : 'all';
  }, [focusUnitId]);

  const [scopeKey, setScopeKey] = useState('all');
  const [publisher, setPublisher] = useState(selectedTextbookVersion || 'all');
  const [subjectFilter, setSubjectFilter] = useState(initialSubject);
  const [refreshTick, setRefreshTick] = useState(0);

  // Interactive Sprint Arena State
  const [arenaSession, setArenaSession] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState(null);
  const [checked, setChecked] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [arenaAnswers, setArenaAnswers] = useState([]);

  useEffect(() => {
    document.title = '小六統測頂標＆段考全版本作戰中心｜小小學習島 Sixth';
    return () => speechEngine.stop();
  }, []);

  const currentScopeObj = EXAM_SCOPES.find((x) => x.id === scopeKey) || EXAM_SCOPES[0];

  const radarSubjects = useMemo(
    () => getAllSubjectsRadarSummary(currentScopeObj.sem, currentScopeObj.scope),
    [currentScopeObj.sem, currentScopeObj.scope, refreshTick]
  );

  const overallScore = useMemo(() => {
    if (!radarSubjects.length) return 0;
    return Math.round(radarSubjects.reduce((s, r) => s + r.avgScore, 0) / radarSubjects.length);
  }, [radarSubjects]);

  const overallStandard = standardForScore(overallScore);

  const displayedUnits = useMemo(() => {
    return radarSubjects
      .filter((r) => subjectFilter === 'all' || r.subject.id === subjectFilter)
      .flatMap((r) =>
        r.units.map((uItem) => ({
          ...uItem,
          subject: r.subject
        }))
      );
  }, [radarSubjects, subjectFilter]);

  // SVG Octagon Radar Geometry (center 130, 130, maxR = 88)
  const radarGeometry = useMemo(() => {
    const cx = 130;
    const cy = 130;
    const maxR = 84;
    const n = radarSubjects.length;
    const pt = (i, ratio) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
    };
    const poly = (ratio) =>
      radarSubjects.map((_, i) => pt(i, ratio).map((v) => v.toFixed(1)).join(',')).join(' ');
    const dataPoly = radarSubjects
      .map((r, i) => pt(i, Math.max(0.12, r.avgScore / 100)).map((v) => v.toFixed(1)).join(','))
      .join(' ');
    const axes = radarSubjects.map((r, i) => {
      const [xEnd, yEnd] = pt(i, 1);
      const [xLbl, yLbl] = pt(i, 1.24);
      const [xVal, yVal] = pt(i, Math.max(0.12, r.avgScore / 100));
      return { ...r, xEnd, yEnd, xLbl, yLbl, xVal, yVal };
    });
    return { cx, cy, grid100: poly(1), gridTop: poly(0.88), gridAvg: poly(0.62), dataPoly, axes };
  }, [radarSubjects]);

  const handlePickPublisher = (id) => {
    setPublisher(id);
    setPreferredTextbookVersion?.(id);
    playSound('click');
  };

  // Launch Gamified Sprint Arena
  const startArena = (mode = 'top') => {
    speechEngine.stop();
    const pool = [];
    const sourceUnits = displayedUnits.length > 0 ? displayedUnits : radarSubjects.flatMap((r) => r.units.map((u) => ({ ...u, subject: r.subject })));

    sourceUnits.forEach((uItem) => {
      const unitId = uItem.unit.id;
      const qs = quizData[unitId] || [];
      const kps = getKnowledgePointsByUnit(unitId);
      const filtered = mode === 'top'
        ? qs.filter((q) => q.isMockChallenge || q.isRepresentative)
        : qs;
      const useList = filtered.length > 0 ? filtered : qs;
      useList.slice(0, 3).forEach((q, idx) => {
        const kp = kps[idx % Math.max(1, kps.length)];
        pool.push({
          key: `${unitId}-${idx}`,
          unitId,
          unitTitle: uItem.unit.title,
          subjectName: uItem.subject.shortName,
          subjectEmoji: uItem.subject.emoji,
          question: q.question,
          options: q.options || [],
          answerIndex: q.answerIndex ?? q.answer ?? 0,
          explanation: q.explanation || '',
          hint: kp?.strategyTip
            ? String(kp.strategyTip).replace(/^【[^】]+】/, '').slice(0, 80)
            : uItem.versionFocus?.quickRescue || '先圈出題目關鍵條件與單位，排除明顯錯誤選項！',
          isTopChallenge: Boolean(q.isMockChallenge)
        });
      });
    });

    // Deterministic balanced shuffle by spreading across units
    const selected = pool
      .sort((a, b) => ((a.key.charCodeAt(0) * 17 + a.key.length * 13) % 29) - ((b.key.charCodeAt(0) * 17 + b.key.length * 13) % 29))
      .slice(0, mode === 'top' ? 10 : 8);

    if (!selected.length) return;
    setArenaSession({ mode, questions: selected });
    setQIdx(0);
    setPickedOpt(null);
    setChecked(false);
    setHintOpen(false);
    setCombo(0);
    setBestCombo(0);
    setArenaAnswers([]);
    playSound('click');
    setTimeout(() => {
      document.getElementById('tsa-arena-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const currentArenaQ = arenaSession?.questions[qIdx];
  const arenaFinished = arenaSession && qIdx >= arenaSession.questions.length;

  const submitArenaAnswer = () => {
    if (pickedOpt === null || checked || !currentArenaQ) return;
    const isCorrect = pickedOpt === currentArenaQ.answerIndex;
    setChecked(true);
    const nextCombo = isCorrect ? combo + 1 : 0;
    const nextBest = Math.max(bestCombo, nextCombo);
    setCombo(nextCombo);
    setBestCombo(nextBest);
    setArenaAnswers((prev) => [...prev, { ...currentArenaQ, pickedOpt, isCorrect }]);
    playSound(isCorrect ? 'correct' : 'click');
    triggerHaptic(isCorrect ? 'medium' : 'light');
  };

  const nextArenaQuestion = () => {
    speechEngine.stop();
    if (qIdx + 1 >= arenaSession.questions.length) {
      // Group results by unit to update mastery engine
      const byUnit = {};
      arenaAnswers.forEach((a) => {
        if (!byUnit[a.unitId]) byUnit[a.unitId] = { ok: 0, n: 0 };
        byUnit[a.unitId].n += 1;
        if (a.isCorrect) byUnit[a.unitId].ok += 1;
      });
      Object.entries(byUnit).forEach(([uId, stat]) => {
        recordUnitQuestResult(uId, stat.ok, stat.n, bestCombo);
      });
      const okTotal = arenaAnswers.filter((x) => x.isCorrect).length;
      addXp?.(40 + okTotal * 15 + bestCombo * 5);
      addCoins?.(okTotal * 8);
      setRefreshTick((t) => t + 1);
      if (okTotal >= Math.ceil(arenaSession.questions.length * 0.6)) {
        confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
      }
    }
    setQIdx((i) => i + 1);
    setPickedOpt(null);
    setChecked(false);
    setHintOpen(false);
  };

  const getVersionNoteText = (vf, unitId) => {
    if (!vf) return '';
    if (publisher === 'kangHsuan') return `康軒版重點：${vf.kangHsuan}`;
    if (publisher === 'nanI') return `南一版重點：${vf.nanI}`;
    if (publisher === 'hanLin') return `翰林版重點：${vf.hanLin}`;
    if (publisher === 'hessLongman') {
      return vf.hessLongman
        ? `何嘉仁／朗文／敦煌重點：${vf.hessLongman}`
        : `全版本共通重點：${vf.kangHsuan}`;
    }
    return unitId.startsWith('eng-') && vf.hessLongman
      ? `康軒・南一・翰林・何嘉仁・朗文整合：${vf.quickRescue || vf.kangHsuan}`
      : `康軒・南一・翰林全版本共通口訣：${vf.quickRescue || vf.kangHsuan}`;
  };

  return (
    <div className="tsa-page animate-fade-in">
      {/* 1. Flagship Hero & Dual Curriculum Switcher */}
      <section className="tsa-hero" aria-labelledby="tsa-main-title">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="max-w-3xl min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs">
                👑 小六學力統測頂標 ＆ 期中期末段考全版本中心
              </span>
              <span
                className="px-2.5 py-1 rounded-full text-xs font-extrabold border"
                style={{ backgroundColor: overallStandard.bg, color: overallStandard.color, borderColor: `${overallStandard.color}40` }}
              >
                {overallStandard.emoji} 綜合落點：{overallStandard.label}（{overallScore} 分）
              </span>
            </div>

            <h1 id="tsa-main-title" className="text-xl sm:text-2xl lg:text-3xl font-black text-primary m-0 leading-tight">
              快樂學通 108 課綱全版本，段考穩滿分、統測衝頂標！
            </h1>
            <p className="text-xs sm:text-sm text-secondary mt-2 mb-0 leading-relaxed">
              不論學校用<strong>康軒、南一、翰林</strong>（英語含<strong>何嘉仁、朗文、敦煌</strong>），先選你的考試範圍與版本，立即查看專屬考點、八科五標雷達圖，並開啟無壓力連擊特訓！
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startArena('exam')}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-1.5 min-h-[44px] shadow-sm cursor-pointer border-0"
            >
              <Play size={15} />
              <span>⚡ 段考滿分快練 (8題)</span>
            </button>
            <button
              type="button"
              onClick={() => startArena('top')}
              className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:opacity-95 transition-opacity flex items-center gap-1.5 min-h-[44px] shadow-sm cursor-pointer border-0"
            >
              <Trophy size={15} />
              <span>🔥 統測頂標壓軸賽 (10題)</span>
            </button>
          </div>
        </div>

        {/* Scope & Publisher Dual Pickers */}
        <div className="mt-4 pt-3.5 border-t border-light space-y-2.5">
          <div>
            <div className="text-[11px] font-extrabold text-secondary mb-1.5 flex items-center gap-1">
              <Target size={13} className="text-indigo-500" />
              <span>① 選擇備戰目標（每次期中／期末段考 ＆ 學力統測全範圍）：</span>
            </div>
            <div className="tsa-pill-row" role="group" aria-label="選擇考試範圍">
              {EXAM_SCOPES.map((sc) => (
                <button
                  type="button"
                  key={sc.id}
                  aria-pressed={scopeKey === sc.id}
                  onClick={() => { setScopeKey(sc.id); playSound('click'); }}
                  className={`tsa-filter-btn ${scopeKey === sc.id ? 'is-active' : ''}`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-extrabold text-secondary mb-1.5 flex items-center gap-1">
              <Layers size={13} className="text-sky-600" />
              <span>② 切換課本審定版本（108課綱全版本觀念互通，切換可凸顯該版特色題型）：</span>
            </div>
            <div className="tsa-pill-row" role="group" aria-label="選擇課本版本">
              {TEXTBOOK_VERSIONS_108.map((ver) => (
                <button
                  type="button"
                  key={ver.id}
                  aria-pressed={publisher === ver.id}
                  onClick={() => handlePickPublisher(ver.id)}
                  className={`tsa-filter-btn ${publisher === ver.id ? 'is-pub-active' : ''}`}
                >
                  <span>{ver.shortName}</span>
                  <span className="text-[10px] opacity-85 hidden sm:inline">・{ver.badge}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Sprint Arena (when active) */}
      {arenaSession && (
        <section id="tsa-arena-anchor" className="tsa-arena-box animate-fade-in" aria-label="統測頂標與段考互動闖關擂台">
          <div
            className="p-4 sm:p-5 flex items-center justify-between flex-wrap gap-2"
            style={{
              background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.12) 0%, rgba(14, 165, 233, 0.09) 100%)',
              borderBottom: '1px solid var(--border-light)'
            }}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-xs font-black bg-violet-600 text-white">
                {arenaSession.mode === 'top' ? '🔥 統測頂標跨單元壓軸賽' : '⚡ 段考期中期末滿分賽'}
              </span>
              {!arenaFinished && (
                <span className="text-xs font-extrabold text-primary">
                  第 {qIdx + 1} / {arenaSession.questions.length} 題・{currentArenaQ?.subjectEmoji} {currentArenaQ?.subjectName}（{currentArenaQ?.unitTitle}）
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {combo >= 2 && !arenaFinished && (
                <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-500 text-white flex items-center gap-1">
                  <Flame size={13} /> {combo} 連擊加乘！
                </span>
              )}
              <button
                type="button"
                onClick={() => { speechEngine.stop(); setArenaSession(null); }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold border border-light bg-secondary text-secondary hover:text-primary"
              >
                收起擂台
              </button>
            </div>
          </div>

          {!arenaFinished && currentArenaQ ? (
            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  {currentArenaQ.isTopChallenge ? '👑 精熟 A++ 統測鑑別題' : '⭐ 段考核心必拿題'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHintOpen((v) => !v)}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1 min-h-[36px]"
                  >
                    <Lightbulb size={13} />
                    <span>{hintOpen ? '隱藏破題錦囊' : '看破題錦囊'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speechEngine.speak(
                        `${currentArenaQ.question}。${currentArenaQ.options.map((o, i) => `選項 ${LETTERS[i]}，${o}`).join('。')}`,
                        { lang: currentArenaQ.unitId.startsWith('eng-') ? 'en-US' : 'zh-TW' }
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-tertiary border border-light text-primary flex items-center gap-1 min-h-[36px]"
                  >
                    <Volume2 size={13} /> 朗讀
                  </button>
                </div>
              </div>

              <div className="text-sm sm:text-base font-black text-primary leading-relaxed">
                <MathText text={currentArenaQ.question} />
              </div>

              {hintOpen && (
                <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-900 dark:text-amber-200">
                  💡 破題關鍵：<MathText text={currentArenaQ.hint} />
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                {currentArenaQ.options.map((opt, idx) => {
                  const sel = pickedOpt === idx;
                  const ans = idx === currentArenaQ.answerIndex;
                  let border = 'var(--border-light)';
                  let bg = 'var(--bg-tertiary)';
                  if (!checked && sel) {
                    border = '#4f46e5';
                    bg = 'rgba(79, 70, 229, 0.09)';
                  } else if (checked && ans) {
                    border = '#10b981';
                    bg = 'rgba(16, 185, 129, 0.13)';
                  } else if (checked && sel && !ans) {
                    border = '#f43f5e';
                    bg = 'rgba(244, 63, 94, 0.10)';
                  }
                  return (
                    <button
                      type="button"
                      key={idx}
                      disabled={checked}
                      onClick={() => { setPickedOpt(idx); playSound('click'); }}
                      className="w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 min-h-[48px]"
                      style={{ borderColor: border, backgroundColor: bg }}
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5"
                        style={{
                          backgroundColor: checked && ans ? '#10b981' : sel ? '#4f46e5' : 'var(--bg-secondary)',
                          color: (checked && ans) || sel ? '#fff' : 'var(--text-primary)',
                          border: '1px solid var(--border-strong)'
                        }}
                      >
                        {checked && ans ? <Check size={13} /> : LETTERS[idx]}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-primary leading-relaxed">
                        <MathText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {!checked ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={pickedOpt === null}
                    onClick={submitArenaAnswer}
                    className="px-5 py-2.5 rounded-xl font-extrabold text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-45 flex items-center gap-1.5 min-h-[44px]"
                  >
                    <CheckCircle2 size={16} /> 確認答案
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-emerald-400/40 bg-emerald-50/50 dark:bg-emerald-950/25 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <strong className="text-sm text-primary">
                      {pickedOpt === currentArenaQ.answerIndex
                        ? '🎉 答對了！精準掌握考點！'
                        : `💡 正確選項是 ${LETTERS[currentArenaQ.answerIndex]}，看懂解析下次必對！`}
                    </strong>
                    <Link
                      to={`/lesson/${currentArenaQ.unitId}`}
                      className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <BookOpen size={13} /> 前往本課完整圖解頁補強
                    </Link>
                  </div>
                  <p className="text-xs sm:text-sm text-secondary m-0 leading-relaxed">
                    <MathText text={currentArenaQ.explanation} />
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={nextArenaQuestion}
                      className="px-5 py-2.5 rounded-xl font-extrabold text-sm bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 min-h-[44px]"
                    >
                      <span>{qIdx + 1 >= arenaSession.questions.length ? '看五標診斷結果 🏆' : '下一題'}</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center space-y-4">
              {(() => {
                const ok = arenaAnswers.filter((a) => a.isCorrect).length;
                const pct = Math.round((ok / Math.max(1, arenaAnswers.length)) * 100);
                const std = standardForScore(pct);
                const missed = arenaAnswers.filter((a) => !a.isCorrect);
                return (
                  <>
                    <div className="text-4xl">{std.emoji}</div>
                    <div
                      className="inline-block px-3.5 py-1 rounded-full text-xs font-black"
                      style={{ backgroundColor: std.bg, color: std.color }}
                    >
                      本回實戰落點：{std.name}（{std.pr}・{pct} 分）
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-primary m-0">
                      答對 {ok} / {arenaAnswers.length} 題・最高 {bestCombo} 連擊！
                    </h2>
                    {missed.length > 0 && (
                      <div className="max-w-xl mx-auto text-left p-3.5 rounded-2xl bg-tertiary border border-light space-y-2">
                        <div className="text-xs font-extrabold text-primary">
                          🎯 推薦優先回顧這幾個單元，馬上衝上頂標：
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[...new Map(missed.map((m) => [m.unitId, m])).values()].map((m) => (
                            <Link
                              key={m.unitId}
                              to={`/lesson/${m.unitId}`}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-secondary border border-indigo-300 text-indigo-700 dark:text-indigo-300 no-underline hover:shadow-xs"
                            >
                              📖 {m.subjectEmoji} {m.unitTitle}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex justify-center flex-wrap gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => startArena(arenaSession.mode)}
                        className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-indigo-600 text-white flex items-center gap-1.5 min-h-[44px]"
                      >
                        <RotateCcw size={15} /> 再挑戰一回新題組
                      </button>
                      <Link
                        to="/mock-exam"
                        className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-tertiary border border-light text-primary no-underline flex items-center gap-1.5 min-h-[44px]"
                      >
                        前往計時全真模擬考 <ArrowRight size={15} />
                      </Link>
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </section>
      )}

      {/* 3. Dual Visual Charts: Octagon Radar + Five-Standard Percentile Distribution */}
      <section className="tsa-dashboard-grid" aria-label="八科能力雷達與統測五標分析圖表">
        {/* Left: SVG Octagon Mastery Radar */}
        <div className="card p-4 sm:p-5 rounded-3xl border border-light bg-secondary tsa-radar-wrap">
          <div className="w-full flex items-center justify-between gap-2 mb-2">
            <h2 className="text-sm sm:text-base font-black text-primary m-0">
              🕸️ 八大學科統測戰力雷達圖
            </h2>
            <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400">
              紫虛線 ＝ 頂標 88+
            </span>
          </div>

          <svg viewBox="0 0 260 260" className="tsa-radar-svg" role="img" aria-label="八大學科戰力雷達圖">
            <polygon points={radarGeometry.grid100} fill="rgba(148, 163, 184, 0.06)" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1" />
            <polygon points={radarGeometry.gridTop} fill="none" stroke="#7c3aed" strokeWidth="1.2" strokeDasharray="4 3" />
            <polygon points={radarGeometry.gridAvg} fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="2 3" />
            {radarGeometry.axes.map((ax) => (
              <line
                key={ax.subject.id}
                x1={radarGeometry.cx}
                y1={radarGeometry.cy}
                x2={ax.xEnd}
                y2={ax.yEnd}
                stroke="rgba(148, 163, 184, 0.3)"
                strokeWidth="1"
              />
            ))}
            <polygon
              points={radarGeometry.dataPoly}
              fill="rgba(79, 70, 229, 0.22)"
              stroke="#4f46e5"
              strokeWidth="2.4"
            />
            {radarGeometry.axes.map((ax) => (
              <g
                key={`lbl-${ax.subject.id}`}
                className="cursor-pointer"
                onClick={() => {
                  setSubjectFilter((s) => (s === ax.subject.id ? 'all' : ax.subject.id));
                  playSound('click');
                }}
              >
                <circle cx={ax.xVal} cy={ax.yVal} r="4" fill="#4f46e5" stroke="#fff" strokeWidth="1.5" />
                <text
                  x={ax.xLbl}
                  y={ax.yLbl}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill="currentColor"
                >
                  {ax.subject.emoji}{ax.subject.shortName}
                </text>
              </g>
            ))}
          </svg>
          <p className="text-[11px] text-secondary m-0 text-center">
            💡 點擊雷達圖上的科目名稱，可單獨篩選該科單元；閱讀課文自評或完成隨堂闖關皆會即時拉高曲線！
          </p>
        </div>

        {/* Right: Five-Standard Benchmark Table & Subject Mastery Bars */}
        <div className="card p-4 sm:p-5 rounded-3xl border border-light bg-secondary flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h2 className="text-sm sm:text-base font-black text-primary m-0">
                📊 統測五標（頂／前／均／後／起步）各科掌握度圖表
              </h2>
              {subjectFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSubjectFilter('all')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  顯示全部八科
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {radarSubjects.map((r) => {
                const isFocused = subjectFilter === r.subject.id;
                return (
                  <button
                    type="button"
                    key={r.subject.id}
                    onClick={() => {
                      setSubjectFilter((prev) => (prev === r.subject.id ? 'all' : r.subject.id));
                      playSound('click');
                    }}
                    className={`w-full text-left p-2.5 rounded-2xl border transition-all ${
                      isFocused ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30' : 'border-light bg-tertiary/60 hover:bg-tertiary'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold mb-1">
                      <span className="text-primary flex items-center gap-1.5">
                        <span>{r.subject.emoji} {r.subject.shortName}</span>
                        <span className="text-[10px] text-secondary font-semibold">
                          （頂標單元 {r.topStandardCount}/{r.totalUnits}）
                        </span>
                      </span>
                      <span style={{ color: r.standard.color }}>
                        {r.standard.emoji} {r.standard.name}・{r.avgScore}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(5, r.avgScore)}%`,
                          backgroundColor: r.standard.color
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Five-Standard Reference Legend Table */}
          <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-light text-center">
            {FIVE_STANDARDS.map((st) => (
              <div
                key={st.id}
                className="p-1.5 rounded-xl border"
                style={{ backgroundColor: st.bg, borderColor: `${st.color}35` }}
              >
                <div className="text-xs font-black" style={{ color: st.color }}>
                  {st.emoji} {st.name}
                </div>
                <div className="text-[10px] font-bold text-secondary">{st.pr}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Subject Quick Filter Bar + All-Publisher Unit Cards */}
      <section aria-labelledby="tsa-units-heading">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h2 id="tsa-units-heading" className="text-base sm:text-lg font-black text-primary m-0 flex items-center gap-2">
            <Compass size={18} className="text-indigo-600" />
            <span>
              {currentScopeObj.label}・108課綱單元全版本精讀地圖（共 {displayedUnits.length} 單元）
            </span>
          </h2>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={`px-2.5 py-1 rounded-full text-xs font-extrabold whitespace-nowrap border ${
                subjectFilter === 'all' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-secondary border-light text-secondary'
              }`}
            >
              全部八科
            </button>
            {coursesData.subjects.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => setSubjectFilter(s.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-extrabold whitespace-nowrap border ${
                  subjectFilter === s.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-secondary border-light text-secondary'
                }`}
              >
                {s.emoji} {s.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="tsa-unit-grid">
          {displayedUnits.map((item) => {
            const u = item.unit;
            const sc = unitExamScopeMap[u.id];
            const isFocus = focusUnitId === u.id;
            return (
              <article
                key={u.id}
                className={`tsa-unit-card ${isFocus ? 'is-highlighted' : ''}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-tertiary text-primary">
                      {item.subject.emoji} {item.subject.shortName}・{sc?.label || u.semester}
                    </span>
                    <span
                      className="text-[11px] font-black px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: item.standard.bg, color: item.standard.color }}
                    >
                      {item.standard.emoji} {item.standard.name} {item.score}%
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-black text-primary m-0 leading-snug">
                    {u.title}
                  </h3>

                  <p className="text-xs text-secondary m-0 leading-relaxed">
                    <MathText text={getVersionNoteText(item.versionFocus, u.id)} />
                  </p>

                  {u.keyConcepts?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {u.keyConcepts.slice(0, 4).map((kc) => (
                        <span
                          key={kc}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-300"
                        >
                          #{kc}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="tsa-action-row pt-2 border-t border-light">
                  <Link
                    to={`/lesson/${u.id}`}
                    className="px-2.5 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 text-white hover:bg-indigo-700 text-center no-underline flex items-center justify-center gap-1 min-h-[40px]"
                  >
                    <BookOpen size={13} />
                    <span>圖解課文</span>
                  </Link>
                  <Link
                    to={`/exam-notes/${item.subject.id}/${u.semester}/${sc?.scope || 'all'}#note-${u.id}`}
                    className="px-2.5 py-2 rounded-xl text-xs font-extrabold bg-tertiary border border-light text-primary hover:bg-secondary text-center no-underline flex items-center justify-center gap-1 min-h-[40px]"
                  >
                    <FileText size={13} />
                    <span>考前講義</span>
                  </Link>
                  <Link
                    to={`/quiz/${u.id}`}
                    className="px-2.5 py-2 rounded-xl text-xs font-extrabold bg-emerald-600/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-center no-underline flex items-center justify-center gap-1 min-h-[40px]"
                  >
                    <Sparkles size={13} />
                    <span>單元測驗</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
