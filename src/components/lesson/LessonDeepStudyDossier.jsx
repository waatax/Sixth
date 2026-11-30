import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import MathText from '../common/MathText';
import {
  GraduationCap,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Target,
  Compass,
  Sparkles,
  Volume2,
  Copy,
  Check,
  BookOpen,
  Layers,
  Zap,
  Trophy,
  ListChecks
} from 'lucide-react';
import { speechEngine } from '../../utils/speechHelper';
import { playSound, triggerHaptic, dispatchDynamicIsland } from '../../utils/soundEffects';
import {
  allExamNotes,
  unitExamScopeMap,
  getUnitVersionFocus,
  getUnitNormalizedHighlights
} from '../../data/examNotes';

// 將 examNotes 的避坑字串轉成結構化 { trap, desc, fix }，確保 64 單元全數為專屬內容
function parseNotePitfalls(rawList = [], fallbackHighlights = []) {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  return rawList.slice(0, 4).map((raw, idx) => {
    const cleaned = String(raw || '').replace(/^[❌⚠️•\s]+/, '').trim();
    const colonIdx = cleaned.search(/[：:]/);
    const trap = colonIdx > 1 && colonIdx <= 26
      ? cleaned.slice(0, colonIdx).trim()
      : cleaned.slice(0, 20).trim();
    const desc = colonIdx > 1 && colonIdx <= 26
      ? cleaned.slice(colonIdx + 1).trim()
      : cleaned;
    const hl = fallbackHighlights[idx % Math.max(1, fallbackHighlights.length)];
    const fix = hl?.point
      ? `核對關鍵：${hl.point}（作答後代回原題檢查合理性）`
      : '作答時先圈出題幹關鍵詞，算完代回原條件逆向驗算！';
    return { trap, desc, fix };
  });
}

const LessonDeepStudyDossier = ({
  unitId,
  unitTitle = '',
  bridgeData = null,
  competencyCode = '108課綱核心素養'
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('versions');
  const [copied, setCopied] = useState(false);
  const [checkedSelf, setCheckedSelf] = useState(() => {
    try {
      const saved = localStorage.getItem(`sixth_dossier_self_${unitId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const versionFocus = useMemo(() => getUnitVersionFocus(unitId), [unitId]);
  const unitHighlights = useMemo(() => getUnitNormalizedHighlights(unitId), [unitId]);
  const examNote = useMemo(() => allExamNotes?.[unitId] || null, [unitId]);
  const scopeInfo = unitExamScopeMap?.[unitId] || null;

  const synthesizedPitfalls = useMemo(() => {
    const fromNotes = parseNotePitfalls(examNote?.examPitfalls, unitHighlights);
    if (fromNotes.length > 0) return fromNotes;
    return [
      {
        trap: '審題忽略單位換算或反向提問（「何者錯誤」）',
        desc: '段考與學力統測常結合生活情境與不同單位，漏看關鍵字最易失分。',
        fix: '動筆前先圈出單位、基準量與「正確／錯誤」提問詞。'
      }
    ];
  }, [examNote, unitHighlights]);

  const toggleSelfItem = (idx) => {
    setCheckedSelf((prev) => {
      const next = prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx];
      try {
        localStorage.setItem(`sixth_dossier_self_${unitId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
    playSound('click');
  };

  const handleSpeakDossier = () => {
    const p0 = synthesizedPitfalls[0];
    const p1 = synthesizedPitfalls[1];
    const text = [
      `${unitTitle}。108課綱全版本研經錦囊。`,
      versionFocus?.quickRescue ? `五秒破題口訣：${versionFocus.quickRescue}。` : '',
      p0 ? `第一防雷重點：${p0.trap}。${p0.desc}` : '',
      p1 ? `第二防雷重點：${p1.trap}。${p1.desc}` : ''
    ].filter(Boolean).join('');
    speechEngine.speak(text, { lang: 'zh-TW' });
    playSound('ios_tap');
    triggerHaptic('light');
  };

  const handleCopySummary = () => {
    const lines = [
      `📌 【${unitTitle}・108課綱全版本段考＆統測頂標錦囊】`,
      `🎯 課綱指標：${competencyCode}${scopeInfo ? ` ｜ 範圍：${scopeInfo.label}（${scopeInfo.weight}）` : ''}`,
      versionFocus?.quickRescue ? `⚡ 5秒口訣：${versionFocus.quickRescue}` : '',
      `⚠️ 必防失分陷阱：`,
      ...synthesizedPitfalls.map((p, i) => `${i + 1}. ${p.trap}：${p.desc}`),
      `🪜 國中銜接：${bridgeData?.juniorHighBridge || '七年級核心先修銜接'}`
    ].filter(Boolean).join('\n');

    try {
      navigator.clipboard.writeText(lines);
      setCopied(true);
      playSound('coin');
      triggerHaptic('medium');
      dispatchDynamicIsland({
        title: '📋 研經筆記已複製！',
        subtitle: '可貼至個人手寫筆記或隨堂草稿中複習',
        icon: '✨'
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const publisherCards = [
    {
      key: 'kangHsuan',
      badge: '🟢 康軒版 (Kang Hsuan)',
      sub: unitId.startsWith('eng-') ? 'Wonder World 情境素養' : '生活情境與探究導向',
      text: versionFocus.kangHsuan,
      bg: 'rgba(16, 185, 129, 0.06)',
      border: 'rgba(16, 185, 129, 0.28)',
      titleColor: 'text-emerald-700 dark:text-emerald-400',
      dot: 'bg-emerald-500'
    },
    {
      key: 'nanI',
      badge: '🔵 南一版 (Nan I)',
      sub: unitId.startsWith('eng-') ? 'Follow Me 句型防雷' : '算理本質與觀念辨析',
      text: versionFocus.nanI,
      bg: 'rgba(37, 99, 235, 0.06)',
      border: 'rgba(37, 99, 235, 0.28)',
      titleColor: 'text-blue-700 dark:text-blue-400',
      dot: 'bg-blue-500'
    },
    {
      key: 'hanLin',
      badge: '🟠 翰林版 (Han Lin)',
      sub: unitId.startsWith('eng-') ? 'Dino / Here We Go 拼讀圖表' : '結構圖解與圖表推論',
      text: versionFocus.hanLin,
      bg: 'rgba(245, 158, 11, 0.07)',
      border: 'rgba(245, 158, 11, 0.30)',
      titleColor: 'text-amber-700 dark:text-amber-400',
      dot: 'bg-amber-500'
    },
    ...(versionFocus.hessLongman
      ? [{
          key: 'hessLongman',
          badge: '🩷 何嘉仁／朗文／敦煌版',
          sub: 'Super Fun・e-Star・Longman・GEPT',
          text: versionFocus.hessLongman,
          bg: 'rgba(236, 72, 153, 0.06)',
          border: 'rgba(236, 72, 153, 0.28)',
          titleColor: 'text-pink-700 dark:text-pink-400',
          dot: 'bg-pink-500'
        }]
      : [])
  ];

  return (
    <div
      className="card mb-5 overflow-hidden transition-all duration-300 border-2"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'rgba(79, 70, 229, 0.24)',
        borderRadius: '22px',
        boxShadow: '0 8px 28px -8px rgba(15, 23, 42, 0.08)'
      }}
    >
      {/* Dossier Header Bar */}
      <div
        className="p-3.5 sm:p-5 flex items-center justify-between flex-wrap gap-3 cursor-pointer select-none"
        style={{
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.09) 0%, rgba(14, 165, 233, 0.06) 55%, rgba(16, 185, 129, 0.05) 100%)',
          borderBottom: isOpen ? '1.5px solid var(--border-light)' : 'none'
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm"
            style={{
              backgroundColor: 'rgba(79, 70, 229, 0.14)',
              color: '#4f46e5',
              border: '1.5px solid rgba(79, 70, 229, 0.3)'
            }}
          >
            <GraduationCap size={22} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-black tracking-wide text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                108 課綱全版本段考＆統測頂標錦囊
              </span>
              {scopeInfo && (
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  🗓️ {scopeInfo.label}・{scopeInfo.weight}
                </span>
              )}
              <span className="text-[11px] font-mono text-tertiary hidden sm:inline">
                指標: {competencyCode}
              </span>
            </div>
            <h3 className="text-sm sm:text-lg font-black text-primary m-0 mt-1 flex items-center gap-2 flex-wrap">
              <span>{unitTitle}・全版本對照與頂標破題手冊</span>
            </h3>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Link
            to={`/top-standard?unit=${unitId}`}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:opacity-95 transition-opacity flex items-center gap-1 no-underline"
            title="前往統測頂標＆段考作戰中心特訓本單元"
          >
            <Trophy size={13} />
            <span>頂標特訓</span>
          </Link>
          <button
            type="button"
            onClick={handleSpeakDossier}
            className="p-2 rounded-xl text-secondary hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="語音朗讀本錦囊考點精要"
          >
            <Volume2 size={16} />
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="p-2 rounded-xl text-secondary hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="複製研經重點至剪貼簿"
          >
            {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl text-secondary hover:text-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={isOpen ? '收合研經錦囊' : '展開研經錦囊'}
          >
            {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-3.5 sm:p-6 animate-fade-in">
          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 border-b border-light no-scrollbar">
            {[
              { id: 'versions', label: `📚 全版本對照 (${publisherCards.length}版)`, icon: BookOpen, activeCls: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' },
              { id: 'highlights', label: '💡 必考知識亮點', icon: Sparkles, activeCls: 'bg-amber-500 text-white shadow-md shadow-amber-500/25' },
              { id: 'pitfalls', label: `⚠️ 專屬避坑防雷 (${synthesizedPitfalls.length})`, icon: AlertTriangle, activeCls: 'bg-rose-500 text-white shadow-md shadow-rose-500/25' },
              { id: 'formulas', label: '📐 公式規則＆考前自評', icon: ListChecks, activeCls: 'bg-teal-600 text-white shadow-md shadow-teal-600/25' },
              { id: 'radar', label: '🔍 審題破題雷達', icon: Compass, activeCls: 'bg-blue-600 text-white shadow-md shadow-blue-600/25' },
              { id: 'juniorHigh', label: '🪜 統測與國一銜接', icon: Layers, activeCls: 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25' }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => { setActiveTab(t.id); playSound('click'); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 min-h-[38px] ${
                    activeTab === t.id
                      ? t.activeCls
                      : 'text-secondary hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={13} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab: All Textbook Versions */}
          {activeTab === 'versions' && (
            <div className="space-y-3.5 animate-fade-in">
              <div className="text-xs text-secondary font-medium flex items-center justify-between flex-wrap gap-2">
                <span>整合 108 課綱各審定本課本切入點與段考常考方向（不同版本皆可互相參照補強）：</span>
                {versionFocus.quickRescue && (
                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-300 dark:border-amber-700 flex items-center gap-1">
                    <Zap size={12} className="flex-shrink-0" />
                    <span>5秒口訣：<MathText text={versionFocus.quickRescue} /></span>
                  </span>
                )}
              </div>

              <div className={`grid grid-cols-1 ${publisherCards.length === 4 ? 'sm:grid-cols-2' : 'md:grid-cols-3'} gap-3`}>
                {publisherCards.map((card) => (
                  <div
                    key={card.key}
                    className="p-3.5 rounded-2xl border flex flex-col justify-between gap-1.5"
                    style={{ backgroundColor: card.bg, borderColor: card.border }}
                  >
                    <div>
                      <div className={`flex items-center justify-between gap-1.5 text-xs font-black ${card.titleColor} mb-1`}>
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${card.dot}`}></span>
                          <span>{card.badge}</span>
                        </span>
                        <span className="text-[10px] opacity-80 font-semibold">{card.sub}</span>
                      </div>
                      <p className="text-xs text-secondary leading-relaxed m-0">
                        <MathText text={card.text} />
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {versionFocus.hotKeywords && (
                <div
                  className="p-3 rounded-xl border text-xs text-secondary flex items-center gap-2 flex-wrap"
                  style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-light)' }}
                >
                  <span className="font-bold text-primary flex items-center gap-1">
                    <Compass size={13} className="text-indigo-500" />
                    <span>段考＆統測高頻關鍵字：</span>
                  </span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    <MathText text={versionFocus.hotKeywords} />
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Tab: Highlights */}
          {activeTab === 'highlights' && (
            <div className="space-y-3.5 animate-fade-in">
              <div className="text-xs text-secondary font-medium">
                本單元段考必拿基本分與統測頂標核心知識提煉：
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {unitHighlights.map((h, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border flex flex-col justify-between"
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.05)',
                      borderColor: 'rgba(245, 158, 11, 0.26)'
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full">
                          核心亮點 0{idx + 1}
                        </span>
                        <span className="text-[10px] font-bold text-secondary">
                          {h.examWeight || '段考高頻 ★★★★★'}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-primary mb-1.5">
                        <MathText text={h.point} />
                      </h4>
                      <p className="text-xs text-secondary leading-relaxed m-0">
                        <MathText text={h.detail} />
                      </p>
                    </div>

                    {h.trapAlert && (
                      <div className="mt-3 pt-2 border-t border-amber-200 dark:border-amber-800/40 text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                        <AlertTriangle size={11} />
                        <span><MathText text={h.trapAlert} /></span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Unit-Specific Pitfalls */}
          {activeTab === 'pitfalls' && (
            <div className="space-y-3 animate-fade-in">
              <div className="text-xs text-secondary font-medium">
                針對「{unitTitle}」專門整理的考場真實易錯陷阱與逆向檢查法：
              </div>
              <div className={`grid grid-cols-1 ${synthesizedPitfalls.length >= 4 ? 'sm:grid-cols-2' : 'md:grid-cols-3'} gap-3`}>
                {synthesizedPitfalls.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border flex flex-col justify-between"
                    style={{
                      backgroundColor: 'rgba(244, 63, 94, 0.04)',
                      borderColor: 'rgba(244, 63, 94, 0.22)'
                    }}
                  >
                    <div>
                      <div className="flex items-start gap-1.5 text-xs font-extrabold text-rose-600 dark:text-rose-400 mb-1.5">
                        <span className="w-5 h-5 rounded-full bg-rose-500/15 flex items-center justify-center text-[11px] flex-shrink-0">
                          {idx + 1}
                        </span>
                        <span><MathText text={item.trap} /></span>
                      </div>
                      <p className="text-xs text-secondary mb-3 leading-relaxed">
                        <MathText text={item.desc} />
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-rose-200 dark:border-rose-900/50 text-xs font-bold text-primary flex items-start gap-1.5 shadow-sm">
                      <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span><MathText text={item.fix} /></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Key Formulas & Interactive Self-Checklist */}
          {activeTab === 'formulas' && (
            <div className="space-y-4 animate-fade-in">
              {examNote?.keyFormulas?.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-primary mb-2 flex items-center gap-1.5">
                    <Zap size={14} className="text-teal-600" />
                    <span>本單元黃金公式與核心法則卡：</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {examNote.keyFormulas.map((f, idx) => {
                      const formulaStr = /\\(?:text|frac|times|div|circ|quad|cdot|longrightarrow|rightarrow)\b/.test(f.formula || '') && !String(f.formula).includes('$')
                        ? `$${f.formula}$`
                        : f.formula;
                      return (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl border"
                          style={{ backgroundColor: 'rgba(13, 148, 136, 0.05)', borderColor: 'rgba(13, 148, 136, 0.25)' }}
                        >
                          <div className="text-xs font-extrabold text-teal-700 dark:text-teal-300 mb-1">
                            📐 {f.name}
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-primary mb-1.5 overflow-x-auto py-0.5">
                            <MathText text={formulaStr} />
                          </div>
                          {f.detail && (
                            <p className="text-[11px] text-secondary m-0 leading-relaxed">
                              <MathText text={f.detail} />
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {examNote?.selfChecklist?.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-primary mb-2 flex items-center justify-between flex-wrap gap-2">
                    <span>✅ 段考＆統測考前自我檢核表（點擊打勾確認學會）：</span>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      已完成 {checkedSelf.length} / {examNote.selfChecklist.length} 項
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {examNote.selfChecklist.map((item, idx) => {
                      const done = checkedSelf.includes(idx);
                      return (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => toggleSelfItem(idx)}
                          aria-pressed={done}
                          className={`text-left p-3 rounded-xl border text-xs transition-all flex items-start gap-2 min-h-[44px] ${
                            done
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-bold'
                              : 'bg-tertiary border-light text-secondary hover:border-emerald-400'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 mt-0.5 border ${done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400'}`}>
                            {done && <Check size={11} />}
                          </span>
                          <span><MathText text={item} /></span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab: Keyword Radar */}
          {activeTab === 'radar' && (
            <div className="space-y-3 animate-fade-in">
              <div className="text-xs text-secondary font-medium">
                考卷題幹出現下列訊號詞時，立刻啟動對應破題策略：
              </div>
              {bridgeData?.keywordRadar?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {bridgeData.keywordRadar.map((kw, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl border flex flex-col justify-between gap-2"
                      style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-light)' }}
                    >
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                        <span>🎯</span>
                        <span>題幹線索：<MathText text={kw.trigger} /></span>
                      </div>
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-xl border border-emerald-200 dark:border-emerald-800">
                        <Sparkles size={13} className="flex-shrink-0" />
                        <span>破題工具：<MathText text={kw.tool} /></span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-tertiary text-xs text-secondary">
                  💡 請搭配下方「108 課綱全版本對照與統測頂標攻略」表格進行關鍵詞定位。
                </div>
              )}
            </div>
          )}

          {/* Tab: Junior High & Top-Standard Bridge */}
          {activeTab === 'juniorHigh' && (
            <div className="space-y-3 animate-fade-in">
              {bridgeData?.coreMentalModel && (
                <div
                  className="p-4 rounded-2xl border"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderColor: 'rgba(59, 130, 246, 0.22)' }}
                >
                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-1 flex items-center gap-1.5">
                    <Target size={14} />
                    <span>本課核心心智模型（統測頂標思維）：</span>
                  </div>
                  <p className="text-xs sm:text-sm text-primary font-medium m-0 leading-relaxed">
                    <MathText text={bridgeData.coreMentalModel} />
                  </p>
                </div>
              )}

              {bridgeData?.prerequisite && (
                <div
                  className="p-3.5 rounded-2xl border"
                  style={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-light)' }}
                >
                  <div className="text-xs font-bold text-secondary mb-1">
                    ⬅️ 先備基礎回顧（三～五年級根基）：
                  </div>
                  <p className="text-xs text-secondary m-0 leading-relaxed">
                    <MathText text={bridgeData.prerequisite} />
                  </p>
                </div>
              )}

              <div
                className="p-4 rounded-2xl border"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.25)' }}
              >
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
                  <GraduationCap size={15} />
                  <span>國中七年級先修與新生學力統測銜接：</span>
                </div>
                <p className="text-xs sm:text-sm text-primary font-medium m-0 leading-relaxed">
                  <MathText text={bridgeData?.juniorHighBridge || '紮實掌握本單元核心觀念，無縫接軌國中七年級進階推理與應用。'} />
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LessonDeepStudyDossier;
