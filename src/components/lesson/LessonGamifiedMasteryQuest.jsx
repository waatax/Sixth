import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Flame,
  Lightbulb,
  Volume2,
  CheckCircle2,
  RotateCcw,
  Trophy,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Check
} from 'lucide-react';
import MathText from '../common/MathText';
import { quizData } from '../../data/quizData';
import { getKnowledgePointsByUnit } from '../../data/knowledgePoints';
import { recordUnitQuestResult, standardForScore } from '../../utils/topStandardEngine';
import { useGamification } from '../../context/GamificationContext';
import { speechEngine } from '../../utils/speechHelper';
import { playSound, triggerHaptic } from '../../utils/soundEffects';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function LessonGamifiedMasteryQuest({
  unitId,
  unitTitle = '',
  onQuestComplete = null
}) {
  const { addXp, addCoins } = useGamification();

  // Build a balanced 4-MCQ + 1 Concept-Match 5-stage quest for this unit
  const questStages = useMemo(() => {
    const rawQs = quizData[unitId] || [];
    const kps = getKnowledgePointsByUnit(unitId);
    const basic = rawQs.filter((q) => !q.isRepresentative && !q.isMockChallenge).slice(0, 1);
    const rep = rawQs.filter((q) => q.isRepresentative).slice(0, 2);
    const chal = rawQs.filter((q) => q.isMockChallenge).slice(0, 1);
    const picked = [...basic, ...rep, ...chal];
    while (picked.length < 4 && rawQs[picked.length]) {
      const candidate = rawQs[picked.length];
      if (!picked.includes(candidate)) picked.push(candidate);
      else break;
    }

    const stages = picked.slice(0, 4).map((q, idx) => {
      const kp = kps[idx % Math.max(1, kps.length)];
      const levelBadge = q.isMockChallenge
        ? { label: '👑 統測頂標挑戰題', color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.12)' }
        : q.isRepresentative
        ? { label: '⭐ 段考必考代表題', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)' }
        : { label: '🌱 核心觀念暖身題', color: '#059669', bg: 'rgba(5, 150, 105, 0.12)' };
      return {
        kind: 'mcq',
        id: `${unitId}-quest-${idx}`,
        badge: levelBadge,
        question: q.question,
        options: q.options || [],
        answerIndex: q.answerIndex ?? q.answer ?? 0,
        explanation: q.explanation || '仔細對照本單元核心法則即可推得正確選項。',
        hint1: kp?.strategyTip
          ? String(kp.strategyTip).replace(/^【[^】]+】/, '').slice(0, 70)
          : '先圈出題目中的關鍵數字、單位或「正確／錯誤」條件！',
        hint2: kp?.formulaOrRule || '回想本課重點速查表中的核心規則，排除明顯不合理的選項。',
        kpTitle: kp?.title || unitTitle
      };
    });

    if (kps.length >= 3) {
      const pairItems = kps.slice(0, 3).map((kp, idx) => ({
        pairId: `p-${idx}`,
        left: kp.title,
        right: String(kp.formulaOrRule || kp.definition || '')
          .replace(/^核心工具與心法：/, '')
          .slice(0, 36)
      }));
      stages.push({
        kind: 'match',
        id: `${unitId}-quest-match`,
        badge: { label: '🧩 記憶連結大滿貫（配對題）', color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)' },
        question: '請先點左邊的「核心知識點」，再點右邊對應的「破題法則」，完成 3 組配對！',
        pairs: pairItems
      });
    }

    return stages;
  }, [unitId, unitTitle]);

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);

  // Matching stage state
  const [leftPick, setLeftPick] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [matchWrongFlash, setMatchWrongFlash] = useState(false);

  const shuffledRight = useMemo(() => {
    const matchStage = questStages.find((s) => s.kind === 'match');
    if (!matchStage) return [];
    // Deterministic rotation so options aren't aligned 1-to-1
    return [...matchStage.pairs.slice(1), matchStage.pairs[0]];
  }, [questStages]);

  if (!questStages.length) return null;

  const current = questStages[stepIdx];
  const total = questStages.length;

  const handleConfirmMcq = () => {
    if (selectedOpt === null || submitted) return;
    const isCorrect = selectedOpt === current.answerIndex;
    setSubmitted(true);
    const nextCombo = isCorrect ? combo + 1 : 0;
    const nextMax = Math.max(maxCombo, nextCombo);
    setCombo(nextCombo);
    setMaxCombo(nextMax);
    setResults((r) => [...r, isCorrect]);
    playSound(isCorrect ? 'correct' : 'click');
    triggerHaptic(isCorrect ? 'medium' : 'light');
  };

  const handleSelectRightMatch = (rightItem) => {
    if (!leftPick || matchedIds.includes(rightItem.pairId)) return;
    if (leftPick === rightItem.pairId) {
      const nextMatched = [...matchedIds, rightItem.pairId];
      setMatchedIds(nextMatched);
      setLeftPick(null);
      playSound('correct');
      if (nextMatched.length === current.pairs.length) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setResults((r) => [...r, true]);
        setSubmitted(true);
      }
    } else {
      setMatchWrongFlash(true);
      setLeftPick(null);
      setTimeout(() => setMatchWrongFlash(false), 550);
    }
  };

  const handleNextStage = () => {
    speechEngine.stop();
    if (stepIdx + 1 >= total) {
      const correctCount = results.filter(Boolean).length;
      recordUnitQuestResult(unitId, correctCount, total, maxCombo);
      const earnedXp = 25 + correctCount * 15 + maxCombo * 5;
      addXp?.(earnedXp);
      addCoins?.(correctCount * 5);
      setFinished(true);
      if (correctCount >= Math.ceil(total * 0.6)) {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
      }
      onQuestComplete?.();
      return;
    }
    setStepIdx((i) => i + 1);
    setSelectedOpt(null);
    setSubmitted(false);
    setHintLevel(0);
    setLeftPick(null);
    setMatchedIds([]);
  };

  const handleRestart = () => {
    speechEngine.stop();
    setStepIdx(0);
    setSelectedOpt(null);
    setSubmitted(false);
    setHintLevel(0);
    setCombo(0);
    setMaxCombo(0);
    setResults([]);
    setFinished(false);
    setLeftPick(null);
    setMatchedIds([]);
  };

  const correctTotal = results.filter(Boolean).length;
  const finalPct = Math.round((correctTotal / total) * 100);
  const finalStandard = standardForScore(finalPct);

  return (
    <section
      id="lesson-gamified-quest"
      className="card mt-7 overflow-hidden animate-fade-in"
      style={{
        borderRadius: '24px',
        border: '2px solid rgba(16, 185, 129, 0.35)',
        backgroundColor: 'var(--bg-secondary)',
        boxShadow: '0 10px 30px -10px rgba(16, 185, 129, 0.16)'
      }}
      aria-labelledby="lesson-quest-heading"
    >
      {/* Quest Top Header */}
      <div
        className="p-4 sm:p-5 flex items-center justify-between flex-wrap gap-3"
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(14, 165, 233, 0.08) 55%, rgba(124, 58, 237, 0.08) 100%)',
          borderBottom: '1px solid var(--border-light)'
        }}
      >
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
              🎮 隨堂快樂闖關評量
            </span>
            <span className="text-[11px] font-bold text-secondary">
              答錯不扣分・附雙階提示與語音解析
            </span>
          </div>
          <h2 id="lesson-quest-heading" className="text-base sm:text-lg font-black text-primary m-0">
            3 分鐘檢驗「{unitTitle}」段考＆統測頂標實力！
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {combo >= 2 && !finished && (
            <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-500 text-white flex items-center gap-1 animate-bounce">
              <Flame size={13} /> {combo} 連擊！
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-tertiary text-primary border border-light">
            關卡 {Math.min(stepIdx + 1, total)} / {total}
          </span>
        </div>
      </div>

      {/* Progress Stepper Dots */}
      <div className="px-4 sm:px-6 pt-3.5">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
          {questStages.map((st, i) => {
            const done = i < results.length;
            const ok = results[i];
            const active = !finished && i === stepIdx;
            return (
              <div
                key={st.id}
                className="h-2 rounded-full transition-all"
                style={{
                  backgroundColor: done
                    ? ok
                      ? '#10b981'
                      : '#f59e0b'
                    : active
                    ? '#3b82f6'
                    : 'rgba(148, 163, 184, 0.28)'
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Active Stage or Celebration Result */}
      {!finished ? (
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span
              className="text-xs font-extrabold px-2.5 py-1 rounded-full"
              style={{ backgroundColor: current.badge.bg, color: current.badge.color }}
            >
              {current.badge.label}
            </span>

            <div className="flex items-center gap-2">
              {current.kind === 'mcq' && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => Math.min(2, h + 1))}
                  disabled={hintLevel >= 2}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-amber-400/60 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center gap-1 disabled:opacity-50 min-h-[36px]"
                >
                  <Lightbulb size={13} />
                  <span>{hintLevel === 0 ? '給我提示 (1/2)' : hintLevel === 1 ? '再看關鍵法則 (2/2)' : '已展開全部提示'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const full = current.kind === 'mcq'
                    ? `${current.question}。${current.options.map((o, idx) => `選項 ${LETTERS[idx]}，${o}`).join('。')}`
                    : current.question;
                  speechEngine.speak(full, { lang: unitId.startsWith('eng-') ? 'en-US' : 'zh-TW' });
                }}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-light bg-tertiary text-primary flex items-center gap-1 min-h-[36px]"
                title="語音朗讀題目"
              >
                <Volume2 size={13} />
                <span>念題目</span>
              </button>
            </div>
          </div>

          {/* Question Stem */}
          <div className="text-sm sm:text-base font-extrabold text-primary leading-relaxed">
            <MathText text={current.question} />
          </div>

          {/* Progressive Hints */}
          {current.kind === 'mcq' && hintLevel >= 1 && (
            <div className="p-3 rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-1.5 text-xs">
              <div className="font-bold text-amber-800 dark:text-amber-200">
                💡 審題線索：<MathText text={current.hint1} />
              </div>
              {hintLevel >= 2 && (
                <div className="font-bold text-indigo-700 dark:text-indigo-300 pt-1 border-t border-amber-200 dark:border-amber-800/60">
                  🔑 對應知識點（{current.kpTitle}）：<MathText text={current.hint2} />
                </div>
              )}
            </div>
          )}

          {/* MCQ Options */}
          {current.kind === 'mcq' && (
            <div className="grid grid-cols-1 gap-2.5">
              {current.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                const isAnswer = idx === current.answerIndex;
                let borderColor = 'var(--border-light)';
                let bgColor = 'var(--bg-tertiary)';
                if (!submitted && isSelected) {
                  borderColor = '#2563eb';
                  bgColor = 'rgba(37, 99, 235, 0.09)';
                } else if (submitted && isAnswer) {
                  borderColor = '#10b981';
                  bgColor = 'rgba(16, 185, 129, 0.12)';
                } else if (submitted && isSelected && !isAnswer) {
                  borderColor = '#f43f5e';
                  bgColor = 'rgba(244, 63, 94, 0.10)';
                }

                return (
                  <button
                    type="button"
                    key={idx}
                    disabled={submitted}
                    onClick={() => { setSelectedOpt(idx); playSound('click'); }}
                    className="w-full text-left p-3 sm:p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 min-h-[48px]"
                    style={{ borderColor, backgroundColor: bgColor }}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5"
                      style={{
                        backgroundColor: submitted && isAnswer
                          ? '#10b981'
                          : isSelected
                          ? '#2563eb'
                          : 'var(--bg-secondary)',
                        color: (submitted && isAnswer) || isSelected ? '#ffffff' : 'var(--text-primary)',
                        border: '1px solid var(--border-strong)'
                      }}
                    >
                      {submitted && isAnswer ? <Check size={13} /> : LETTERS[idx]}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-primary leading-relaxed min-w-0">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Concept Matching Stage */}
          {current.kind === 'match' && (
            <div className="space-y-3">
              {matchWrongFlash && (
                <p className="text-xs font-bold text-amber-600 dark:text-amber-400 m-0">
                  🤔 這組還不對喔，再觀察一下關鍵詞再試一次！
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold text-secondary">① 點選知識點名稱</div>
                  {current.pairs.map((p) => {
                    const done = matchedIds.includes(p.pairId);
                    const active = leftPick === p.pairId;
                    return (
                      <button
                        type="button"
                        key={p.pairId}
                        disabled={done}
                        onClick={() => { setLeftPick(p.pairId); playSound('click'); }}
                        className={`w-full text-left p-3 rounded-xl border-2 text-xs font-bold transition-all min-h-[46px] ${
                          done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                            : active
                            ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-300'
                            : 'bg-tertiary border-light text-primary hover:border-blue-400'
                        }`}
                      >
                        {done ? '✅ ' : '📘 '}<MathText text={p.left} />
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold text-secondary">② 配對破題規則</div>
                  {shuffledRight.map((p) => {
                    const done = matchedIds.includes(p.pairId);
                    return (
                      <button
                        type="button"
                        key={p.pairId}
                        disabled={done || !leftPick}
                        onClick={() => handleSelectRightMatch(p)}
                        className={`w-full text-left p-3 rounded-xl border-2 text-xs font-semibold transition-all min-h-[46px] ${
                          done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                            : leftPick
                            ? 'bg-tertiary border-indigo-300 hover:border-indigo-500 text-primary cursor-pointer'
                            : 'bg-tertiary border-light text-secondary opacity-75'
                        }`}
                      >
                        {done ? '✨ ' : '🔑 '}<MathText text={p.right} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Submit / Feedback Bar */}
          {!submitted && current.kind === 'mcq' && (
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                disabled={selectedOpt === null}
                onClick={handleConfirmMcq}
                className="px-5 py-2.5 rounded-xl font-extrabold text-sm bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-45 transition-all flex items-center gap-1.5 min-h-[44px]"
              >
                <CheckCircle2 size={16} />
                <span>確認作答</span>
              </button>
            </div>
          )}

          {submitted && (
            <div
              className="p-4 rounded-2xl border space-y-2.5 animate-fade-in"
              style={{
                backgroundColor: results.at(-1) ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.09)',
                borderColor: results.at(-1) ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.38)'
              }}
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-sm font-black text-primary">
                  {results.at(-1)
                    ? '🎉 太棒了！觀念完全正確！'
                    : `💪 沒關係，學起來就賺到了！正確答案是 ${LETTERS[current.answerIndex]}`}
                </div>
                {current.kind === 'mcq' && (
                  <button
                    type="button"
                    onClick={() => speechEngine.speak(current.explanation, { lang: 'zh-TW' })}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-secondary border border-light text-primary flex items-center gap-1"
                  >
                    <Volume2 size={13} /> 聽解析
                  </button>
                )}
              </div>

              {current.kind === 'mcq' && (
                <p className="text-xs sm:text-sm text-secondary m-0 leading-relaxed">
                  <MathText text={current.explanation} />
                </p>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="px-5 py-2.5 rounded-xl font-extrabold text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center gap-1.5 min-h-[44px]"
                >
                  <span>{stepIdx + 1 >= total ? '查看闖關段位成果 🏆' : '下一關'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Celebration Result Screen */
        <div className="p-5 sm:p-7 text-center space-y-4 animate-fade-in">
          <div className="text-4xl">{finalStandard.emoji}</div>
          <div>
            <span
              className="inline-block text-xs font-black px-3 py-1 rounded-full mb-2"
              style={{ backgroundColor: finalStandard.bg, color: finalStandard.color }}
            >
              本回段位評定：{finalStandard.label}
            </span>
            <h3 className="text-lg sm:text-xl font-black text-primary m-0">
              答對 {correctTotal} / {total} 關（{finalPct}%）・最高 {maxCombo} 連擊！
            </h3>
            <p className="text-xs sm:text-sm text-secondary mt-1.5 mb-0">
              已同步更新你的「統測五標雷達圖」與經驗獎勵！想挑戰更多跨單元素養題，可立即前往頂標作戰中心。
            </p>
          </div>

          <div className="flex items-center justify-center flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm border border-light bg-tertiary text-primary hover:bg-secondary flex items-center gap-1.5 min-h-[44px]"
            >
              <RotateCcw size={15} />
              <span>再闖一次刷滿分</span>
            </button>
            <Link
              to={`/quiz/${unitId}`}
              className="px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 no-underline min-h-[44px]"
            >
              <HelpCircle size={15} />
              <span>完整單元題庫測驗</span>
            </Link>
            <Link
              to={`/top-standard?unit=${unitId}`}
              className="px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:opacity-95 flex items-center gap-1.5 no-underline min-h-[44px]"
            >
              <Trophy size={15} />
              <span>前往統測頂標作戰中心</span>
              <Sparkles size={14} />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
