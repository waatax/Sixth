import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Trophy,
  PieChart,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  Zap,
  ArrowRight
} from 'lucide-react';
import MathText from '../common/MathText';
import { getKnowledgePointsByUnit } from '../../data/knowledgePoints';
import { unitDiagramCatalog } from '../../data/examNotes/unitDiagrams';
import { unitExamScopeMap, getUnitVersionFocus } from '../../data/examNotes';
import { FIVE_STANDARDS, getUnitMasterySummary } from '../../utils/topStandardEngine';
import { speechEngine } from '../../utils/speechHelper';
import { playSound } from '../../utils/soundEffects';

const SKILL_SEGMENTS = [
  { label: '基礎觀念辨析', pct: 34, color: '#0284c7', desc: '定義、單位、基本規則穩拿分' },
  { label: '生活情境應用', pct: 31, color: '#10b981', desc: '段考文字題與日常素養轉換' },
  { label: '圖表數據判讀', pct: 20, color: '#f59e0b', desc: '統計圖、實驗表、流程圖推論' },
  { label: '統測頂標整合', pct: 15, color: '#7c3aed', desc: '跨單元雙概念與逆向壓軸題' }
];

const KP_PALETTE = [
  { tag: '知識點 01・核心定義', accent: '#0284c7', bg: 'rgba(2, 132, 199, 0.06)', border: 'rgba(2, 132, 199, 0.24)', icon: '📘' },
  { tag: '知識點 02・推導法則', accent: '#059669', bg: 'rgba(5, 150, 105, 0.06)', border: 'rgba(5, 150, 105, 0.24)', icon: '🌿' },
  { tag: '知識點 03・實戰避坑', accent: '#d97706', bg: 'rgba(217, 119, 6, 0.07)', border: 'rgba(217, 119, 6, 0.26)', icon: '⚡' },
  { tag: '知識點 04・頂標延伸', accent: '#7c3aed', bg: 'rgba(124, 58, 237, 0.06)', border: 'rgba(124, 58, 237, 0.24)', icon: '👑' }
];

export default function LessonTopStandardInfographic({
  unitId,
  unitTitle = '',
  subjectName = '',
  masteredConcepts = [],
  questRefreshKey = 0
}) {
  const [activeSegment, setActiveSegment] = useState(0);

  const kps = useMemo(() => getKnowledgePointsByUnit(unitId).slice(0, 4), [unitId]);
  const diagram = unitDiagramCatalog[unitId] || null;
  const scopeInfo = unitExamScopeMap[unitId] || null;
  const versionFocus = useMemo(() => getUnitVersionFocus(unitId), [unitId]);
  const mastery = useMemo(
    () => getUnitMasterySummary(unitId),
    [unitId, masteredConcepts.length, questRefreshKey]
  );

  // Build SVG donut arcs (r = 42, circumference = 2 * pi * 42 ≈ 263.89)
  const circumference = 2 * Math.PI * 42;
  const donutArcs = useMemo(() => {
    let offset = 0;
    return SKILL_SEGMENTS.map((seg, idx) => {
      const len = (seg.pct / 100) * circumference;
      const arc = { ...seg, idx, dashArray: `${len} ${circumference - len}`, dashOffset: -offset };
      offset += len;
      return arc;
    });
  }, [circumference]);

  if (!kps.length && !diagram) return null;

  return (
    <section
      className="card mb-5 overflow-hidden animate-fade-in"
      style={{
        borderRadius: '22px',
        border: '1.5px solid var(--border-light)',
        backgroundColor: 'var(--bg-secondary)',
        boxShadow: 'var(--shadow-sm)'
      }}
      aria-label="單元一頁式資訊圖卡與統測五標配分圖表"
    >
      {/* Infographic Header */}
      <div
        className="p-3.5 sm:p-5 flex items-center justify-between flex-wrap gap-3"
        style={{
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.09) 0%, rgba(16, 185, 129, 0.07) 50%, rgba(124, 58, 237, 0.08) 100%)',
          borderBottom: '1px solid var(--border-light)'
        }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-1">
            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-sky-600 text-white">
              🎨 一頁式知識圖卡 Infographic
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-400/30">
              {mastery.standard.emoji} 目前定位：{mastery.standard.name}（{mastery.score} 分）
            </span>
            {scopeInfo && (
              <span className="text-[11px] font-bold text-secondary">
                ・{scopeInfo.label}
              </span>
            )}
          </div>
          <h3 className="text-sm sm:text-base font-black text-primary m-0">
            {subjectName ? `${subjectName}｜` : ''}{unitTitle}・核心知識圖解與統測五標雷達
          </h3>
        </div>

        <a
          href="#lesson-gamified-quest"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('lesson-gamified-quest')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            playSound('click');
          }}
          className="px-3 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors flex items-center gap-1.5 no-underline min-h-[38px]"
        >
          <Sparkles size={14} />
          <span>跳到隨堂闖關評量</span>
          <ArrowRight size={13} />
        </a>
      </div>

      <div className="p-3.5 sm:p-5 space-y-4">
        {/* Top Row: Vector Concept Diagram + Exam Skill Donut Chart & Five-Standard Ladder */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Vector SVG Diagram Poster */}
          {diagram && (
            <div
              className="lg:col-span-5 p-3.5 rounded-2xl border flex flex-col justify-between"
              style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-light)' }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-extrabold text-primary truncate">
                  📐 {diagram.title}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 flex-shrink-0">
                  向量高清圖解
                </span>
              </div>
              <div
                className="w-full rounded-xl bg-white p-2 border border-slate-200 flex items-center justify-center overflow-hidden"
                style={{ minHeight: '150px' }}
                dangerouslySetInnerHTML={{ __html: diagram.svg }}
              />
              <p className="text-[11px] text-secondary m-0 mt-2 leading-relaxed">
                💡 <strong>圖解看門道：</strong>{diagram.subtitle}
              </p>
            </div>
          )}

          {/* Exam Weight Donut Chart + Five-Standard Ladder */}
          <div
            className={`${diagram ? 'lg:col-span-7' : 'lg:col-span-12'} p-3.5 sm:p-4 rounded-2xl border flex flex-col justify-between gap-3.5`}
            style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-light)' }}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                <PieChart size={15} className="text-indigo-500" />
                <span>📊 段考 ＆ 學力統測能力配重圖表（點擊色塊看得分重點）</span>
              </div>
              <Link
                to={`/top-standard?unit=${unitId}`}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Trophy size={12} /> 查看全科五標雷達
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              {/* SVG Donut Chart */}
              <div className="sm:col-span-5 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-32 h-32 sm:w-36 sm:h-36 overflow-visible" role="img" aria-label="段考與統測能力配重圓環圖">
                  <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="14" />
                  <g transform="rotate(-90 60 60)">
                    {donutArcs.map((arc) => (
                      <circle
                        key={arc.label}
                        cx="60"
                        cy="60"
                        r="42"
                        fill="none"
                        stroke={arc.color}
                        strokeWidth={activeSegment === arc.idx ? '17' : '14'}
                        strokeDasharray={arc.dashArray}
                        strokeDashoffset={arc.dashOffset}
                        className="cursor-pointer transition-all duration-200"
                        onClick={() => { setActiveSegment(arc.idx); playSound('click'); }}
                      />
                    ))}
                  </g>
                  <text x="60" y="56" textAnchor="middle" fontSize="15" fontWeight="900" fill="currentColor">
                    {SKILL_SEGMENTS[activeSegment].pct}%
                  </text>
                  <text x="60" y="71" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748b">
                    {SKILL_SEGMENTS[activeSegment].label.slice(0, 4)}
                  </text>
                </svg>
              </div>

              {/* Interactive Segment Bars */}
              <div className="sm:col-span-7 space-y-1.5">
                {SKILL_SEGMENTS.map((seg, idx) => {
                  const isSel = activeSegment === idx;
                  return (
                    <button
                      type="button"
                      key={seg.label}
                      onClick={() => { setActiveSegment(idx); playSound('click'); }}
                      className={`w-full text-left p-2 rounded-xl border text-xs transition-all ${
                        isSel
                          ? 'bg-secondary border-indigo-400 shadow-sm'
                          : 'border-transparent hover:bg-secondary/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span className="flex items-center gap-1.5 text-primary">
                          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: seg.color }} />
                          <span>{seg.label}</span>
                        </span>
                        <span className="font-mono font-black" style={{ color: seg.color }}>{seg.pct}%</span>
                      </div>
                      {isSel && (
                        <div className="text-[11px] text-secondary mt-1 pl-4">
                          {seg.desc}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Five-Standard Benchmark Progress Bar */}
            <div className="pt-2.5 border-t border-light">
              <div className="flex items-center justify-between flex-wrap gap-1 text-[11px] mb-1.5">
                <span className="font-bold text-primary">
                  🏆 本單元統測五標進度尺：
                </span>
                <span className="font-bold" style={{ color: mastery.standard.color }}>
                  {mastery.toTopStandard > 0
                    ? `再提升 ${mastery.toTopStandard} 分即可晉級「👑 統測頂標 (PR88+)」！`
                    : '🎉 已達成「👑 統測頂標 (PR88+・精熟A++)」水準！'}
                </span>
              </div>
              <div className="relative w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(6, mastery.score)}%`,
                    background: 'linear-gradient(90deg, #0ea5e9 0%, #10b981 55%, #7c3aed 100%)'
                  }}
                />
              </div>
              <div className="grid grid-cols-5 gap-1 mt-1.5 text-[10px] text-center font-bold">
                {[...FIVE_STANDARDS].reverse().map((st) => {
                  const active = mastery.standard.id === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`py-0.5 px-1 rounded-md border ${active ? 'font-black shadow-xs' : 'opacity-70 border-transparent'}`}
                      style={active ? { backgroundColor: st.bg, borderColor: st.color, color: st.color } : undefined}
                    >
                      {st.emoji} {st.name}{st.minScore > 0 ? ` ${st.minScore}+` : ''}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: 4 Micro-Knowledge Point Infographic Cards */}
        {kps.length > 0 && (
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
              <span className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                <Zap size={14} className="text-amber-500" />
                <span>💡 四大必考知識點視覺速記卡（108課綱康軒・南一・翰林共通核心）</span>
              </span>
              {versionFocus?.quickRescue && (
                <span className="text-[11px] text-secondary">
                  口訣：<strong className="text-amber-600 dark:text-amber-400"><MathText text={versionFocus.quickRescue} /></strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {kps.map((kp, idx) => {
                const pal = KP_PALETTE[idx % KP_PALETTE.length];
                const cleanTrap = String(kp.trapAlert || '').replace(/^【[^】]+】/, '').trim();
                const cleanRule = String(kp.formulaOrRule || '').replace(/^核心工具與心法：/, '').trim();
                return (
                  <article
                    key={kp.id}
                    className="p-3.5 rounded-2xl border flex flex-col justify-between gap-2 transition-shadow hover:shadow-md"
                    style={{ backgroundColor: pal.bg, borderColor: pal.border }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className="text-[10px] font-black px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: `${pal.accent}1f`, color: pal.accent }}
                        >
                          {pal.icon} {pal.tag}
                        </span>
                        <button
                          type="button"
                          onClick={() => speechEngine.speak(`${kp.title}。${kp.definition}。${cleanTrap}`, { lang: 'zh-TW' })}
                          className="p-1.5 rounded-lg hover:bg-white/60 dark:hover:bg-slate-800/60 text-secondary"
                          title={`語音朗讀知識點：${kp.title}`}
                          aria-label={`朗讀知識點 ${kp.title}`}
                        >
                          <Volume2 size={13} style={{ color: pal.accent }} />
                        </button>
                      </div>

                      <h4 className="text-xs sm:text-sm font-black text-primary m-0 mb-1">
                        <MathText text={kp.title} />
                      </h4>
                      <p className="text-xs text-secondary leading-relaxed m-0">
                        <MathText text={kp.definition} />
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60 text-[11px]">
                      {cleanRule && (
                        <div className="font-bold text-primary flex items-start gap-1.5">
                          <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>法則：<MathText text={cleanRule} /></span>
                        </div>
                      )}
                      {cleanTrap && (
                        <div className="font-semibold text-rose-600 dark:text-rose-400 flex items-start gap-1.5">
                          <AlertTriangle size={13} className="flex-shrink-0 mt-0.5" />
                          <span>防雷：<MathText text={cleanTrap} /></span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
