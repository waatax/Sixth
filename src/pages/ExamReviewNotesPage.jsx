import { useState, useMemo, useEffect } from 'react';
import ExamReviewPlanner from '../components/examNotes/ExamReviewPlanner';
import ExamReviewVideos from '../components/examNotes/ExamReviewVideos';
import ExamUnitReview from '../components/examNotes/ExamUnitReview';
import MathText from '../components/common/MathText';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import katex from 'katex';
import { coursesData } from '../data/courses';
import {
  getNotesBySubjectSemesterAndScope,
  getExamHandoutInfo,
  normalizeHighlightItem
} from '../data/examNotes';
import { getUnitDiagram } from '../data/examNotes/unitDiagrams';
import { getKnowledgePointsByUnit } from '../data/knowledgePoints';
import { getReviewStudy } from '../data/examNotes/reviewStudy';
import { scopeNotice } from '../data/examNotes/reviewCurriculum';

import KnowledgeMasteryModal from '../components/examNotes/KnowledgeMasteryModal';
import VisualKnowledgeHubModal from '../components/common/VisualKnowledgeHubModal';
import { 
  Printer, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Zap, 
  HelpCircle, 
  Download, 
  BookOpen, 
  FileText,
  Sparkles,
  ArrowLeft,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  FolderDown,
  Calendar,
  Target,
  Award,
  Compass,
  ZoomIn,
  X,
  Lightbulb
} from 'lucide-react';
import { playSound } from '../utils/soundEffects';
import './ExamReviewNotesPage.css';

// 安全渲染包含 KaTeX 行內數學式 $...$ 的字串
function renderMathText(text) {
  if (!text) return '';
  return text.replace(/\$([^$]+)\$/g, (match, formula) => {
    try {
      return katex.renderToString(formula, { throwOnError: false });
    } catch {
      return match;
    }
  });
}

// 判斷是否為實質 LaTeX 數學或科學公式
function isLaTeXMathFormula(str) {
  if (!str) return false;
  // 若包含中文字且未被 \text{} 包裹，則屬於純文字速記口訣/金句
  const chineseCount = (str.match(/[\u4e00-\u9fa5]/g) || []).length;
  if (chineseCount > 0 && !str.includes('\\text{')) {
    return false;
  }
  return /\\(frac|times|div|text|theta|circ|quad|implies|pm|approx|cdot|sqrt|neq|[a-zA-Z]+)|[\^_{}]/.test(str);
}

// 渲染獨立展示數學公式或名師口訣金句
function renderDisplayFormula(formula) {
  if (!formula) return '';
  if (isLaTeXMathFormula(formula)) {
    try {
      return katex.renderToString(formula, { displayMode: true, throwOnError: false });
    } catch {
      return `<div class="formula-text-fallback">${formula}</div>`;
    }
  }
  // 純文字速記口訣或名師金句
  return `<div class="formula-mnemonic-callout"><span class="mnemonic-quote-mark">“</span><span class="mnemonic-text">${formula}</span><span class="mnemonic-quote-mark">”</span></div>`;
}

// 渲染結構化段考練習題步驟解答教學
function renderStructuredWalkthroughExplanation(explanation) {
  if (!explanation) return '';
  const lines = explanation.split('\n');
  const elements = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('【') && trimmed.includes('】')) {
      elements.push(
        `<div class="walkthrough-exp-header">
          <span class="exp-header-icon">🎯</span>
          <span class="exp-header-text">${renderMathText(trimmed)}</span>
        </div>`
      );
    } else if (/^\d+\.\s*/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s*(.*)/);
      const stepNo = match ? match[1] : '';
      const stepContent = match ? match[2] : trimmed;
      elements.push(
        `<div class="walkthrough-step-item">
          <div class="step-badge">
            <span class="step-num">步驟 0${stepNo}</span>
          </div>
          <div class="step-content">
            ${renderMathText(stepContent)}
          </div>
        </div>`
      );
    } else if (/^[•\-*]\s*/.test(trimmed)) {
      const bulletContent = trimmed.replace(/^[•\-*]\s*/, '');
      elements.push(
        `<div class="walkthrough-bullet-item">
          <span class="bullet-tag">🔍 考點分析</span>
          <span class="bullet-content">${renderMathText(bulletContent)}</span>
        </div>`
      );
    } else if (/^故(正確答案|選)/.test(trimmed)) {
      elements.push(
        `<div class="walkthrough-verdict-banner">
          <span class="verdict-icon">🏆</span>
          <span class="verdict-text">${renderMathText(trimmed)}</span>
        </div>`
      );
    } else {
      elements.push(
        `<div class="walkthrough-normal-line">
          ${renderMathText(trimmed)}
        </div>`
      );
    }
  });

  return elements.join('');
}

// 計算單元自測掌握度與評級徽章
function getUnitMasteryInfo(note, checkedMap) {
  const list = note.selfChecklist || [];
  if (list.length === 0) {
    return { checked: 0, total: 0, percent: 100, level: 'gold', label: '奪冠滿分', icon: '🥇' };
  }
  let checked = 0;
  list.forEach((_, idx) => {
    if (checkedMap[`${note.unitId}_${idx}`]) checked++;
  });
  const percent = Math.round((checked / list.length) * 100);
  if (percent === 100) return { checked, total: list.length, percent, level: 'gold', label: '奪冠滿分', icon: '🥇' };
  if (percent >= 50) return { checked, total: list.length, percent, level: 'silver', label: '穩固精熟', icon: '🥈' };
  return { checked, total: list.length, percent, level: 'bronze', label: '初步理解', icon: '🥉' };
}

const ExamReviewNotesPage = () => {
  const { subjectId = 'math', semester = '6A', scope = 'all' } = useParams();
  const navigate = useNavigate();
  const { hash } = useLocation();

  const currentSubject = subjectId.toLowerCase();
  const currentSemester = semester.toUpperCase(); // '6A' or '6B'

  // 當前段考範圍: 'all' (全學期) | 'midterm' (期中考/第一次段考) | 'final' (期末考/畢業考)
  const examScope = scope.toLowerCase();

  // 若 URL 帶有 #note-xxx 錨點，自動平滑捲動至該單元卡片
  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
    return () => clearTimeout(timer);
  }, [hash, currentSubject, currentSemester, examScope]);
  const [searchQuery, setSearchQuery] = useState('');
  useEffect(() => {
    setSearchQuery('');
  }, [currentSubject, currentSemester, examScope]);
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [checkedItems, setCheckedItems] = useState({});
  const [isWideMode, setIsWideMode] = useState(() => {
    try {
      return localStorage.getItem('sixth_notes_wide_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [allSolutionsExpanded, setAllSolutionsExpanded] = useState(false);
  const [isMasteryModalOpen, setIsMasteryModalOpen] = useState(false);
  // 用戶練習題自測選答狀態: { [walkthroughKey]: optIdx }
  const [userAnswers, setUserAnswers] = useState({});
  // 考點圖解放大檢視模態框
  const [previewDiagram, setPreviewDiagram] = useState(null);
  // 全域視覺知識庫模態框目標單元 (null 為關閉)
  const [hubModalUnitId, setHubModalUnitId] = useState(null);
  const [hubModalKpId, setHubModalKpId] = useState(null);
  // 焦點衝刺模式: 'all' (全部) | 'kpoints' (微知識點圖卡) | 'highlights' (段考亮點) | 'versions' (三版本對照) | 'radar' (審題雷達) | 'formulas' (名師公式口訣) | 'pitfalls' (避雷陷阱) | 'walkthroughs' (練習題解析) | 'checklist' (自測清單)
  const [focusSection, setFocusSection] = useState('all');

  // 當前學科資訊
  const currentSubjectMeta = useMemo(() => {
    return coursesData.subjects.find(s => s.id === currentSubject) || coursesData.subjects[0];
  }, [currentSubject]);

  // 當前選定之段考講義資訊 (標題、描述、PDF檔名等)
  const handoutInfo = useMemo(() => {
    return getExamHandoutInfo(currentSubject, currentSemester, examScope);
  }, [currentSubject, currentSemester, examScope]);

  // 載入該學科、學期與段考範圍的單元筆記清單
  const notesList = useMemo(() => {
    return getNotesBySubjectSemesterAndScope(currentSubject, currentSemester, examScope);
  }, [currentSubject, currentSemester, examScope]);

  // 讀取 Checkbox 勾選狀態 (localStorage)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`sixth_exam_notes_chk_${currentSubject}_${currentSemester}`);
      if (saved) {
        setCheckedItems(JSON.parse(saved));
      } else {
        setCheckedItems({});
      }
    } catch {
      setCheckedItems({});
    }
  }, [currentSubject, currentSemester]);

  // 切換勾選狀態
  const toggleCheckItem = (unitId, idx) => {
    const key = `${unitId}_${idx}`;
    const next = { ...checkedItems, [key]: !checkedItems[key] };
    setCheckedItems(next);
    try {
      localStorage.setItem(`sixth_exam_notes_chk_${currentSubject}_${currentSemester}`, JSON.stringify(next));
    } catch {}
    playSound('pop');
  };

  // 練習題互動自測點選答題
  const handleSelectOption = (walkthroughKey, optIdx, isCorrect) => {
    setUserAnswers(prev => ({
      ...prev,
      [walkthroughKey]: optIdx
    }));
    if (isCorrect) {
      playSound('success');
      // 答對自動展開名師步驟詳解
      setRevealedSolutions(prev => ({ ...prev, [walkthroughKey]: true }));
    } else {
      playSound('pop');
    }
  };

  // 切換單一題目答案顯示
  const toggleRevealSolution = (walkthroughKey) => {
    setRevealedSolutions(prev => {
      const current = prev[walkthroughKey] !== undefined ? prev[walkthroughKey] : allSolutionsExpanded;
      return {
        ...prev,
        [walkthroughKey]: !current
      };
    });
    playSound('click');
  };

  // 切換全景廣角閱讀模式（最大可閱讀面積）
  const toggleWideMode = () => {
    setIsWideMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('sixth_notes_wide_mode', String(next));
      } catch {}
      playSound('pop');
      return next;
    });
  };

  // 一鍵展開／收合所有段考練習題詳解
  const toggleAllSolutions = () => {
    setAllSolutionsExpanded(prev => {
      const next = !prev;
      setRevealedSolutions({});
      playSound('click');
      return next;
    });
  };

  // 切換學科
  const handleSelectSubject = (newSub) => {
    navigate(`/exam-notes/${newSub}/${currentSemester}/${examScope}`);
    playSound('click');
  };

  // 切換學期
  const handleSelectSemester = (newSem) => {
    navigate(`/exam-notes/${currentSubject}/${newSem}/${examScope}`);
    playSound('click');
  };

  // 切換段考階段
  const handleSelectScope = (newScope) => {
    navigate(`/exam-notes/${currentSubject}/${currentSemester}/${newScope}`);
    playSound('click');
  };

  // 依據搜尋關鍵字過濾單元
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notesList;
    const q = searchQuery.trim().toLowerCase();
    return notesList.filter(note => {
      const matchTitle = note.title.toLowerCase().includes(q);
      const matchConcepts = note.coreConcepts.some(c => c.toLowerCase().includes(q));
      const matchFormulas = note.keyFormulas?.some(f => f.name.toLowerCase().includes(q) || f.formula.toLowerCase().includes(q));
      const matchPitfalls = note.examPitfalls?.some(p => p.toLowerCase().includes(q));
      if (matchTitle || matchConcepts || matchFormulas || matchPitfalls) return true;
      const study = getReviewStudy(note.unitId);
      const searchFields = [
        ...note.supplements,
        ...study.curriculum.flat(),
        ...study.points.flatMap(p => [p.title, p.definition]),
        ...study.groups.flatMap(g => [g.type, ...g.questions.flatMap(q => [q.type, q.stem])]),
      ];
      return searchFields.some(text => text.toLowerCase().includes(q));
    });
  }, [notesList, searchQuery]);

  // 已勾選自測項數目
  const totalCheckpointsInScope = useMemo(() => {
    return filteredNotes.reduce((acc, note) => acc + (note.selfChecklist?.length || 0), 0);
  }, [filteredNotes]);

  const checkedCountInScope = useMemo(() => {
    let count = 0;
    filteredNotes.forEach(note => {
      note.selfChecklist?.forEach((_, idx) => {
        if (checkedItems[`${note.unitId}_${idx}`]) count++;
      });
    });
    return count;
  }, [filteredNotes, checkedItems]);

  const progressPercent = totalCheckpointsInScope > 0 
    ? Math.round((checkedCountInScope / totalCheckpointsInScope) * 100) 
    : 0;

  return (
    <div className={`exam-notes-page animate-fade-in ${isWideMode ? 'wide-reading-mode' : ''}`}>
      {/* 🖨️ 僅在 A4 列印或另存 PDF 時呈現之專業講義抬頭 */}
      <div className="print-only-header">
        <div className="print-header-title">
          🎓 最強小六 108 課綱 【{handoutInfo.scopeName}】考前重點筆記總複習講義
        </div>
        <div className="print-header-subtitle">
          科目：{currentSubjectMeta.name} ｜ 學期：{handoutInfo.semesterLabel} ｜ 範圍單元：共 {notesList.length} 個單元 ｜ 共同概念整理・各版本冊次請核對
        </div>
        <div className="print-header-fields">
          <span>學校：____________________</span>
          <span>班級：六年______班</span>
          <span>座號：______</span>
          <span>姓名：____________</span>
          <span>複習得分：______ 分</span>
        </div>
      </div>

      {/* 網頁端英雄說明橫幅 */}
      <div className="notes-hero-banner">
        <div className="flex items-center gap-2 mb-2">
          <Link to="/" className="text-xs text-secondary hover:text-primary flex items-center gap-1">
            <ArrowLeft size={13} /> 返回 Sixth 主頁
          </Link>
          <span className="text-xs text-tertiary">/</span>
          <span className="text-xs text-secondary font-bold">教科書考前筆記大複習</span>
          <span className="text-xs text-tertiary">/</span>
          <span className="text-xs text-primary font-bold">{handoutInfo.scopeName}</span>
        </div>

        <div className="notes-hero-badge">
          <Sparkles size={14} />
          <span>{handoutInfo.badgeText}・全 64 單元深度教研整合</span>
        </div>

        <h1 className="notes-hero-title">
          {currentSubjectMeta.emoji} {currentSubjectMeta.name}・{handoutInfo.semesterLabel}【{handoutInfo.scopeName}】
        </h1>

        <p className="notes-hero-desc">
          {handoutInfo.description} {scopeNotice}
        </p>
      </div>

      <ExamReviewPlanner notes={notesList} info={handoutInfo} />
      {/* 控制工具列：學期切換、段考範圍選擇、學科切換、搜尋與 PDF 下載 */}
      <div className="notes-controls-bar">
        {/* 1. 學期切換與 PDF / 列印操作按鈕群 */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* 學期 Tabs */}
          <div className="semester-tabs-group">
            <button
              className={`semester-tab-btn ${currentSemester === '6A' ? 'active' : ''}`}
              onClick={() => handleSelectSemester('6A')}
            >
              <BookOpen size={16} />
              <span>📘 六年級上學期 (6上)</span>
            </button>
            <button
              className={`semester-tab-btn ${currentSemester === '6B' ? 'active' : ''}`}
              onClick={() => handleSelectSemester('6B')}
            >
              <Zap size={16} />
              <span>📙 六年級下學期 (6下)</span>
            </button>
          </div>

          {/* 右側操作按鈕群：直接下載實體 PDF、列印轉存、離線 HTML */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* 📥 直接下載真實 PDF 檔案按鈕 */}
            <a
              href={handoutInfo.pdfUrl}
              download={handoutInfo.pdfFileName}
              className="btn-download-pdf"
              title={`下載 ${handoutInfo.fullTitle} (PDF 檔案)`}
              onClick={() => playSound('chest_open')}
            >
              <Download size={16} />
              <span>下載 A4 PDF</span>
            </a>

            {/* 🖨️ 瀏覽器 A4 向量列印 / 另存為 PDF */}
            <a
              className="btn-print-action"
              href={handoutInfo.htmlUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Printer size={16} />
              <span>開啟 A4 列印版</span>
            </a>

            {/* 📁 單檔離線 HTML 匯出 */}
            <a
              className="btn-offline-html"
              href={handoutInfo.htmlUrl}
              download={handoutInfo.htmlFileName}
            >
              <FolderDown size={14} />
              <span>下載離線 HTML</span>
            </a>
          </div>
        </div>

        {/* 2. 🎯 段考範圍切換按鈕組 (期中考 / 期末考 / 畢業考 / 全學期) */}
        <div className="exam-scopes-group">
          <div className="exam-scope-label">
            <Calendar size={15} style={{ color: 'var(--accent-primary)' }} />
            <span>選擇段考複習階段：</span>
          </div>
          <button
            className={`exam-scope-btn ${examScope === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectScope('all')}
          >
            🌟 全學期大滿貫 (全部單元)
          </button>
          <button
            className={`exam-scope-btn ${examScope === 'midterm' ? 'active' : ''}`}
            onClick={() => handleSelectScope('midterm')}
          >
            🎯 期中考重點講義 (第1次段考)
          </button>
          <button
            className={`exam-scope-btn ${examScope === 'final' ? 'active' : ''}`}
            onClick={() => handleSelectScope('final')}
          >
            {currentSemester === '6A' ? '🏆 期末考衝刺講義 (第2次段考)' : '🎓 畢業考衝刺講義 (畢業考／先修)'}
          </button>
        </div>

        {/* 3. 8 大學科選擇 Pills */}
        <div className="subjects-pills-row">
          {coursesData.subjects.map(sub => (
            <button
              key={sub.id}
              className={`subject-pill-btn ${currentSubject === sub.id ? 'active' : ''}`}
              onClick={() => handleSelectSubject(sub.id)}
              style={currentSubject === sub.id ? { 
                borderColor: sub.color, 
                backgroundColor: `${sub.color}15`, 
                color: sub.color 
              } : {}}
            >
              <span>{sub.emoji}</span>
              <span>{sub.shortName}</span>
            </button>
          ))}
        </div>

        {/* 4. 搜尋、廣角閱讀模式、一鍵解析與自測進度 */}
        <div className="notes-actions-row">
          <div className="notes-search-wrapper">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary" />
            <input
              type="text"
              className="notes-search-input"
              placeholder="搜尋知識點、課綱代碼或題型"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* 閱讀面積與速讀工具按鈕群 */}
          <div className="reading-tools-group">
            <button
              className="btn-mastery-modal-trigger"
              onClick={() => {
                setIsMasteryModalOpen(true);
                playSound('pop');
              }}
              title="開啟 108 課綱全 64 單元知識點掌握度總體檢與精熟儀表板"
            >
              <Award size={15} style={{ color: '#f59e0b' }} />
              <span>🎓 64單元掌握度總體檢</span>
            </button>

            <button
              className={`btn-reading-tool ${isWideMode ? 'active' : ''}`}
              onClick={toggleWideMode}
              title={isWideMode ? '切換為標準雙欄導航模式' : '切換為廣角極致閱讀模式（最大可閱讀面積）'}
            >
              {isWideMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              <span>{isWideMode ? '標準欄寬' : '廣角極限閱讀'}</span>
            </button>

            <button
              className={`btn-reading-tool ${allSolutionsExpanded ? 'active' : ''}`}
              onClick={toggleAllSolutions}
              title={allSolutionsExpanded ? '收合所有題目之名師詳解（切換為自我檢核模式）' : '一鍵展開所有歷年段考練習題步驟解析（快速考前衝刺）'}
            >
              {allSolutionsExpanded ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{allSolutionsExpanded ? '收合全部解析' : '一鍵全開解析'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-secondary flex-wrap">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 size={15} style={{ color: 'var(--accent-success)' }} />
              <span>考前自測進度：{checkedCountInScope} / {totalCheckpointsInScope} 考點 ({progressPercent}%)</span>
            </div>
            <div style={{ width: '100px', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--accent-success)', transition: 'width 0.3s' }}></div>
            </div>
          </div>
        </div>

        {/* 5. 🎯 考前衝刺焦點篩選器 (快速鎖定學習目標) */}
        <div className="focus-modes-row">
          <div className="focus-modes-label">
            <Compass size={15} style={{ color: 'var(--accent-primary)' }} />
            <span>焦點衝刺導覽：</span>
          </div>
          <div className="focus-pills-list">
            {[
              { id: 'all', label: '🌟 完整全覽精讀', tag: null },
              { id: 'kpoints', label: '💡 明確微知識點圖鑑', tag: '圖解' },
              { id: 'highlights', label: '💡 三大段考知識亮點', tag: '精華' },
              { id: 'radar', label: '🔍 審題關鍵字雷達', tag: '破題' },
              { id: 'versions', label: '📚 版本學習建議（待核對）', tag: '對齊' },
              { id: 'rescue', label: '⏱️ 5秒瞬解急救卡', tag: '口訣' },
              { id: 'formulas', label: '⚡ 名師公式口訣', tag: '速解' },
              { id: 'pitfalls', label: '⚠️ 歷屆避雷陷阱', tag: '防錯' },
              { id: 'walkthroughs', label: '📝 分題型練習', tag: '實戰' },
              { id: 'checklist', label: '📋 考前自測檢核', tag: '自評' }
            ].map(f => (
              <button
                key={f.id}
                className={`focus-pill-btn ${focusSection === f.id ? 'active' : ''}`}
                onClick={() => {
                  setFocusSection(f.id);
                  playSound('click');
                }}
              >
                <span>{f.label}</span>
                {f.tag && <span className="focus-pill-tag">{f.tag}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 當前段考範圍高亮總覽卡 */}
      <div className="handout-scope-banner">
        <div className="handout-scope-info">
          <div className="handout-scope-title">
            <span>📋 當前複習範圍：{handoutInfo.fullTitle}</span>
            <span className="badge badge-accent text-xs font-bold">{handoutInfo.badgeText}</span>
          </div>
          <p className="handout-scope-desc">
            涵蓋 <strong>{notesList.length}</strong> 個核心單元 ｜ 包含 <strong>{notesList.reduce((acc, n) => acc + (n.pastExamWalkthroughs?.length || 0), 0)}</strong> 道各校歷年段考精選練習題 ｜ <strong>{notesList.reduce((acc, n) => acc + (n.keyFormulas?.length || 0), 0)}</strong> 條名師秒解口訣
          </p>
        </div>
      </div>

      {/* PDF 轉存下載操作提示卡 */}
      <div className="pdf-guide-tipbox">
        <Download size={20} style={{ color: 'var(--accent-success)', flexShrink: 0 }} />
        <div>
          <strong>💡 如何獲取 PDF 講義檔案？</strong>
          點擊上方「<strong>📥 下載專屬 PDF 講義 (PDF 檔案)</strong>」即可直接將預先排版好的實體 PDF 檔案下載至您的裝置；亦可點擊「<strong>🖨️ 瀏覽器列印 / 另存 PDF</strong>」使用瀏覽器原生 A4 向量排版輸出！
        </div>
      </div>

      {/* 主體雙欄排版：左側浮動目錄 (TOC) + 右側筆記卡片清單 */}
      <ExamReviewVideos subject={currentSubject} semester={currentSemester} scope={examScope}
        subjectName={currentSubjectMeta.shortName} />

      <div className="notes-main-layout">
        {/* 左側浮動目錄 (TOC) */}
        <aside className="notes-toc-sidebar">
          <div className="toc-header">
            <FileText size={16} />
            <span>章節考點快速導航</span>
          </div>
          <ul className="toc-list">
            {notesList.map(note => (
              <li key={note.unitId}>
                <a href={`#note-${note.unitId}`} className="toc-item-link">
                  {note.title.split('：')[1] || note.title}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-3 border-t border-light text-xs text-tertiary">
            範圍共 {notesList.length} 個單元重點
          </div>
        </aside>

        {/* 右側筆記內容卡片清單 */}
        <main className="notes-content-container">
          {filteredNotes.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-secondary mb-2">沒有找到符合「{searchQuery}」的筆記內容。</p>
              <button className="btn-outline text-xs mt-2" onClick={() => setSearchQuery('')}>
                清除搜尋關鍵字
              </button>
            </div>
          ) : (
            filteredNotes.map(note => {
              const unitDiagram = getUnitDiagram(note.unitId);
              const unitMastery = getUnitMasteryInfo(note, checkedItems);

              return (
                <section key={note.unitId} id={`note-${note.unitId}`} className="unit-note-card">
                  {/* 單元標頭 */}
                  <div className="unit-note-header">
                    <div className="unit-header-top">
                      <div className="unit-badges-row">
                        <span 
                          className="badge font-bold" 
                          style={{ 
                            backgroundColor: `${currentSubjectMeta.color}15`, 
                            color: currentSubjectMeta.color,
                            borderColor: `${currentSubjectMeta.color}30` 
                          }}
                        >
                          {currentSubjectMeta.name}
                        </span>
                        <span className="badge badge-accent font-bold">
                          {note.examScopeLabel || note.term}
                        </span>
                        <span className="badge badge-secondary text-xs">
                          共同概念整理・版本冊次待核對
                        </span>
                      </div>

                      {/* 單元掌握度評級徽章 */}
                      <div 
                        className={`unit-mastery-stamp level-${unitMastery.level}`} 
                        title={`單元自測進度 ${unitMastery.checked}/${unitMastery.total} (${unitMastery.percent}%)`}
                      >
                        <span className="stamp-icon">{unitMastery.icon}</span>
                        <span className="stamp-label">{unitMastery.label}</span>
                        <span className="stamp-progress">{unitMastery.percent}%</span>
                      </div>
                    </div>

                    <h2 className="unit-note-title">
                      {note.title}
                    </h2>

                    {/* 單元教學導向標籤：溫故知新與核心能力指標 */}
                    {(note.priorConcept || note.masterySkill) && (
                      <div className="unit-pedagogy-row">
                        {note.priorConcept && (
                          <span className="pedagogy-pill prior" title="先備觀念橋樑（溫故知新）">
                            <Target size={13} />
                            <span><strong>溫故知新：</strong>{note.priorConcept}</span>
                          </span>
                        )}
                        {note.masterySkill && (
                          <span className="pedagogy-pill skill" title="本單元核心能力指標">
                            <Award size={13} />
                            <span><strong>能力指標：</strong>{note.masterySkill}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* 🧠 本單元核心心智模型與直觀生活比喻 */}
                    {(focusSection === 'all' || focusSection === 'highlights') && note.coreMentalModel && (
                      <div className="mental-model-callout">
                        <div className="mental-model-badge">
                          <Sparkles size={12} />
                          <span>🧠 最重要的想法</span>
                        </div>
                        <div className="mental-model-content">
                          <strong>直觀建構：</strong>{note.coreMentalModel}
                        </div>
                      </div>
                    )}
                  </div>

                  {['all', 'kpoints', 'walkthroughs'].includes(focusSection) && (
                    <ExamUnitReview
                      key={note.unitId}
                      unitId={note.unitId}
                      lessonRoute={`/lesson/${note.unitId}`}
                      focus={focusSection === 'walkthroughs' ? 'practice' : focusSection === 'kpoints' ? 'knowledge' : 'all'}
                    />
                  )}

                  {/* 💡 108 課綱明確微知識點與純向量 Infographics 圖卡 */}
                  {(focusSection === 'all' || focusSection === 'kpoints') && (
                    <div className="unit-kpoints-section mb-4 p-4 rounded-2xl bg-gradient-to-r from-blue-50/80 via-emerald-50/50 to-indigo-50/60 dark:from-slate-900/80 dark:to-slate-800/80 border border-blue-200/60 dark:border-slate-700/80">
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
                            <Lightbulb size={17} />
                          </span>
                          <div>
                            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
                              <span>108 課綱明確微知識點與專屬向量圖卡</span>
                              <span className="badge badge-accent text-[10px] font-bold">考點解碼</span>
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              明確定義、核心公式算理、防雷避坑與生活實用性
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => { setHubModalUnitId(note.unitId); playSound('click'); }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-xs"
                        >
                          <ZoomIn size={13} />
                          <span>展開本單元全景圖鑑</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {getKnowledgePointsByUnit(note.unitId).map((kp, kpIdx) => {
                          return (
                            <div 
                              key={kp.id || kpIdx} 
                              className="p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1.5">
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                                    0{kpIdx + 1} {kp.category.split('・')[1] || kp.category}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    {kp.id}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-1 leading-snug">
                                  {kp.title}
                                </h4>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed mb-2 font-sans">
                                  {kp.definition}
                                </p>
                              </div>

                              <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-1">
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 truncate max-w-[130px]">
                                  {kp.practicalUtility.replace('【生活實用】', '🌍 ')}
                                </span>
                                <button
                                  onClick={() => { 
                                    setHubModalUnitId(note.unitId); 
                                    setHubModalKpId(kp.id); 
                                    playSound('pop'); 
                                  }}
                                  className="text-[11px] text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-0.5"
                                >
                                  查看圖卡 ➔
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 💡 三大段考核心知識亮點 (High-Yield Highlights) */}
                  {(focusSection === 'all' || focusSection === 'highlights') && note.highlights && note.highlights.length > 0 && (
                    <div className="unit-highlights-banner">
                      <div className="highlights-banner-header">
                        <div className="highlights-badge">
                          <Sparkles size={13} />
                          <span>三大段考知識亮點</span>
                        </div>
                        <span className="highlights-banner-subtitle">名師嚴選・高頻必考精華</span>
                      </div>
                      <div className="highlights-grid">
                        {note.highlights.map((h, hIdx) => {
                          const normH = typeof h === 'object' && h.point ? h : normalizeHighlightItem(h, hIdx);
                          return (
                            <div key={hIdx} className="highlight-grid-card">
                              <div className="highlight-card-header">
                                <div className="flex items-center justify-between gap-1 mb-1">
                                  <span className="highlight-num">亮點 0{hIdx + 1}</span>
                                  <span className="highlight-weight-tag">{normH.examWeight || '段考必考 ★★★★★'}</span>
                                </div>
                                <h4 
                                  className="highlight-card-title"
                                  dangerouslySetInnerHTML={{ __html: renderMathText(normH.point) }}
                                />
                              </div>
                              <div 
                                className="highlight-card-desc"
                                dangerouslySetInnerHTML={{ __html: renderMathText(normH.detail) }}
                              />
                              {normH.trapAlert && (
                                <div className="highlight-trap-pill">
                                  <AlertTriangle size={11} />
                                  <span>{normH.trapAlert}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 🔍 審題關鍵字破題雷達速查表 (Keyword Radar Table) */}
                  {(focusSection === 'all' || focusSection === 'radar' || focusSection === 'rescue' || focusSection === 'formulas') && note.keywordRadar && note.keywordRadar.length > 0 && (
                    <div className="keyword-radar-section">
                      <div className="keyword-radar-header">
                        <div className="keyword-radar-badge">
                          <Compass size={13} />
                          <span>🔍 審題關鍵字破題雷達速查表</span>
                        </div>
                        <span className="keyword-radar-subtitle">
                          直擊段考題幹特徵 ➔ 快速鎖定秒殺破題工具
                        </span>
                      </div>
                      <div className="keyword-radar-table-wrapper">
                        <table className="keyword-radar-table">
                          <thead>
                            <tr>
                              <th style={{ width: '50%' }}>🎯 題幹高頻特徵與題型關鍵字</th>
                              <th style={{ width: '50%' }}>🛠️ 名師秒殺破題工具與解題大招</th>
                            </tr>
                          </thead>
                          <tbody>
                            {note.keywordRadar.map((kr, krIdx) => (
                              <tr key={krIdx}>
                                <td className="radar-trigger-cell">
                                  <span className="radar-trigger-tag">題幹關鍵字</span>
                                  <span className="radar-trigger-text">{kr.trigger}</span>
                                </td>
                                <td className="radar-tool-cell">
                                  <span className="radar-tool-icon">⚡</span>
                                  <span className="radar-tool-text">{kr.tool}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* 📚 108 課綱三大版本（康軒・翰林・南一）段考測驗特色雷達 */}
                  {(focusSection === 'all' || focusSection === 'versions') && note.versionFocus && (
                    <div className="unit-versions-section">
                      <div className="versions-section-header">
                        <div className="versions-badge">
                          <BookOpen size={13} />
                          <span>108 課綱三版本段考測驗焦點比對</span>
                        </div>
                        <span className="versions-section-subtitle">
                          康軒 × 翰林 × 南一 命題風格與特色題型透視
                        </span>
                      </div>
                      <div className="version-comparison-deck">
                        <div className="version-card version-card-kh">
                          <div className="version-card-tag">
                            <span className="version-dot"></span>
                            <span>🟢 康軒版 (Kang Hsuan)</span>
                          </div>
                          <p className="version-card-text"><MathText text={note.versionFocus.kangHsuan} /></p>
                        </div>

                        <div className="version-card version-card-hl">
                          <div className="version-card-tag">
                            <span className="version-dot"></span>
                            <span>🔵 翰林版 (Han Lin)</span>
                          </div>
                          <p className="version-card-text"><MathText text={note.versionFocus.hanLin} /></p>
                        </div>

                        <div className="version-card version-card-ni">
                          <div className="version-card-tag">
                            <span className="version-dot"></span>
                            <span>🟣 南一版 (Nan I)</span>
                          </div>
                          <p className="version-card-text"><MathText text={note.versionFocus.nanI} /></p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ⏱️ 考前 5 秒瞬解速記急救卡 */}
                  {(focusSection === 'all' || focusSection === 'rescue' || focusSection === 'formulas') && (note.quickRescue || note.hotKeywords) && (
                    <div className="quick-rescue-card">
                      <div className="quick-rescue-header">
                        <div className="quick-rescue-badge">
                          <Zap size={13} />
                          <span>考前 5 秒瞬解速記口訣</span>
                        </div>
                        {note.hotKeywords && (
                          <div className="hot-keywords-wrap">
                            <Search size={12} className="text-tertiary" />
                            <span className="text-xs text-secondary">
                              <strong>審題雷達：</strong>{note.hotKeywords}
                            </span>
                          </div>
                        )}
                      </div>
                      <div 
                        className="quick-rescue-body"
                        dangerouslySetInnerHTML={{ __html: renderMathText(`“${note.quickRescue}”`) }}
                      />
                    </div>
                  )}

                  {/* 核心雙欄緊湊排版 (左欄觀念與大招，右欄考點向量圖解與防雷陷阱) */}
                  {(focusSection === 'all' || (focusSection === 'highlights' && unitDiagram) || (focusSection === 'formulas' && note.keyFormulas?.length > 0) || (focusSection === 'pitfalls' && note.examPitfalls?.length > 0)) && (
                    <div className={`unit-dual-grid ${focusSection !== 'all' ? 'focus-single-col' : ''}`}>
                      {/* 左欄：課綱觀念突破 ＋ 名師必背公式 */}
                      {(focusSection === 'all' || focusSection === 'formulas') && (
                        <div className="unit-grid-left">
                          {/* 1. 📖 課綱核心觀念突破 */}
                          {focusSection === 'all' && (
                            <div className="note-section-block">
                              <h3 className="note-section-title">
                                <BookOpen size={17} style={{ color: 'var(--accent-primary)' }} />
                                <span>📖 課綱核心觀念突破</span>
                              </h3>
                              <div className="core-concepts-list">
                                {note.coreConcepts.map((concept, idx) => (
                                  <div 
                                    key={idx} 
                                    className="core-concept-item"
                                    dangerouslySetInnerHTML={{ __html: renderMathText(concept) }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          {focusSection === 'all' && note.supplements?.length > 0 && (
                            <div className="note-section-block">
                              <h3 className="note-section-title">
                                <BookOpen size={17} style={{ color: 'var(--accent-primary)' }} />
                                <span>📚 必備知識補充（依題目逐題回推）</span>
                              </h3>
                              <div className="core-concepts-list">
                                {note.supplements.map((item, idx) => (
                                  <div key={idx} className="core-concept-item" dangerouslySetInnerHTML={{ __html: renderMathText(item) }} />
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 2. ⚡ 名師公式・解題大招・速記口訣 */}
                          {note.keyFormulas && note.keyFormulas.length > 0 && (
                            <div className="note-section-block">
                              <h3 className="note-section-title">
                                <Zap size={17} style={{ color: '#d97706' }} />
                                <span>⚡ 名師必背公式・速解大招與口訣</span>
                              </h3>
                              <div className="formulas-grid">
                                {note.keyFormulas.map((f, idx) => (
                                  <div key={idx} className="formula-card">
                                    <div className="formula-name">
                                      <Sparkles size={13} />
                                      <span>{f.name}</span>
                                    </div>
                                    <div 
                                      className="formula-body"
                                      dangerouslySetInnerHTML={{ __html: renderDisplayFormula(f.formula) }}
                                    />
                                    {f.detail && (
                                      <div className="formula-detail">
                                        💡 <strong>解題應用：</strong><MathText text={f.detail} />
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 右欄：考點向量視覺圖解 ＋ 歷屆高頻避雷指南 */}
                      {(focusSection === 'all' || focusSection === 'highlights' || focusSection === 'pitfalls') && (
                        <div className="unit-grid-right">
                          {/* 考點向量視覺圖解展示卡 */}
                          {(focusSection === 'all' || focusSection === 'highlights') && unitDiagram && (
                            <div className="note-section-block unit-diagram-block">
                              <div className="unit-diagram-card">
                                <div className="unit-diagram-header">
                                  <div className="unit-diagram-badge">
                                    <Sparkles size={12} />
                                    <span>考點視覺圖解・直擊核心</span>
                                  </div>
                                  <button
                                    type="button"
                                    className="btn-diagram-zoom no-print"
                                    title="點擊放大檢視考點高清向量圖"
                                    onClick={() => {
                                      setPreviewDiagram(unitDiagram);
                                      playSound('pop');
                                    }}
                                  >
                                    <ZoomIn size={12} />
                                    <span>放大檢視</span>
                                  </button>
                                  <h4 className="unit-diagram-title">{unitDiagram.title}</h4>
                                </div>
                                <div 
                                  className="unit-diagram-svg-container"
                                  title="點擊放大檢視高清向量圖表"
                                  onClick={() => {
                                    setPreviewDiagram(unitDiagram);
                                    playSound('pop');
                                  }}
                                  dangerouslySetInnerHTML={{ __html: unitDiagram.svg }}
                                />
                                {unitDiagram.subtitle && (
                                  <div className="unit-diagram-subtitle">
                                    💡 {unitDiagram.subtitle}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* 3. ⚠️ 歷屆名校高頻常考易錯陷阱（防雷指引） */}
                          {(focusSection === 'all' || focusSection === 'pitfalls') && note.examPitfalls && note.examPitfalls.length > 0 && (
                            <div className="note-section-block">
                              <h3 className="note-section-title" style={{ color: 'var(--accent-error)' }}>
                                <AlertTriangle size={17} />
                                <span>⚠️ 段考常見易錯陷阱（避雷指南）</span>
                              </h3>
                              <div className="pitfalls-box">
                                {note.examPitfalls.map((pitfall, idx) => (
                                  <div 
                                    key={idx} 
                                    className="pitfall-item"
                                    dangerouslySetInnerHTML={{ __html: renderMathText(pitfall) }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 4. 📝 各校歷年段考/畢業考經典練習題實戰 */}
                  {(focusSection === 'all' || focusSection === 'walkthroughs') && note.pastExamWalkthroughs && note.pastExamWalkthroughs.length > 0 && (
                    <div className="note-section-block unit-full-section">
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                        <h3 className="note-section-title" style={{ margin: 0 }}>
                          <HelpCircle size={18} style={{ color: 'var(--accent-success)' }} />
                          <span>四選一加練與詳解</span>
                        </h3>
                        <span className="text-xs text-secondary font-bold">
                          點選選項可即時自測 ｜ 附名師步驟推導與解析
                        </span>
                      </div>

                      <div className="walkthroughs-list">
                        {note.pastExamWalkthroughs.map((walk, idx) => {
                          const walkthroughKey = `${note.unitId}_walk_${idx}`;
                          const isRevealed = revealedSolutions[walkthroughKey] !== undefined 
                            ? revealedSolutions[walkthroughKey] 
                            : allSolutionsExpanded;
                          const userAnswer = userAnswers[walkthroughKey];

                          return (
                            <div key={idx} className="walkthrough-box">
                              <div className="flex items-center justify-between mb-2">
                                <span className="walkthrough-source">
                                  🏛️ 本站練習題・來源待核實
                                </span>
                                <span className="badge badge-secondary text-xs">
                                  範例 0{idx + 1}
                                </span>
                              </div>

                              <div 
                                className="walkthrough-question"
                                dangerouslySetInnerHTML={{ __html: renderMathText(walk.question) }}
                              />

                              <div className="walkthrough-options">
                                {walk.options.map((opt, optIdx) => {
                                  const isSelected = userAnswer === optIdx;
                                  const isCorrect = optIdx === walk.answerIndex;
                                  const hasAnswered = userAnswer !== undefined;
                                  const showCheck = isRevealed || hasAnswered;

                                  let btnClass = 'walkthrough-option-btn';
                                  if (showCheck && isCorrect) {
                                    btnClass += ' correct-option';
                                  } else if (showCheck && isSelected && !isCorrect) {
                                    btnClass += ' wrong-option';
                                  } else if (isSelected) {
                                    btnClass += ' selected-option';
                                  }

                                  return (
                                    <button 
                                      key={optIdx} 
                                      type="button"
                                      className={btnClass}
                                      onClick={() => handleSelectOption(walkthroughKey, optIdx, isCorrect)}
                                    >
                                      <span className="opt-letter">{['A', 'B', 'C', 'D'][optIdx]}</span>
                                      <span 
                                        className="opt-text"
                                        dangerouslySetInnerHTML={{ __html: renderMathText(opt.replace(/^[A-D]\.\s*/, '')) }}
                                      />
                                      {showCheck && isCorrect && (
                                        <span className="opt-feedback correct">✓ 正解</span>
                                      )}
                                      {showCheck && isSelected && !isCorrect && (
                                        <span className="opt-feedback wrong">✗ 需訂正</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* 網頁上提供展開查看按鈕，列印時預設全部展開 */}
                              <div className="flex justify-between items-center mb-3 no-print">
                                <button
                                  type="button"
                                  className="btn-outline text-xs flex items-center gap-1.5 py-1 px-3"
                                  onClick={() => toggleRevealSolution(walkthroughKey)}
                                >
                                  <Eye size={14} />
                                  <span>{isRevealed ? '隱藏名師教學詳解' : '查看名師步驟級教學詳解與正解'}</span>
                                </button>
                                <span className="text-xs text-tertiary">
                                  （列印或匯出講義時將自動包含完整教學詳解）
                                </span>
                              </div>

                              <div 
                                className={`walkthrough-explanation ${!isRevealed ? 'print-only' : ''}`}
                              >
                                <div className="font-bold mb-2 flex items-center gap-2" style={{ color: 'var(--accent-success)' }}>
                                  <span>✅ 正確解答：選項 {['A', 'B', 'C', 'D'][walk.answerIndex]}</span>
                                </div>
                                <div 
                                  className="walkthrough-structured-explanation"
                                  dangerouslySetInnerHTML={{ __html: renderStructuredWalkthroughExplanation(walk.explanation) }} 
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 5. 🌉 融會貫通：國中先修橋樑與日常生活素養應用 */}
                  {focusSection === 'all' && (note.juniorHighBridge || note.lifeApplication) && (
                    <div className="bridge-connections-deck">
                      {note.juniorHighBridge && (
                        <div className="bridge-card bridge-junior-high">
                          <div className="bridge-tag">
                            <Award size={13} />
                            <span>🎓 國中先修橋樑（七年級銜接突破）</span>
                          </div>
                          <p className="bridge-text">{note.juniorHighBridge}</p>
                        </div>
                      )}
                      {note.lifeApplication && (
                        <div className="bridge-card bridge-life">
                          <div className="bridge-tag">
                            <Compass size={13} />
                            <span>🌍 108 課綱日常生活素養應用</span>
                          </div>
                          <p className="bridge-text">{note.lifeApplication}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 5. 📋 考前自測檢核清單 (多欄膠囊排列，緊湊省空間) */}
                  {(focusSection === 'all' || focusSection === 'checklist') && note.selfChecklist && note.selfChecklist.length > 0 && (
                    <div className="note-section-block unit-full-section">
                      <h3 className="note-section-title">
                        <CheckCircle2 size={18} style={{ color: 'var(--accent-primary)' }} />
                        <span>📋 考前 10 分鐘必會檢核清單 (Self-Checklist)</span>
                      </h3>
                      <div className="checklist-container compact-grid">
                        {note.selfChecklist.map((item, idx) => {
                          const isChecked = !!checkedItems[`${note.unitId}_${idx}`];
                          return (
                            <label 
                              key={idx} 
                              className="checklist-item-row"
                              onClick={() => toggleCheckItem(note.unitId, idx)}
                            >
                              <input
                                type="checkbox"
                                className="checklist-checkbox"
                                checked={isChecked}
                                onChange={() => {}}
                              />
                              <span className={`checklist-text ${isChecked ? 'checked' : ''}`}>
                                <MathText text={item} />
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 焦點模式空狀態提示 (若該單元無此類別內容) */}
                  {focusSection !== 'all' && 
                   ((focusSection === 'highlights' && (!note.highlights || note.highlights.length === 0) && !unitDiagram) ||
                    (focusSection === 'versions' && !note.versionFocus) ||
                    (focusSection === 'rescue' && !note.quickRescue && !note.hotKeywords) ||
                    (focusSection === 'formulas' && (!note.keyFormulas || note.keyFormulas.length === 0)) ||
                    (focusSection === 'pitfalls' && (!note.examPitfalls || note.examPitfalls.length === 0)) ||
                    (focusSection === 'walkthroughs' && (!note.pastExamWalkthroughs || note.pastExamWalkthroughs.length === 0)) ||
                    (focusSection === 'checklist' && (!note.selfChecklist || note.selfChecklist.length === 0))) && (
                    <div className="unit-focus-empty-hint">
                      <span>💡 本單元在此焦點類別無額外設定，建議切換至「完整全覽精讀」進行全面複習。</span>
                    </div>
                  )}

                  {/* 單元雙向貫通：直通課文精讀與隨堂測驗 (網頁端專屬) */}
                  <div className="unit-action-footer no-print">
                    <div className="text-xs text-secondary font-bold flex items-center gap-1.5">
                      <Sparkles size={13} style={{ color: currentSubjectMeta.color }} />
                      <span>延伸學習與即時驗收：</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/lesson/${note.unitId}`}
                        className="btn-outline text-xs font-bold flex items-center gap-1.5 py-1.5 px-3"
                        style={{ borderRadius: 'var(--radius-md)', textDecoration: 'none' }}
                      >
                        <BookOpen size={13} />
                        <span>📖 圖解課文精讀</span>
                      </Link>

                      <Link
                        to={`/quiz/${note.unitId}`}
                        className="btn-outline text-xs font-bold flex items-center gap-1.5 py-1.5 px-3"
                        style={{ 
                          borderRadius: 'var(--radius-md)', 
                          textDecoration: 'none',
                          borderColor: 'var(--accent-success)',
                          color: 'var(--accent-success-text)',
                          backgroundColor: 'var(--accent-success-soft)'
                        }}
                      >
                        <CheckCircle2 size={13} />
                        <span>✍️ 隨堂測驗 (+50 XP)</span>
                      </Link>

                      <Link
                        to={`/quiz/${note.unitId}?mode=challenge`}
                        className="btn-outline text-xs font-bold flex items-center gap-1.5 py-1.5 px-3"
                        style={{ 
                          borderRadius: 'var(--radius-md)', 
                          textDecoration: 'none',
                          borderColor: '#f59e0b',
                          color: '#d97706',
                          backgroundColor: '#fffbeb'
                        }}
                      >
                        <Zap size={13} />
                        <span>⚔️ 壓軸挑戰 (+100 XP)</span>
                      </Link>
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </main>
      </div>

      {/* 🎓 64 單元知識點掌握度總體檢矩陣模態框 */}
      <KnowledgeMasteryModal
        isOpen={isMasteryModalOpen}
        onClose={() => setIsMasteryModalOpen(false)}
        onNavigateUnit={(subId, sem, uId) => {
          setIsMasteryModalOpen(false);
          navigate(`/exam-notes/${subId}/${sem}/all#note-${uId}`);
        }}
      />

      {/* 💡 全域視覺知識庫與微知識點圖鑑模態框 */}
      <VisualKnowledgeHubModal
        isOpen={!!hubModalUnitId}
        onClose={() => { setHubModalUnitId(null); setHubModalKpId(null); }}
        initialSubject={currentSubject}
        initialUnitId={hubModalUnitId}
        initialKpId={hubModalKpId}
      />

      {/* 🎨 考點圖解高清向量放大檢視模態框 */}
      {previewDiagram && (
        <div className="diagram-modal-overlay no-print" onClick={() => setPreviewDiagram(null)}>
          <div className="diagram-modal-content" onClick={e => e.stopPropagation()}>
            <div className="diagram-modal-header">
              <div className="flex items-center gap-2">
                <Sparkles size={16} style={{ color: 'var(--accent-primary)' }} />
                <h3 className="diagram-modal-title">{previewDiagram.title}</h3>
              </div>
              <button 
                type="button" 
                className="btn-close-modal" 
                onClick={() => setPreviewDiagram(null)}
                title="關閉放大視窗"
              >
                <X size={18} />
              </button>
            </div>
            <div 
              className="diagram-modal-svg-wrap"
              dangerouslySetInnerHTML={{ __html: previewDiagram.svg }}
            />
            {previewDiagram.subtitle && (
              <div className="diagram-modal-subtitle">
                💡 {previewDiagram.subtitle}
              </div>
            )}
            <div className="diagram-modal-footer">
              <button 
                type="button" 
                className="btn-outline text-xs py-1.5 px-4 font-bold" 
                onClick={() => setPreviewDiagram(null)}
              >
                關閉放大視窗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamReviewNotesPage;
