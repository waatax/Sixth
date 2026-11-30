import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeLessonDisclosures from '../utils/rehypeLessonDisclosures';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Image as ImageIcon, 
  Sparkles, 
  ExternalLink, 
  Share2, 
  Check, 
  BookOpen, 
  Lightbulb, 
  Copy, 
  Timer,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Award,
  Volume2,
  Headphones,
  Square,
  ListChecks,
  Table as TableIcon,
  Zap,
  ZoomIn,
  Maximize2,
  Minimize2,
  PenTool,
  Printer,
  Palette,
  FileText,
  Play,
  Flame,
  X,
  BookmarkCheck,
  AlertTriangle,
  Compass,
  GraduationCap,
  FlaskConical,
  ShieldCheck,
  Layers,
  Monitor,
  ArrowRight
} from 'lucide-react';
import { coursesData } from '../data/courses';
import { unitExamScopeMap } from '../data/examNotes';
import { getConceptBridge } from '../data/conceptBridges';
import LessonDeepStudyDossier from '../components/lesson/LessonDeepStudyDossier';
import ExamUnitReview from '../components/examNotes/ExamUnitReview';
import { interactiveLabsList } from '../data/interactiveLabsData';
import SubjectIconBadge from '../components/common/SubjectIconBadge';
import EnglishAudioStudio from '../components/english/EnglishAudioStudio';
import { speechEngine, extractTextFromNode, extractEnglishSentence } from '../utils/speechHelper';
import { useTheme } from '../context/ThemeContext';
import { useGamification } from '../context/GamificationContext';
import { playSound, triggerHaptic, dispatchDynamicIsland } from '../utils/soundEffects';
import LessonLightboxModal from '../components/lesson/LessonLightboxModal';
import LessonNotebookDrawer from '../components/lesson/LessonNotebookDrawer';
import LessonQuickFlashcardsModal from '../components/lesson/LessonQuickFlashcardsModal';
import LessonScratchpadModal from '../components/lesson/LessonScratchpadModal';
import LessonCheatSheetModal from '../components/lesson/LessonCheatSheetModal';
import InteractiveMisconceptionCard from '../components/lesson/InteractiveMisconceptionCard';
import InteractiveAnswerToggle from '../components/lesson/InteractiveAnswerToggle';
import LessonMiniLabWidget from '../components/lesson/LessonMiniLabWidget';
import LessonCompanionPet from '../components/lesson/LessonCompanionPet';
import LessonPulseCheck from '../components/lesson/LessonPulseCheck';
import LearningRoadmapStepper from '../components/lesson/LearningRoadmapStepper';
import ConceptKnowledgeBridge from '../components/lesson/ConceptKnowledgeBridge';
import ProblemSolvingScaffold from '../components/lesson/ProblemSolvingScaffold';
import LessonCompletionModal from '../components/lesson/LessonCompletionModal';
import LessonGlossaryModal from '../components/lesson/LessonGlossaryModal';
import LessonVisualInfographicDeck from '../components/lesson/LessonVisualInfographicDeck';
import LessonTopStandardInfographic from '../components/lesson/LessonTopStandardInfographic';
import LessonGamifiedMasteryQuest from '../components/lesson/LessonGamifiedMasteryQuest';
import VisualKnowledgeHubModal from '../components/common/VisualKnowledgeHubModal';
import DuolingoLessonModal from '../components/duolingo/DuolingoLessonModal';
import TextbookReferenceCompendiumModal from '../components/duolingo/TextbookReferenceCompendiumModal';
import { getUnitCompleteCatalog } from '../data/curriculumCatalog108';
import { findGlossaryTerm } from '../data/glossaryTerms';
import './LessonPage.css';

// Vite dynamic import for raw markdown files
const mdModules = import.meta.glob('../data/lessons/*.md', { query: '?raw', import: 'default' });

// Helper to generate slug for H2 headings
const createSlug = (text) => {
  return String(text)
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
};

// 安全淨化 ASCII 圖解純文字區塊中的殘留 LaTeX 標籤，保證 100% 易讀與等寬排版
const cleanDiagramText = (text) => {
  if (!text || typeof text !== 'string') return text;
  return text
    // 移除顏色與樣式外殼 \textcolor{...}{...}
    .replace(/\\textcolor\{#[a-fA-F0-9]{3,8}\}\{([\s\S]*?)\}/g, '$1')
    .replace(/\\textcolor\{[a-zA-Z]+\}\{([\s\S]*?)\}/g, '$1')
    // 移除 \textbf, \mathbf, \text, \mathrm, \boldsymbol, \underline 等文字/數學包裝
    .replace(/\\(?:textbf|mathbf|text|mathrm|boldsymbol|underline)\{([\s\S]*?)\}/g, '$1')
    .replace(/\\(?:textbf|mathbf|text|mathrm|boldsymbol|underline)\{([\s\S]*?)\}/g, '$1')
    // 將 \frac{a}{b} 轉換為小學直觀的等寬分數 a/b
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    // 替換數學符號
    .replace(/\\div/g, '÷')
    .replace(/\\times/g, '×')
    .replace(/\\approx/g, '≈')
    .replace(/\\sim/g, '~')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\leftrightarrow/g, '◄─►')
    .replace(/\\le(?:q)?\b/g, '≤')
    .replace(/\\ge(?:q)?\b/g, '≥')
    .replace(/\\neq\b/g, '≠')
    .replace(/\\pm\b/g, '±')
    .replace(/\\degree\b/g, '°')
    .replace(/\\pi/g, 'π')
    .replace(/\\circ/g, '°')
    .replace(/\\cdot/g, '·')
    .replace(/\\\$/g, '$')
    .replace(/\\%/g, '%')
    .replace(/\\quad/g, '   ')
    .replace(/\\qquad/g, '      ')
    .replace(/\^\{?(\d+)\}?/g, '^$1')
    .replace(/(?<!\\)\$/g, '');
};

// 預先修復與淨化 Markdown 文本，確保 KaTeX 渲染零報錯、絕不外洩原始代碼
const preprocessLessonMarkdown = (raw) => {
  if (!raw || typeof raw !== 'string') return raw;
  return raw
    // 1. 若數學公式中誤將 \frac, \div, \times 包在 \textbf{} (文本模式) 中，自動轉為 \mathbf{} (數學模式)
    .replace(/\\textbf\{([^{}]*\\(?:frac|div|times|sqrt|pi|approx|cdot|pm)[^{}]*)\}/g, '\\mathbf{$1}')
    // 2. 若公式核心被 \textcolor 外層包覆可能導致報錯，自動安全提取內部數學算式
    //    只處理單一公式（不跨越 $$），且內容括號必須成對，否則保留原式交給 KaTeX
    .replace(/\$\$\s*\\textcolor\{#[a-fA-F0-9]{3,8}\}\{\\(?:textbf|mathbf)\{([^$]*?)\}\}\s*\$\$/g, (whole, inner) => {
      let depth = 0;
      for (const ch of inner) {
        if (ch === '{') depth++;
        else if (ch === '}' && --depth < 0) return whole;
      }
      return depth === 0 ? `$$ ${inner} $$` : whole;
    })
    .replace(/\\textcolor\{#[a-fA-F0-9]{3,8}\}\{\\textbf\{([^{}]*\\frac[^{}]*)\}\}/g, '$1')
    // 3. 淨化可能殘留的 non-math unicode symbols inside inline math
    .replace(/\$\s*\\mathbf\{([^a-zA-Z0-9\s\\+\-*/=<>^_{}()]+)\}\s*\$/g, '**$1**');
};

// 根據章節小標題內容自動解析配置信達雅語義向量圖示
const getSectionIconInfo = (title = '') => {
  if (title.includes('頂標') || title.includes('全版本') || title.includes('統測')) {
    return { icon: Award, color: '#d97706', bg: 'rgba(217, 119, 6, 0.14)', label: '頂標' };
  } else if (title.includes('導引') || title.includes('情境') || title.includes('為什麼')) {
    return { icon: Compass, color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.12)', label: '導引' };
  } else if (title.includes('觀念') || title.includes('定義') || title.includes('原理')) {
    return { icon: BookOpen, color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', label: '觀念' };
  } else if (title.includes('範例') || title.includes('例題') || title.includes('解題') || title.includes('考題')) {
    return { icon: PenTool, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', label: '例題' };
  } else if (title.includes('重點') || title.includes('速查') || title.includes('整理') || title.includes('表格') || title.includes('公式')) {
    return { icon: TableIcon, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.12)', label: '速查' };
  } else if (title.includes('迷思') || title.includes('陷阱') || title.includes('防雷')) {
    return { icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)', label: '迷思' };
  } else if (title.includes('練習') || title.includes('測驗') || title.includes('隨堂')) {
    return { icon: CheckCircle2, color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.12)', label: '測驗' };
  } else if (title.includes('素養') || title.includes('前瞻') || title.includes('新知') || title.includes('你知道嗎')) {
    return { icon: Sparkles, color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)', label: '素養' };
  }
  return { icon: BookOpen, color: 'var(--accent-primary)', bg: 'var(--accent-soft)', label: '重點' };
};

const LessonPage = () => {
  const { unitId } = useParams();
  const reviewScope = unitExamScopeMap[unitId]?.scope;
  const navigate = useNavigate();
  const { increaseFontSize, decreaseFontSize, focusMode, setFocusMode } = useTheme();
  const { 
    addCoins, 
    addXp, 
    recordLessonRead, 
    toggleBookmark 
  } = useGamification();

  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [questRefreshKey, setQuestRefreshKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [highlightMode, setHighlightMode] = useState(true);
  const [quickSummaryOpen, setQuickSummaryOpen] = useState(true);
  const [selectedTextBubble, setSelectedTextBubble] = useState(null);
  const [speechRate, setSpeechRate] = useState(speechEngine.rate || 1.0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Modals & Drawers State
  const [lightboxImage, setLightboxImage] = useState(null);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState(false);
  const [isKnowledgeHubOpen, setIsKnowledgeHubOpen] = useState(false);
  const [isTocDrawerOpen, setIsTocDrawerOpen] = useState(false);
  const [hasBookmarked, setHasBookmarked] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [completionReward, setCompletionReward] = useState(null);
  const [activeGlossary, setActiveGlossary] = useState(null);
  const [quickScanMode, setQuickScanMode] = useState(false);

  // Desktop Widescreen Layout Mode (電腦橫向寬屏開展模式)
  const [widescreenMode, setWidescreenMode] = useState(() => {
    try {
      const saved = localStorage.getItem('sixth_widescreen_mode');
      if (saved !== null) return saved === 'true';
      return typeof window !== 'undefined' && window.innerWidth >= 1280;
    } catch  {
      return false;
    }
  });

  // True Browser Fullscreen Tracking
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsBrowserFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleBrowserFullscreen = () => {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
        playSound('pop');
        triggerHaptic('medium');
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        playSound('pop');
        triggerHaptic('light');
      }
    }
  };

  const toggleWidescreenMode = () => {
    const next = !widescreenMode;
    setWidescreenMode(next);
    try {
      localStorage.setItem('sixth_widescreen_mode', next.toString());
    } catch  {}
    playSound('pop');
    triggerHaptic('medium');
    dispatchDynamicIsland({
      title: next ? '🖥️ 已展開電腦橫向多欄巨幕講堂' : '🪟 已切換為標準閱讀寬度',
      subtitle: next ? '左側導讀目錄 + 中央主講堂 + 右側速查工作台' : '標準精讀單欄寬度 (適合手機或專注文讀)',
      icon: next ? '🖥️' : '🪟'
    });
  };

  // ScrollSpy Active Section Tracking
  const [activeSectionId, setActiveSectionId] = useState('');

  // Eye-Care Reading Themes: 'normal' | 'sepia' | 'sage'
  const [readingTheme, setReadingTheme] = useState(() => {
    try {
      return localStorage.getItem('sixth_reading_theme') || 'normal';
    } catch  {
      return 'normal';
    }
  });

  // Floating Heart Particles for Double-tap reactions
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [hasNotifiedMidway, setHasNotifiedMidway] = useState(false);

  // Concept Checklist state persisted in localStorage
  const [masteredConcepts, setMasteredConcepts] = useState([]);
  // Section Mastery state persisted in localStorage
  const [masteredSections, setMasteredSections] = useState([]);
  // User Highlighting Vault persisted in localStorage
  const [userHighlights, setUserHighlights] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`sixth_mastered_concepts_${unitId}`);
      setMasteredConcepts(saved ? JSON.parse(saved) : []);

      const savedSec = localStorage.getItem(`sixth_sec_mastery_${unitId}`);
      setMasteredSections(savedSec ? JSON.parse(savedSec) : []);

      const savedHl = localStorage.getItem(`sixth_highlights_${unitId}`);
      setUserHighlights(savedHl ? JSON.parse(savedHl) : []);

      setHasBookmarked(!!localStorage.getItem(`bookmark_${unitId}`));
    } catch  {
      setMasteredConcepts([]);
      setMasteredSections([]);
      setUserHighlights([]);
    }
  }, [unitId]);

  // Subscribe to speechEngine state
  useEffect(() => {
    const unsub = speechEngine.subscribe((state) => {
      setIsPlaying(state.isPlaying);
      setSpeechRate(state.rate);
    });
    return unsub;
  }, []);

  // Listen for text selection inside markdown content
  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      const text = selection?.toString()?.trim();
      if (text && text.length >= 2) {
        try {
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setSelectedTextBubble({
            text,
            top: rect.top + window.scrollY - 52,
            left: Math.max(10, rect.left + window.scrollX + rect.width / 2 - 140)
          });
        } catch  {
          setSelectedTextBubble(null);
        }
      } else {
        setSelectedTextBubble(null);
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  // Find unit metadata and subject
  let currentUnit = null;
  let currentSubject = null;
  let unitIndex = -1;
  let prevUnit = null;
  let nextUnit = null;
  
  for (const subjectId in coursesData.units) {
    const unitsList = coursesData.units[subjectId];
    unitIndex = unitsList.findIndex(u => u.id === unitId);
    if (unitIndex !== -1) {
      currentUnit = unitsList[unitIndex];
      currentSubject = coursesData.subjects.find(s => s.id === subjectId);
      prevUnit = unitIndex > 0 ? unitsList[unitIndex - 1] : null;
      nextUnit = unitIndex < unitsList.length - 1 ? unitsList[unitIndex + 1] : null;
      break;
    }
  }

  const bridgeData = useMemo(() => {
    return getConceptBridge(unitId, currentSubject?.id);
  }, [unitId, currentSubject]);

  // 自動記錄本單元為最近學習課程
  useEffect(() => {
    if (unitId) {
      try {
        localStorage.setItem('sixth_last_unit', unitId);
        if (currentSubject) {
          localStorage.setItem(`sixth_last_studied_${currentSubject.id}`, unitId);
        }
        localStorage.setItem('sixth_last_studied_time', Date.now().toString());
      } catch  {}
    }
  }, [unitId, currentSubject]);

  // 檢查本單元是否有對應之動態模擬實驗室 (全站 14 大實驗全面連通)
  const matchedLab = useMemo(() => {
    if (!currentSubject || !unitId) return null;
    const labMap = {
      'math-u6': 'circle-area',
      'math-u7': 'speed-race',
      'math-u11': 'number-line',
      'sci-u1': 'weather-fronts',
      'sci-u2': 'acid-base-ph',
      'sci-u3': 'electromagnet',
      'sci-u6': 'lever-seesaw',
      'sci-u10': 'virtual-microscope',
      'eng-u2': 'english-tense',
      'man-u8': 'hanzi-six-scripts',
      'soc-u1': 'five-powers-balance',
      'art-u1': 'color-wheel-mixer',
      'pe-u3': 'cpr-rhythm-metronome',
      'comp-u1': 'time-management-matrix'
    };
    const targetLabId = labMap[unitId];
    if (targetLabId) {
      return interactiveLabsList.find(lab => lab.id === targetLabId) || null;
    }
    return null;
  }, [currentSubject, unitId]);

  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [showFloatingDock, setShowFloatingDock] = useState(false);
  const [isDuolingoModalOpen, setIsDuolingoModalOpen] = useState(false);
  const [isCompendiumModalOpen, setIsCompendiumModalOpen] = useState(false);

  // Track scroll reading progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setScrollProgress(progress);
        try {
          localStorage.setItem(`sixth_unit_progress_${unitId}`, Math.round(progress).toString());
        } catch  {}
        
        if (window.scrollY > 260) {
          setShowFloatingDock(true);
        } else {
          setShowFloatingDock(false);
        }

        if (progress >= 95 && !hasCelebrated) {
          setHasCelebrated(true);
          const reward = recordLessonRead(unitId);
          setCompletionReward(reward);
          setShowCompletionModal(true);
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6']
          });
          playSound('levelup');
          triggerHaptic('heavy');
          dispatchDynamicIsland({
            title: `🏆 單元完讀達成！`,
            subtitle: `獲得 +${reward?.earnedXp || 50} XP • +${reward?.earnedCoins || 15} 金幣`,
            icon: '🎉',
            color: '#10b981'
          });
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasCelebrated, unitId, recordLessonRead]);

  // Fetch markdown content
  useEffect(() => {
    const fetchMarkdown = async () => {
      setLoading(true);
      const path = `../data/lessons/${unitId}.md`;
      if (mdModules[path]) {
        try {
          const mdContent = await mdModules[path]();
          setContent(preprocessLessonMarkdown(mdContent));
        } catch  {
          setContent('# 糟糕！無法載入教學內容\n\n內容檔案可能遺失或正在建置中。');
        }
      } else {
        setContent(`# 🚧 教學內容建置中\n\n目前此單元 (${unitId}) 的深度教學內容尚未開放，敬請期待後續更新！\n\n您可以先返回單元列表，或直接進行重點測驗。`);
      }
      setLoading(false);
      window.scrollTo(0, 0);
    };

    fetchMarkdown();
  }, [unitId]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    playSound('click');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyDiagram = (codeText, id) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeId(id);
    playSound('click');
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleToggleBookmark = () => {
    toggleBookmark(unitId);
    const nextState = !hasBookmarked;
    setHasBookmarked(nextState);
    if (nextState) {
      playSound('coin');
      addCoins(5);
      dispatchDynamicIsland({
        title: '⭐ 已加入星標收藏！',
        subtitle: currentUnit.title,
        icon: '🔖'
      });
    } else {
      playSound('click');
    }
  };

  // Toggle Concept Mastery Checklist
  const toggleConceptMastery = (concept) => {
    setMasteredConcepts(prev => {
      const next = prev.includes(concept) 
        ? prev.filter(c => c !== concept)
        : [...prev, concept];
      try {
        localStorage.setItem(`sixth_mastered_concepts_${unitId}`, JSON.stringify(next));
      } catch  {}

      if (!prev.includes(concept)) {
        playSound('coin');
        addCoins(5);
        addXp(15, 'concept_check');
        if (currentUnit.keyConcepts && next.length === currentUnit.keyConcepts.length) {
          playSound('levelup');
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
        }
      }
      return next;
    });
  };

  // Toggle Section Mastery ("我懂了")
  const toggleSectionMastery = (secId, secTitle) => {
    setMasteredSections(prev => {
      const isAlready = prev.includes(secId);
      const next = isAlready ? prev.filter(id => id !== secId) : [...prev, secId];
      try {
        localStorage.setItem(`sixth_sec_mastery_${unitId}`, JSON.stringify(next));
      } catch  {}

      if (!isAlready) {
        playSound('coin');
        triggerHaptic('medium');
        addCoins(3);
        addXp(10, 'section_mastery');
        dispatchDynamicIsland({
          title: `💡 掌握小節：${secTitle.slice(0, 10)}`,
          subtitle: '融會貫通！獲得 +3 🪙 +10 XP',
          icon: '✅'
        });
      }
      return next;
    });
  };

  // Add highlight from selection bubble
  const handleAddHighlight = (color = 'yellow') => {
    if (!selectedTextBubble?.text) return;
    const newHighlight = {
      id: Date.now(),
      text: selectedTextBubble.text,
      color,
      time: new Date().toLocaleDateString('zh-TW')
    };
    const nextList = [newHighlight, ...userHighlights.slice(0, 40)];
    setUserHighlights(nextList);
    try {
      localStorage.setItem(`sixth_highlights_${unitId}`, JSON.stringify(nextList));
    } catch  {}

    playSound('coin');
    triggerHaptic('light');
    dispatchDynamicIsland({
      title: '🖍️ 重點已加入劃記庫！',
      subtitle: '可在右側隨堂筆記本中隨時複習',
      icon: color === 'yellow' ? '🟡' : color === 'green' ? '🟢' : '💖'
    });
    setSelectedTextBubble(null);
  };

  // Add selection directly to notebook note text
  const handleAddSelectionToNote = () => {
    if (!selectedTextBubble?.text) return;
    const noteKey = `sixth_notes_${unitId}`;
    const saved = localStorage.getItem(noteKey) || '';
    const updated = saved ? `${saved}\n\n📌 摘錄重點：\n"${selectedTextBubble.text}"` : `📌 摘錄重點：\n"${selectedTextBubble.text}"`;
    try {
      localStorage.setItem(noteKey, updated);
    } catch  {}

    playSound('correct');
    dispatchDynamicIsland({
      title: '📝 已加入隨堂手寫筆記本！',
      subtitle: '點擊中控台筆記圖標即可檢視',
      icon: '✨'
    });
    setSelectedTextBubble(null);
  };

  // Universal TTS Narration Handler
  const toggleUniversalSpeech = () => {
    if (isPlaying) {
      speechEngine.stop();
    } else {
      const isEnglish = (currentSubject?.id === 'english' || unitId.startsWith('eng-'));
      const lang = isEnglish ? 'en-US' : 'zh-TW';
      const conceptsText = currentUnit.keyConcepts ? currentUnit.keyConcepts.join('，') : '';
      const textToSpeak = `${currentUnit.title}。本單元核心考點：${conceptsText}。`;
      speechEngine.speak(textToSpeak, { lang });
    }
  };

  // Extract all H2 sections from markdown content
  const sections = useMemo(() => {
    if (!content) return [];
    const lines = content.split('\n');
    const list = [];
    lines.forEach(line => {
      if (line.startsWith('## ')) {
        const title = line.replace('## ', '').trim();
        const id = createSlug(title);
        let icon = '📌';
        let shortLabel = title;
        if (title.includes('導引') || title.includes('情境') || title.includes('為什麼')) {
          icon = '🎯'; shortLabel = '學習導引';
        } else if (title.includes('觀念')) {
          icon = '🔑'; 
          const clean = title.replace(/^🔑\s*/, '').replace(/核心觀念\s*\d*[:：]?\s*/, '');
          shortLabel = clean.length > 8 ? clean.slice(0, 7) + '..' : clean;
        } else if (title.includes('範例') || title.includes('例題') || title.includes('考題')) {
          icon = '📝'; shortLabel = '經典例題講解';
        } else if (title.includes('重點') || title.includes('速查') || title.includes('整理') || title.includes('表格') || title.includes('公式') || title.includes('圖表')) {
          icon = '📊'; shortLabel = '圖表與速查';
        } else if (title.includes('迷思')) {
          icon = '🧠'; shortLabel = '迷思大破解';
        } else if (title.includes('練習') || title.includes('測驗') || title.includes('隨堂')) {
          icon = '✏️'; shortLabel = '隨堂測驗';
        } else if (title.includes('素養') || title.includes('前瞻') || title.includes('你知道嗎') || title.includes('新知')) {
          icon = '🚀'; shortLabel = '素養前瞻';
        }
        list.push({ title, id, icon, shortLabel });
      }
    });
    return list;
  }, [content]);

  // Extract all illustration & chart images from markdown content for quick visual gallery
  const lessonImages = useMemo(() => {
    if (!content) return [];
    const baseUrl = import.meta.env.BASE_URL || '/';
    const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const regex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const imgs = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      const alt = match[1] || `觀念圖解 ${imgs.length + 1}`;
      let src = match[2] || '';
      if (src.startsWith('./images/')) {
        src = cleanBase + 'images/' + src.slice(9);
      } else if (src.startsWith('/images/')) {
        src = cleanBase + 'images/' + src.slice(8);
      } else if (src.startsWith('images/')) {
        src = cleanBase + 'images/' + src.slice(7);
      }
      imgs.push({ alt, src, idx: imgs.length + 1 });
    }
    return imgs;
  }, [content]);

  // ScrollSpy with IntersectionObserver
  useEffect(() => {
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find(e => e.isIntersecting);
        if (visible) {
          setActiveSectionId(visible.target.id);
        }
      },
      { rootMargin: '-70px 0px -55% 0px' }
    );

    sections.forEach(sec => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -75;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const scrollToSummaryTable = () => {
    const summarySec = sections.find(s => s.title.includes('重點') || s.title.includes('速查') || s.title.includes('整理') || s.title.includes('表格') || s.title.includes('公式'));
    if (summarySec) {
      scrollToSection(summarySec.id);
    } else {
      setIsCheatSheetOpen(true);
    }
  };

  // Reading Theme Switcher
  const toggleReadingTheme = () => {
    const themes = ['normal', 'sepia', 'sage'];
    const nextIdx = (themes.indexOf(readingTheme) + 1) % themes.length;
    const nextTheme = themes[nextIdx];
    setReadingTheme(nextTheme);
    try {
      localStorage.setItem('sixth_reading_theme', nextTheme);
    } catch  {}
    playSound('click');
    triggerHaptic('light');
  };

  // Double-click paragraph heart reaction
  const handleParagraphDoubleClick = (e) => {
    const x = e.clientX;
    const y = e.clientY + window.scrollY;
    const id = Date.now() + Math.random();
    setFloatingHearts(prev => [...prev.slice(-8), { id, x, y }]);
    playSound('coin');
    triggerHaptic('light');
    setTimeout(() => {
      setFloatingHearts(prev => prev.filter(h => h.id !== id));
    }, 1100);
  };

  // Keyboard Shortcuts (J/K: nav, F: focus, P: print, S: scratchpad)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'j' || e.key === 'J') {
        if (sections.length > 0) {
          const currentY = window.scrollY + 100;
          const nextSec = sections.find(s => {
            const el = document.getElementById(s.id);
            return el && (el.getBoundingClientRect().top + window.pageYOffset) > currentY;
          });
          if (nextSec) scrollToSection(nextSec.id);
        }
      } else if (e.key === 'k' || e.key === 'K') {
        if (sections.length > 0) {
          const currentY = window.scrollY - 100;
          const prevSec = sections.slice().reverse().find(s => {
            const el = document.getElementById(s.id);
            return el && (el.getBoundingClientRect().top + window.pageYOffset) < currentY;
          });
          if (prevSec) scrollToSection(prevSec.id);
        }
      } else if (e.key === 'w' || e.key === 'W') {
        toggleWidescreenMode();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleBrowserFullscreen();
      } else if (e.key === 'p' || e.key === 'P') {
        window.print();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sections, widescreenMode, isBrowserFullscreen]);

  // Mid-lesson 50% Reading Notification
  useEffect(() => {
    if (scrollProgress >= 50 && !hasNotifiedMidway) {
      setHasNotifiedMidway(true);
      dispatchDynamicIsland({
        title: '📖 閱讀進度突破 50%！',
        subtitle: '專注度破表・神獸為你加油',
        icon: '🌟'
      });
    }
  }, [scrollProgress, hasNotifiedMidway]);

  const wordCount = content.length || 1000;
  const readTimeMin = Math.max(1, Math.ceil(wordCount / 400));
  const isEnglishSubject = (currentSubject?.id === 'english' || unitId.startsWith('eng-'));

  // Active section name for breadcrumb
  const currentActiveSectionObj = sections.find(s => s.id === activeSectionId);

  if (!currentUnit) {
    return (
      <div className="container py-12 text-center">
        <h2 className="h2">找不到此單元資料</h2>
        <button className="btn-primary mt-4" onClick={() => navigate('/')}>返回八大學習領域</button>
      </div>
    );
  }

  return (
    <div className={`lesson-page-wrapper ${widescreenMode ? 'widescreen-active max-w-[1720px] w-full px-2 sm:px-4 lg:px-6' : 'max-w-4xl'} mx-auto py-4 ${isBrowserFullscreen ? 'is-browser-fullscreen' : ''} ${highlightMode ? 'mode-highlight-active' : ''} ${focusMode ? 'focus-mode-active' : ''} ${readingTheme !== 'normal' ? `theme-${readingTheme}` : ''} ${quickScanMode ? 'mode-quick-scan' : ''}`}>
      {/* Floating Heart Particles */}
      {floatingHearts.map(h => (
        <div 
          key={h.id} 
          className="floating-heart-particle"
          style={{ left: `${h.x}px`, top: `${h.y}px` }}
        >
          💖
        </div>
      ))}

      {/* Top Reading Scroll Progress Bar */}
      <div
        className="reading-progress-bar"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {/* Lightbox Modal */}
      <LessonLightboxModal
        isOpen={!!lightboxImage}
        imageSrc={lightboxImage?.src}
        imageAlt={lightboxImage?.alt}
        onClose={() => setLightboxImage(null)}
      />

      {/* Notebook Drawer */}
      <LessonNotebookDrawer
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        unitId={unitId}
        unitTitle={currentUnit.title}
        subjectName={currentSubject?.name || ''}
      />

      {/* Quick Flashcards Modal */}
      <LessonQuickFlashcardsModal
        isOpen={isFlashcardsOpen}
        onClose={() => setIsFlashcardsOpen(false)}
        unit={currentUnit}
        subjectName={currentSubject?.name || ''}
      />

      {/* Scratchpad Calculation Canvas Modal */}
      <LessonScratchpadModal
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
        unitId={unitId}
        unitTitle={currentUnit.title}
      />

      {/* Exam Cheat Sheet Modal */}
      <LessonCheatSheetModal
        isOpen={isCheatSheetOpen}
        onClose={() => setIsCheatSheetOpen(false)}
        unit={currentUnit}
        subjectName={currentSubject?.name || ''}
        markdownContent={content}
      />

      {/* 💡 Visual Knowledge Hub & Infographics Modal */}
      <VisualKnowledgeHubModal
        isOpen={isKnowledgeHubOpen}
        onClose={() => setIsKnowledgeHubOpen(false)}
        initialSubject={currentSubject?.id || 'all'}
        initialUnitId={currentUnit.id}
      />

      {/* Lesson Completion Milestone Modal */}
      <LessonCompletionModal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        unitTitle={currentUnit?.title || ''}
        unitNumber={currentUnit?.originalIndex ? currentUnit.originalIndex + 1 : (currentUnit?.id?.split('-u')[1] || '1')}
        nextUnit={nextUnit}
        matchedLab={matchedLab}
        unitId={unitId}
        reward={completionReward}
      />

      {/* Concept Micro Glossary Modal */}
      <LessonGlossaryModal
        termData={activeGlossary}
        onClose={() => setActiveGlossary(null)}
      />

      {/* Duolingo Interactive Lesson Modal */}
      <DuolingoLessonModal
        isOpen={isDuolingoModalOpen}
        onClose={() => setIsDuolingoModalOpen(false)}
        unit={{ ...currentUnit, catalog: getUnitCompleteCatalog(currentUnit) }}
        subject={currentSubject}
      />

      {/* 108 Curriculum All Textbooks & Reference Books Compendium Modal */}
      <TextbookReferenceCompendiumModal
        isOpen={isCompendiumModalOpen}
        onClose={() => setIsCompendiumModalOpen(false)}
        unit={{ ...currentUnit, catalog: getUnitCompleteCatalog(currentUnit) }}
        subject={currentSubject}
        onStartDuolingoLesson={() => setIsDuolingoModalOpen(true)}
      />

      {/* Top Navigation & Fast Control Bar */}
      <div
        className="card mb-4 flex justify-between items-center flex-wrap gap-3"
        style={{
          padding: '12px 18px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1.5px solid var(--border-light)',
          borderRadius: 'var(--radius-lg)'
        }}
      >
        {/* Breadcrumb Navigation: Back to Sixth Home & Subject */}
        <div className="flex items-center gap-2 text-sm text-secondary font-bold flex-wrap">
          <button 
            className="flex items-center gap-1.5 text-sm text-secondary hover:text-primary transition-colors font-bold cursor-pointer bg-transparent border-none p-0" 
            onClick={() => navigate('/grade6')}
            title="返回八大學科總覽"
          >
            <ArrowLeft size={16} /> 返回八大學科總覽
          </button>
          {currentSubject && (
            <>
              <span className="text-muted opacity-40">/</span>
              <Link 
                to={`/subject/${currentSubject.id}`} 
                className="hover:text-primary transition-colors text-xs text-secondary font-semibold"
                title={`查看 ${currentSubject.name} 單元總覽`}
              >
                {currentSubject.name}
              </Link>
            </>
          )}
        </div>

        {/* Center Badges & Quick Action Hub */}
        <div className="flex items-center gap-2 flex-wrap">
          {currentSubject && (
            <span
              className="badge flex items-center gap-1.5"
              style={{
                backgroundColor: `${currentSubject.color}20`,
                color: currentSubject.color,
                fontWeight: 700
              }}
            >
              <SubjectIconBadge id={currentSubject.id} size="xs" />
              <span>{currentSubject.name}</span>
            </span>
          )}

          <span className="badge badge-accent flex items-center gap-1">
            <Timer size={13} />
            約 {readTimeMin} 分鐘
          </span>

          {/* 🎮 Interactive Learning Game Button */}
          <button
            onClick={() => {
              setIsDuolingoModalOpen(true);
              playSound('ios_tap');
            }}
            className="badge cursor-pointer flex items-center gap-1.5 text-white font-black"
            style={{
              background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
              border: 'none'
            }}
            title="開啟本單元 6 大題型互動學習遊戲"
          >
            <span>🎮 學習遊戲</span>
          </button>

          {/* 📚 All Textbook Versions & Reference Books Button */}
          <button
            onClick={() => {
              setIsCompendiumModalOpen(true);
              playSound('ios_tap');
            }}
            className="badge cursor-pointer flex items-center gap-1.5 font-black"
            style={{
              backgroundColor: 'rgba(79, 70, 229, 0.14)',
              color: '#4f46e5',
              border: '1px solid rgba(79, 70, 229, 0.35)'
            }}
            title="對照本單元康軒、南一、翰林課本與自修評量參考書重點"
          >
            <Layers size={12} />
            <span>課本＆參考書</span>
          </button>

          {/* Quick Cheat Sheet Modal Button */}
          <button 
            className="badge cursor-pointer hover:opacity-90 transition-all flex items-center gap-1.5"
            style={{ 
              backgroundColor: 'rgba(245, 158, 11, 0.15)', 
              color: '#d97706',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              fontWeight: 700
            }}
            onClick={scrollToSummaryTable}
            title="開啟考前 1 分鐘極速秘笈與速查表"
          >
            <Zap size={13} style={{ fill: '#d97706' }} />
            <span>考前速查</span>
          </button>

          {/* Quick Scan Mode Switcher */}
          <button
            onClick={() => {
              const nextState = !quickScanMode;
              setQuickScanMode(nextState);
              playSound('pop');
              triggerHaptic('light');
              dispatchDynamicIsland({
                title: nextState ? '⚡ 已開啟考點速讀模式' : '📖 已切換至全篇精讀模式',
                subtitle: nextState ? '自動聚焦關鍵字、公式框與結論' : '沉浸式完整圖文教學',
                icon: nextState ? '⚡' : '📚'
              });
            }}
            className={`badge cursor-pointer flex items-center gap-1.5 transition-all ${quickScanMode ? 'bg-amber-500 text-white font-bold ring-2 ring-amber-400' : ''}`}
            style={!quickScanMode ? {
              backgroundColor: 'rgba(234, 179, 8, 0.12)',
              color: '#ca8a04',
              border: '1px solid rgba(234, 179, 8, 0.3)',
              fontWeight: 700
            } : undefined}
            title={quickScanMode ? '關閉速讀模式，返回全篇精讀' : '開啟考前 3 分鐘速讀模式（凸顯精華考點與避坑指南）'}
          >
            <Zap size={12} className={quickScanMode ? 'fill-white' : 'fill-amber-500'} />
            <span>{quickScanMode ? '速讀中' : '⚡ 考點速讀'}</span>
          </button>

          {/* Lecture Notes & PDF Quick Link */}
          {currentSubject && (
            <button
              onClick={() => {
                const sem = currentUnit.semester || '6A';
                navigate(`/exam-notes/${currentSubject.id}/${sem}/${reviewScope || 'all'}#note-${unitId}`);
              }}
              className="badge cursor-pointer flex items-center gap-1.5"
              style={{
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                color: '#6366f1',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                fontWeight: 700
              }}
              title="查看本學科段考講義與下載 PDF"
            >
              <FileText size={12} />
              <span>章節講義 (PDF)</span>
            </button>
          )}

          {reviewScope && currentSubject && (
            <Link className="badge flex items-center gap-1.5"
              to={`/exam-notes/${currentSubject.id}/${currentUnit.semester}/${reviewScope}#review-videos`}>
              <Play size={14} aria-hidden="true" />
              段考複習影片
            </Link>
          )}

          {/* Scratchpad Button */}
          <button
            onClick={() => setIsScratchpadOpen(true)}
            className="badge cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.15)',
              color: 'var(--accent-primary)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              fontWeight: 700
            }}
            title="開啟隨堂計算草稿紙"
          >
            <PenTool size={12} />
            <span>計算草稿</span>
          </button>

          {/* Quick Flashcards Button */}
          <button
            onClick={() => setIsFlashcardsOpen(true)}
            className="badge cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--accent-purple-soft)',
              color: 'var(--accent-purple)',
              border: '1px solid rgba(147, 51, 234, 0.3)',
              fontWeight: 700
            }}
            title="開啟考前速記翻牌卡"
          >
            <BookmarkCheck size={12} />
            <span>速記卡</span>
          </button>

          {/* Notebook Drawer Button */}
          <button
            onClick={() => setIsNotebookOpen(true)}
            className="badge cursor-pointer flex items-center gap-1.5 relative"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
              border: '1px solid rgba(37, 99, 235, 0.3)',
              fontWeight: 700
            }}
            title="開啟隨堂個人筆記與劃記庫"
          >
            <BookOpen size={12} />
            <span>筆記</span>
            {userHighlights.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 absolute -top-0.5 -right-0.5" />
            )}
          </button>

          {/* Bookmark Button */}
          <button 
            className={`badge cursor-pointer transition-all flex items-center gap-1.5 ${hasBookmarked ? 'badge-success' : 'badge-secondary'}`}
            onClick={handleToggleBookmark}
            title={hasBookmarked ? '點擊取消收藏' : '點擊收藏本單元重點'}
          >
            <Bookmark size={12} style={{ fill: hasBookmarked ? 'currentColor' : 'none' }} />
            <span>{hasBookmarked ? '已收藏' : '收藏'}</span>
          </button>
        </div>

        {/* Right Actions: Font Size, Focus Mode, Highlight Mode & Share */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-tertiary">
            <button
              onClick={decreaseFontSize}
              className="px-2 py-0.5 text-xs font-bold text-secondary hover:text-primary"
              title="縮小字級"
            >
              A-
            </button>
            <span className="text-[10px] font-mono text-tertiary px-1">字級</span>
            <button
              onClick={increaseFontSize}
              className="px-2 py-0.5 text-xs font-bold text-secondary hover:text-primary"
              title="放大字級"
            >
              A+
            </button>
          </div>

          <button
            onClick={() => setFocusMode(!focusMode)}
            className={`btn-outline p-1.5 rounded-lg text-xs flex items-center gap-1 ${focusMode ? 'bg-blue-50 text-blue-600 border-blue-300' : ''}`}
            title={focusMode ? '結束專注模式' : '開啟沉浸專注閱讀模式'}
          >
            {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="hidden sm:inline">{focusMode ? '標準' : '專注'}</span>
          </button>

          {/* Desktop Widescreen Toggle Button */}
          <button
            onClick={toggleWidescreenMode}
            className={`btn-outline p-1.5 rounded-lg text-xs flex items-center gap-1 transition-all ${
              widescreenMode 
                ? 'bg-indigo-50 text-indigo-600 border-indigo-300 dark:bg-indigo-950 dark:text-indigo-400 font-bold shadow-sm' 
                : ''
            }`}
            title={widescreenMode ? '切換為標準單欄閱讀 (快捷鍵: W)' : '展開電腦橫向多欄巨幕講堂模式 (快捷鍵: W)'}
          >
            <Monitor size={14} className={widescreenMode ? 'text-indigo-600 dark:text-indigo-400' : ''} />
            <span className="hidden sm:inline">{widescreenMode ? '橫向巨幕' : '展開寬屏'}</span>
          </button>

          {/* True Fullscreen Toggle Button */}
          <button
            onClick={toggleBrowserFullscreen}
            className={`btn-outline p-1.5 rounded-lg text-xs flex items-center gap-1 transition-all ${
              isBrowserFullscreen 
                ? 'bg-amber-50 text-amber-600 border-amber-300 dark:bg-amber-950 dark:text-amber-400 font-bold' 
                : ''
            }`}
            title={isBrowserFullscreen ? '退出全螢幕講堂 (快捷鍵: F / Esc)' : '開啟電腦全螢幕無干擾講堂 (快捷鍵: F)'}
          >
            {isBrowserFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="hidden sm:inline">{isBrowserFullscreen ? '退出全屏' : '全螢幕'}</span>
          </button>

          <button
            onClick={() => setHighlightMode(!highlightMode)}
            className={`btn-outline ${highlightMode ? 'active-highlight-btn' : ''}`}
            style={{ 
              padding: '5px 10px', 
              fontSize: '0.78rem',
              borderColor: highlightMode ? 'var(--accent-warning)' : 'var(--border-light)',
              backgroundColor: highlightMode ? 'var(--accent-warning-soft)' : 'transparent',
              color: highlightMode ? 'var(--accent-warning-text)' : 'var(--text-secondary)'
            }}
            title="切換關鍵字螢光筆高亮"
          >
            <Lightbulb size={13} style={{ color: highlightMode ? '#f59e0b' : 'inherit' }} />
            <span className="hidden sm:inline">{highlightMode ? '螢光筆' : '螢光筆關'}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="btn-outline p-1.5 rounded-lg text-xs flex items-center gap-1"
            title="列印或另存為潔淨 PDF 講義 (快捷鍵: P)"
          >
            <Printer size={13} />
            <span className="hidden sm:inline">列印</span>
          </button>

          <button
            onClick={toggleReadingTheme}
            className="btn-outline p-1.5 rounded-lg text-xs flex items-center gap-1"
            title={`切換閱讀護眼底色 (目前: ${readingTheme === 'normal' ? '標準' : readingTheme === 'sepia' ? '羊皮紙' : '護眼綠'})`}
          >
            <Palette size={13} />
            <span className="hidden sm:inline">
              {readingTheme === 'normal' ? '護眼' : readingTheme === 'sepia' ? '📜 羊皮紙' : '🌿 柔綠'}
            </span>
          </button>

          <button
            onClick={handleShare}
            className="btn-outline p-1.5 rounded-lg text-xs"
            title="複製此單元連結分享"
          >
            {copied ? <Check size={14} style={{ color: 'var(--accent-success)' }} /> : <Share2 size={14} />}
          </button>
        </div>
      </div>

      {/* 🌟 Lesson Hero Showcase Banner (單元核心沉浸式圖文導覽看板) */}
      {currentUnit && (
        <div className="lesson-hero-banner">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              {currentSubject && (
                <div className="flex-shrink-0 mt-1">
                  <SubjectIconBadge id={currentSubject.id} size="lg" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span 
                    className="badge text-xs font-bold px-2 py-0.5"
                    style={{
                      backgroundColor: currentSubject ? `${currentSubject.color}25` : 'var(--accent-soft)',
                      color: currentSubject?.color || 'var(--accent-primary)'
                    }}
                  >
                    {currentSubject?.name || '國小六年級'} • {currentUnit.term === '6-down' ? '6年級下學期' : '6年級上學期'}
                  </span>
                  <span className="badge badge-accent text-xs flex items-center gap-1">
                    <Timer size={12} /> 約 {readTimeMin} 分鐘速成
                  </span>
                  {matchedLab && (
                    <span 
                      className="badge text-xs font-bold px-2 py-0.5 flex items-center gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                    >
                      <FlaskConical size={12} /> 配套互動實驗室
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-primary m-0 tracking-tight">
                  {currentUnit.title}
                </h1>

                {currentUnit.description && (
                  <p className="text-sm text-secondary mt-2 mb-0 line-clamp-2 max-w-2xl leading-relaxed">
                    {currentUnit.description}
                  </p>
                )}

                {/* 核心考點概念標籤 (點擊可查看秒懂釋義與考前 Tips) */}
                {currentUnit.keyConcepts && currentUnit.keyConcepts.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap mt-3">
                    <span className="text-xs text-tertiary flex items-center gap-1 mr-1">
                      <Sparkles size={12} className="text-amber-500" />
                      核心考點：
                    </span>
                    {currentUnit.keyConcepts.map((concept, cIdx) => {
                      const termData = findGlossaryTerm(concept);
                      return (
                        <button 
                          key={cIdx}
                          onClick={() => {
                            if (termData) {
                              setActiveGlossary(termData);
                            } else {
                              setActiveGlossary({
                                term: concept,
                                def: `小六 ${currentSubject?.name || '學科'} 核心考點「${concept}」，段考常結合情境題與典型計算進行綜合測驗。`,
                                tip: '💡 建議詳讀下方重點整理、範例解題與避坑指南，強化融會貫通！'
                              });
                            }
                            playSound('ios_tap');
                          }}
                          className="text-xs px-2.5 py-0.5 rounded-full font-medium cursor-pointer hover:scale-105 hover:border-amber-400 hover:text-amber-500 transition-all flex items-center gap-1"
                          style={{
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-light)'
                          }}
                          title="點擊查看核心概念釋義與名師秘訣"
                        >
                          <span>{concept}</span>
                          <span className="text-[10px] text-amber-500 opacity-80">💡</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Action Navigation Buttons */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap md:flex-col gap-2 w-full md:w-auto flex-shrink-0">
              <button
                onClick={scrollToSummaryTable}
                className="hero-action-chip justify-center md:justify-start"
                title="直達單元核心速查表"
              >
                <Zap size={14} className="text-amber-500" />
                <span>重點速查表</span>
              </button>

              {currentSubject && (
                <button
                  onClick={() => {
                    const sem = currentUnit.semester || '6A';
                    navigate(`/exam-notes/${currentSubject.id}/${sem}/${reviewScope || 'all'}#note-${unitId}`);
                  }}
                  className="hero-action-chip flex-1 md:flex-initial"
                  title="閱讀與下載章節講義與考前重點筆記"
                >
                  <FileText size={14} className="text-indigo-500" />
                  <span>章節講義 PDF</span>
                </button>
              )}

              {matchedLab && (
                <button
                  onClick={() => navigate(`/labs/${matchedLab.id}`)}
                  className="hero-action-chip flex-1 md:flex-initial"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                    color: '#10b981'
                  }}
                  title={`開啟對應實驗：${matchedLab.title}`}
                >
                  <FlaskConical size={14} />
                  <span>實做實驗模擬</span>
                </button>
              )}

              <button
                onClick={() => {
                  setIsDuolingoModalOpen(true);
                  playSound('ios_tap');
                }}
                className="hero-action-chip flex-1 md:flex-initial"
                style={{
                  backgroundColor: 'rgba(22, 163, 74, 0.14)',
                  borderColor: 'rgba(22, 163, 74, 0.4)',
                  color: '#16a34a',
                  fontWeight: 800
                }}
                title="開啟本單元互動學習遊戲 (字塊/配對/填空/聽力)"
              >
                <span>🎮 互動學習遊戲</span>
              </button>

              <button
                onClick={() => navigate(`/quiz/${unitId}`)}
                className="hero-action-chip flex-1 md:flex-initial"
                style={{
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  borderColor: 'rgba(59, 130, 246, 0.3)',
                  color: 'var(--accent-primary)'
                }}
                title="前往本單元隨堂測驗"
              >
                <CheckCircle2 size={14} />
                <span>隨堂觀念測驗</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🖥️ Desktop Multi-Column Widescreen Presentation Layout Container */}
      <div className={`lesson-stage-grid ${widescreenMode ? 'is-widescreen' : 'is-standard'}`}>

        {/* 🧭 Left Sticky Navigation & TOC Sidebar (Desktop Widescreen Mode Only) */}
        {widescreenMode && (
          <aside className="lesson-sidebar-left hidden lg:block">
            {/* Unit Info & Mastered Progress Card */}
            <div className="card p-4 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                {currentSubject && <SubjectIconBadge id={currentSubject.id} size="sm" />}
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-tertiary truncate">
                    {currentSubject?.name} • {currentUnit.term === '6-down' ? '6年級下學期' : '6年級上學期'}
                  </div>
                  <h4 className="text-xs font-black text-primary truncate m-0">
                    {currentUnit.title}
                  </h4>
                </div>
              </div>

              {/* Reading Progress */}
              <div className="space-y-1.5 pt-2 border-t border-light">
                <div className="flex justify-between text-[11px] font-bold text-secondary">
                  <span>閱讀進度</span>
                  <span className="text-blue-600 dark:text-blue-400 font-mono">{Math.round(scrollProgress)}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${scrollProgress}%` }}
                  />
                </div>
              </div>

              {/* Mastered Section Counter */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-secondary font-medium">
                <span>小節掌握度：</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {masteredSections.length} / {sections.length} 節
                </span>
              </div>
            </div>

            {/* Sticky Table of Contents (TOC) with Real-time ScrollSpy */}
            {sections.length > 0 && (
              <div className="card p-3.5 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-light">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                    <ListChecks size={14} className="text-blue-500" />
                    <span>章節目錄導引</span>
                  </div>
                  <span className="text-[10px] text-tertiary font-mono">
                    {sections.length} 個重點
                  </span>
                </div>

                <div className="space-y-1 max-h-[340px] overflow-y-auto pr-1 custom-thin-scrollbar">
                  {sections.map((sec, idx) => {
                    const isActive = activeSectionId === sec.id;
                    const isMastered = masteredSections.includes(sec.id);
                    const iconInfo = getSectionIconInfo(sec.title);
                    const SecIcon = iconInfo.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => scrollToSection(sec.id)}
                        className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between gap-1.5 transition-all ${
                          isActive 
                            ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800' 
                            : 'hover:bg-tertiary text-secondary'
                        }`}
                      >
                        <span className="truncate flex items-center gap-1.5">
                          <SecIcon size={12} style={{ color: isActive ? '#3b82f6' : iconInfo.color }} />
                          <span className="truncate">{sec.shortLabel}</span>
                        </span>
                        {isMastered && (
                          <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Core Concepts Micro-Glossary Trigger Chips */}
            {currentUnit.keyConcepts && currentUnit.keyConcepts.length > 0 && (
              <div className="card p-3.5 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
                <div className="flex items-center gap-1.5 text-xs font-bold text-primary mb-2">
                  <Sparkles size={13} className="text-amber-500" />
                  <span>核心考點釋義庫</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentUnit.keyConcepts.map((concept, cIdx) => {
                    const termData = findGlossaryTerm(concept);
                    return (
                      <button
                        key={cIdx}
                        onClick={() => {
                          if (termData) {
                            setActiveGlossary(termData);
                          } else {
                            setActiveGlossary({
                              term: concept,
                              def: `小六 ${currentSubject?.name || '學科'} 核心考點「${concept}」，段考常結合情境題與典型計算進行綜合測驗。`,
                              tip: '💡 建議詳讀下方重點整理、範例解題與避坑指南，強化融會貫通！'
                            });
                          }
                          playSound('ios_tap');
                        }}
                        className="text-[11px] px-2 py-1 rounded-lg border border-light bg-tertiary hover:border-amber-400 hover:text-amber-500 transition-colors text-secondary font-medium flex items-center gap-1"
                      >
                        <span>{concept}</span>
                        <span className="text-[9px] text-amber-500">💡</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick View Controls */}
            <div className="p-3 rounded-2xl border border-light bg-tertiary text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-secondary font-bold">⚡ 考點速讀</span>
                <button
                  onClick={() => setQuickScanMode(!quickScanMode)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${quickScanMode ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-secondary'}`}
                >
                  {quickScanMode ? '開啟中' : '關閉'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary font-bold">💡 重點螢光筆</span>
                <button
                  onClick={() => setHighlightMode(!highlightMode)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${highlightMode ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-secondary'}`}
                >
                  {highlightMode ? '開啟中' : '關閉'}
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* 🏛️ Center Main Stage (Expansive Core Lecture Content) */}
        <main className="lesson-stage-center min-w-0">
          {/* Quick Scan Active Banner */}
          {quickScanMode && (
            <div className="quick-scan-active-banner">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-300">
                <Zap size={16} className="fill-amber-500 text-amber-500 animate-pulse flex-shrink-0" />
                <span>⚡ 考點速讀模式已啟用：已為您高亮核心考點、公式框與避坑陷阱，快速吸收段考精華！</span>
              </div>
              <button 
                onClick={() => setQuickScanMode(false)}
                className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 font-bold transition-colors flex-shrink-0"
              >
                切回精讀
              </button>
            </div>
          )}

          {/* 4-Stage Guided Roadmap Stepper for Unfamiliar Students */}
          {sections.length > 0 && (
            <LearningRoadmapStepper
              sections={sections}
              activeSectionId={activeSectionId}
              onJumpToSection={scrollToSection}
            />
          )}

          {reviewScope && currentSubject && (
            <ExamUnitReview
              key={unitId}
              unitId={unitId}
              handoutRoute={`/exam-notes/${currentSubject.id}/${currentUnit.semester}/${reviewScope}#note-${unitId}`}
            />
          )}

          {/* 🎓 108 課綱六年級名師深度研經考點錦囊 */}
          <LessonDeepStudyDossier
            unitId={unitId}
            unitTitle={currentUnit.title}
            bridgeData={bridgeData}
            competencyCode={currentUnit.competencyCode || '108課綱核心素養'}
          />

          {/* Synthesized Concept Knowledge Bridge & Prerequisites Map */}
          <ConceptKnowledgeBridge
            unitId={unitId}
            subjectId={currentSubject?.id || ''}
            unitTitle={currentUnit.title}
          />

          {/* 👑 一頁式頂標視覺圖卡海報與五標掌握度圓環 */}
          <LessonTopStandardInfographic
            unitId={unitId}
            unitTitle={currentUnit.title}
            subjectName={currentSubject?.shortName || currentSubject?.name || ''}
            masteredConcepts={masteredConcepts}
            questRefreshKey={questRefreshKey}
          />

          {/* 📊 視覺化知識圖表與多維度比較矩陣 */}
          <LessonVisualInfographicDeck
            unitId={currentUnit.id}
            unitTitle={currentUnit.title}
            subjectName={currentSubject?.shortName || currentSubject?.name || ''}
            keyConcepts={currentUnit.keyConcepts || []}
            bridgeData={bridgeData}
            masteredConcepts={masteredConcepts}
            onToggleConcept={toggleConceptMastery}
          />

      {/* Interactive Companion Mascot Pet */}
      <LessonCompanionPet 
        scrollProgress={scrollProgress}
        masteredCount={masteredConcepts.length}
        totalConcepts={currentUnit.keyConcepts?.length || 4}
        subjectId={currentSubject?.id || ''}
      />

      {/* 30-Second Scaffolding Quick Concepts Card with Interactive Checklist */}
      {currentUnit.keyConcepts && currentUnit.keyConcepts.length > 0 && (
        <div 
          className="card mb-3 overflow-hidden" 
          style={{ 
            padding: '0',
            borderRadius: 'var(--radius-lg)',
            border: '1.5px solid var(--border-light)',
            backgroundColor: 'var(--bg-secondary)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div 
            onClick={() => setQuickSummaryOpen(!quickSummaryOpen)}
            className="flex justify-between items-center cursor-pointer select-none"
            style={{
              padding: '12px 18px',
              backgroundColor: 'var(--bg-tertiary)',
              borderBottom: quickSummaryOpen ? '1px solid var(--border-light)' : 'none'
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              <ShieldCheck size={16} style={{ color: 'var(--accent-primary)' }} />
              <span>30 秒核心考點自評打卡</span>
              <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>零基礎必看</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-secondary">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                已掌握 {masteredConcepts.length} / {currentUnit.keyConcepts.length}
              </span>
              {quickSummaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </div>

          {quickSummaryOpen && (
            <div style={{ padding: '16px 20px', background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.03) 0%, rgba(16, 185, 129, 0.03) 100%)' }}>
              <p className="text-xs text-secondary mb-2.5">
                點擊下方考點即可<strong>打卡標記掌握</strong>！搞懂這幾個關鍵詞，段考題就能迎刃而解：
              </p>
              <div className="flex flex-wrap gap-2">
                {currentUnit.keyConcepts.map((concept, idx) => {
                  const isMastered = masteredConcepts.includes(concept);
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleConceptMastery(concept)}
                      className={`concept-checklist-pill ${isMastered ? 'mastered' : ''}`}
                      title={isMastered ? '已掌握此考點 (點擊取消)' : '點擊標記掌握 (+15 XP, +5 🪙)'}
                    >
                      {isMastered ? (
                        <CheckCircle2 size={14} style={{ color: 'var(--accent-success)' }} />
                      ) : (
                        <Sparkles size={13} className="text-amber-500" />
                      )}
                      <span>{concept}</span>
                      {isMastered && <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">已打卡</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Section Jump Navigation Bar with Real-time ScrollSpy */}
      {sections.length > 0 && (
        <div 
          className="card mb-5 lesson-section-nav-card"
          style={{
            padding: '12px 16px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            border: '1.5px solid var(--border-light)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              <Layers size={14} style={{ color: 'var(--accent-primary)' }} />
              <span>單元章節快速導航・點擊直達重點板塊：</span>
            </div>
            {currentActiveSectionObj && (
              <span className="text-xs text-blue-600 dark:text-blue-400 font-bold hidden sm:inline flex items-center gap-1">
                <Compass size={13} className="text-blue-500" />
                <span>當前位置：{currentActiveSectionObj.shortLabel}</span>
              </span>
            )}
          </div>
          <div className="lesson-section-nav-pills flex flex-wrap gap-1.5">
            {sections.map((sec, idx) => {
              const isSummary = sec.shortLabel.includes('重點') || sec.shortLabel.includes('速查') || sec.title.includes('表格') || sec.title.includes('公式');
              const isActive = activeSectionId === sec.id;
              const isMastered = masteredSections.includes(sec.id);
              const iconInfo = getSectionIconInfo(sec.title);
              const SectionIcon = iconInfo.icon;

              return (
                <button
                  key={idx}
                  className={`section-nav-pill ${isActive ? 'active-spy-pill' : ''} ${isSummary ? 'highlight-summary-pill' : ''}`}
                  onClick={() => scrollToSection(sec.id)}
                  title={`點擊直達：${sec.title}`}
                >
                  <span className="pill-icon flex items-center justify-center">
                    {isMastered ? (
                      <CheckCircle2 size={13} className="text-emerald-500" />
                    ) : (
                      <SectionIcon size={13} style={{ color: iconInfo.color }} />
                    )}
                  </span>
                  <span className="pill-text">{sec.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Embedded PhET Dynamic STEM & Language Mini-Lab */}
      <LessonMiniLabWidget unitId={unitId} subjectId={currentSubject?.id || ''} />

      {/* Universal Speech / Audio Companion Bar */}
      {isEnglishSubject ? (
        <>
          <div className="english-speed-sticky-bar animate-fade-in">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="speed-badge-pill">
                <Volume2 size={16} />
                <span>英文朗讀語速設定：</span>
              </span>
              <div className="speed-selector-group">
                {[
                  { label: '🐢 0.75x 慢速跟讀', val: 0.75 },
                  { label: '🎯 1.0x 標準美式', val: 1.0 },
                  { label: '🚀 1.25x 挑戰進階', val: 1.25 },
                  { label: '⚡ 1.5x 快速聽力', val: 1.5 }
                ].map(s => (
                  <button
                    key={s.val}
                    className={`speed-btn ${speechRate === s.val ? 'active' : ''}`}
                    onClick={() => {
                      setSpeechRate(s.val);
                      speechEngine.setRate(s.val);
                    }}
                    title={`將全站英文發音速度設為 ${s.val}x`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isPlaying && (
                <button className="btn-audio-stop" onClick={() => speechEngine.stop()}>
                  <Square size={12} style={{ fill: 'currentColor' }} />
                  <span>停止朗讀</span>
                </button>
              )}
              <span className="text-xs text-secondary hidden sm:inline">
                💡 點擊課文內任何例句、單字或表格 🔊 皆以此語速播放
              </span>
            </div>
          </div>
          <EnglishAudioStudio unitId={unitId} />
        </>
      ) : (
        <div 
          className="card mb-4 p-3 flex items-center justify-between flex-wrap gap-2 animate-fade-in"
          style={{ 
            backgroundColor: 'var(--bg-secondary)', 
            border: '1.5px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <div className="flex items-center gap-2">
            <span className="badge badge-accent flex items-center gap-1 font-bold text-xs">
              <Headphones size={14} />
              <span>🎙️ 全科學力語音伴讀</span>
            </span>
            <span className="text-xs text-secondary hidden md:inline">
              支援臺灣國語發音，點擊右側即可聆聽本課導讀，劃選任一段落亦可發音
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleUniversalSpeech}
              className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 rounded-lg font-bold"
            >
              {isPlaying ? (
                <>
                  <Square size={12} style={{ fill: 'white' }} />
                  <span>停止朗讀</span>
                </>
              ) : (
                <>
                  <Volume2 size={14} />
                  <span>🔊 語音導讀本課核心</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Main Core Generated Lesson Content */}
      {loading ? (
        <div className="card text-center py-12">
          <Sparkles className="animate-spin mb-2 mx-auto text-primary" size={32} />
          <p className="text-secondary">載入深度圖解教學內容中...</p>
        </div>
      ) : (
        <div
          className="card markdown-body lesson-markdown-card animate-fade-in"
          style={{
            boxShadow: 'var(--shadow-sm)',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-xl)',
            border: '1.5px solid var(--border-light)'
          }}
        >
          {isEnglishSubject && (
            <div 
              className="flex items-center gap-2 mb-4 p-3 rounded-lg text-xs font-semibold"
              style={{
                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                border: '1px solid rgba(37, 99, 235, 0.2)',
                color: 'var(--accent-primary)'
              }}
            >
              <Volume2 size={16} />
              <span>💡 英語全篇語音指南：課文中所有表格、例句、對話與粗體字皆附有「🔊 聽發音」按鈕，劃詞亦可即時聆聽！</span>
            </div>
          )}

          {/* 🖼️ 本課插圖與視覺圖表畫廊快覽 (點擊任一插圖即刻開啟高清放大檢視) */}
          {lessonImages.length > 0 && (
            <div
              className="mb-6 p-3.5 rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                borderColor: 'var(--border-light)'
              }}
            >
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  <ImageIcon size={14} style={{ color: 'var(--accent-primary)' }} />
                  <span>🖼️ 本課教學插圖與視覺圖表畫廊（共 {lessonImages.length} 幅高清圖解）</span>
                </div>
                <span className="text-[11px] text-secondary">
                  🔍 點擊任一圖卡即可開啟全螢幕高清放大燈箱
                </span>
              </div>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-3">
                {lessonImages.map((imgItem, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImage({ src: imgItem.src, alt: imgItem.alt })}
                    className="min-w-0 text-left p-2 rounded-xl border transition-shadow hover:shadow-md flex flex-col gap-2"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderColor: 'var(--border-light)'
                    }}
                    title={`點擊放大檢視：${imgItem.alt}`}
                  >
                    <div className="w-full aspect-[4/3] rounded-lg bg-slate-900 p-1.5 flex items-center justify-center">
                      <img
                        src={imgItem.src}
                        alt={imgItem.alt}
                        className="w-full h-full object-contain"
                        loading="lazy"
                      />
                    </div>
                    <div className="text-xs font-bold wrap-anywhere w-full" style={{ color: 'var(--text-primary)' }}>
                      {imgItem.alt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeLessonDisclosures, [rehypeKatex, { strict: false, throwOnError: false }]]}
            components={{
              h2: ({ node, children, ...props }) => {
                const rawText = extractTextFromNode(node) || String(children);
                const slug = createSlug(rawText);
                const isMastered = masteredSections.includes(slug);
                const iconInfo = getSectionIconInfo(rawText);
                const H2Icon = iconInfo.icon;

                return (
                  <div className="lesson-section-h2-container my-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h2 id={slug} className="lesson-section-h2 flex items-center" style={{ flex: 1, margin: 0 }} {...props}>
                        <span 
                          className="lesson-section-h2-icon-badge" 
                          style={{ backgroundColor: iconInfo.bg, color: iconInfo.color }}
                          title={iconInfo.label}
                        >
                          <H2Icon size={16} />
                        </span>
                        <span>{children}</span>
                      </h2>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => toggleSectionMastery(slug, rawText)}
                          className={`text-xs py-1 px-3 rounded-full font-bold transition-all flex items-center gap-1 ${
                            isMastered 
                              ? 'bg-emerald-500 text-white shadow-sm' 
                              : 'btn-outline border-slate-300 text-secondary hover:text-primary hover:border-emerald-500'
                          }`}
                          title={isMastered ? '已標記掌握本小節 (點擊取消)' : '點擊標記本節已融會貫通 (+10 XP)'}
                        >
                          <CheckCircle2 size={13} />
                          <span>{isMastered ? '本節已掌握' : '標記掌握'}</span>
                        </button>

                        <button
                          onClick={() => {
                            const lang = isEnglishSubject ? 'en-US' : 'zh-TW';
                            speechEngine.speak(rawText, { lang });
                          }}
                          className="btn-outline flex items-center gap-1 text-xs py-1 px-2.5 rounded-full"
                          style={{ fontSize: '0.75rem', borderColor: 'var(--border-strong)', flexShrink: 0 }}
                          title={`朗讀此章節標題：${rawText}`}
                        >
                          <Volume2 size={13} style={{ color: 'var(--accent-primary)' }} />
                          <span className="hidden sm:inline">伴讀</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              },
              img: ({ _node, src, alt, ...props }) => {
                let normalizedSrc = src || '';
                const baseUrl = import.meta.env.BASE_URL || '/';
                const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

                if (normalizedSrc.startsWith('./images/')) {
                  normalizedSrc = cleanBase + 'images/' + normalizedSrc.slice(9);
                } else if (normalizedSrc.startsWith('/images/')) {
                  normalizedSrc = cleanBase + 'images/' + normalizedSrc.slice(8);
                } else if (normalizedSrc.startsWith('images/')) {
                  normalizedSrc = cleanBase + 'images/' + normalizedSrc.slice(7);
                }

                return (
                  <figure className="lesson-visual-figure">
                    <div 
                      className="lesson-visual-img-container"
                      onClick={() => setLightboxImage({ src: normalizedSrc, alt: alt || '圖解' })}
                      title="點擊開啟高清放大燈箱檢視"
                    >
                      <img 
                        src={normalizedSrc} 
                        alt={alt || '教學圖解'} 
                        onError={(e) => {
                          if (!e.target.dataset.triedSvg && (normalizedSrc.endsWith('.jpg') || normalizedSrc.endsWith('.png'))) {
                            e.target.dataset.triedSvg = 'true';
                            e.target.src = normalizedSrc.replace(/\.(jpg|png)$/, '.svg');
                            return;
                          }
                          e.target.style.display = 'none';
                          const fallbackEl = e.target.nextSibling;
                          if (fallbackEl) fallbackEl.style.display = 'flex';
                        }}
                        {...props} 
                      />
                      <div className="lesson-img-fallback-card" style={{ display: 'none' }}>
                        <div style={{ fontSize: '2.5rem' }}>📐 🎨</div>
                        <div className="font-bold text-xs" style={{ color: 'var(--accent-primary)' }}>
                          視覺核心概念圖解：{alt || '知識結構'}
                        </div>
                        <div className="text-[11px] text-secondary">
                          點擊開啟高清檢視
                        </div>
                      </div>
                      <div className="lesson-visual-zoom-badge">
                        <ZoomIn size={13} />
                        <span>點擊放大檢視</span>
                      </div>
                    </div>
                    {alt && (
                      <figcaption className="lesson-visual-figcaption">
                        <ImageIcon size={14} style={{ color: 'var(--accent-primary)' }} />
                        <span>{alt}</span>
                      </figcaption>
                    )}
                  </figure>
                );
              },
              p: ({ node, children, ...props }) => {
                const rawText = extractTextFromNode(node) || '';
                
                // 1. Detect interactive misconception block: ❌ ... ✅ ...
                if (rawText.includes('❌') && (rawText.includes('迷思') || rawText.includes('錯誤觀念') || rawText.includes('正確觀念'))) {
                  const parts = rawText.split(/✅\s*(?:\*\*正確觀念[:：]?\*\*[:：]?|正確觀念[:：]?)/);
                  if (parts.length >= 2) {
                    const mythText = parts[0].replace(/^❌\s*(?:\*\*迷思\s*\d*[:：]?\*\*[:：]?|迷思\s*\d*[:：]?)/, '').trim();
                    const truthText = parts[1].trim();
                    return (
                      <InteractiveMisconceptionCard 
                        mythText={mythText} 
                        truthText={truthText} 
                        isEnglish={isEnglishSubject}
                      />
                    );
                  }
                }

                // 2. Detect answer and explanation spoiler block
                const isAnswerOrExpl = (
                  rawText.startsWith('**答案**') || 
                  rawText.startsWith('**解答**') || 
                  rawText.startsWith('答案：') || 
                  rawText.startsWith('解答：') ||
                  rawText.includes('**詳細解析**') ||
                  rawText.includes('💡 【詳細解析與解答】')
                );

                if (isAnswerOrExpl) {
                  return (
                    <InteractiveAnswerToggle 
                      rawText={rawText} 
                      isEnglish={isEnglishSubject}
                    >
                      <p onDoubleClick={handleParagraphDoubleClick} title="💡 雙擊為此段落飄心點讚 ❤️" {...props}>{children}</p>
                    </InteractiveAnswerToggle>
                  );
                }

                // 圖片會被渲染成 <figure>，不能放在 <p> 裡，改用 <div> 包裝
                const ParagraphTag = node?.children?.some(c => c.type === 'element' && c.tagName === 'img') ? 'div' : 'p';
                return (
                  <ParagraphTag
                    onDoubleClick={handleParagraphDoubleClick}
                    title="💡 雙擊為此段落飄心點讚 ❤️"
                    {...props}
                  >
                    {children}
                  </ParagraphTag>
                );
              },
              details: ({ _node, children, ...props }) => {
                return (
                  <details {...props} className="lesson-custom-details animate-fade-in">
                    {children}
                  </details>
                );
              },
              table: ({ node, ...props }) => {
                const rawText = extractTextFromNode(node) || '';
                const tableId = rawText.slice(0, 15);
                return (
                  <div className="lesson-table-container">
                    <div className="table-top-indicator flex justify-between items-center">
                      <span className="table-top-badge flex items-center gap-1.5">
                        <TableIcon size={13} style={{ color: 'var(--accent-primary)' }} />
                        <span>📊 重點歸納與公式對照表 (Key Knowledge & Formulas)</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="table-scroll-hint hidden sm:inline text-xs text-secondary">
                          💡 考前必背精華
                        </span>
                        <button
                          onClick={() => handleCopyDiagram(rawText, tableId)}
                          className="table-copy-btn text-xs flex items-center gap-1"
                          title="複製表格內容"
                        >
                          {copiedCodeId === tableId ? (
                            <>
                              <Check size={12} style={{ color: 'var(--accent-success)' }} />
                              <span>已複製</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>複製表格</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="table-scroll-inner">
                      <table {...props} />
                    </div>
                  </div>
                );
              },
              td: ({ node, children, ...props }) => {
                if (!isEnglishSubject) return <td {...props}>{children}</td>;

                const rawText = extractTextFromNode(node);
                const engSentence = extractEnglishSentence(rawText);

                return (
                  <td {...props}>
                    {children}
                    {engSentence && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speechEngine.speak(engSentence);
                        }}
                        className="table-speech-trigger"
                        title={`🔊 點擊聆聽此格英文發音: "${engSentence}"`}
                      >
                        <Volume2 size={12} />
                      </button>
                    )}
                  </td>
                );
              },
              h3: ({ node, children, ...props }) => {
                const rawText = extractTextFromNode(node) || String(children);
                if (rawText.includes('範例') || rawText.includes('例題')) {
                  return (
                    <div className="lesson-example-h3-banner flex items-center gap-2 mt-7 mb-3 p-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300 dark:border-amber-800">
                      <span className="badge badge-accent text-xs font-bold py-0.5 px-2 bg-amber-500 text-white">📝 實戰演練例題</span>
                      <h3 className="text-base font-bold text-primary m-0" {...props}>{children}</h3>
                    </div>
                  );
                }
                return <h3 {...props}>{children}</h3>;
              },
              ul: ({ node, children, ...props }) => {
                const rawText = extractTextFromNode(node);
                if (rawText.includes('題目情境') && (rawText.includes('思考關鍵') || rawText.includes('詳盡步驟') || rawText.includes('解題步驟'))) {
                  return (
                    <ProblemSolvingScaffold rawText={rawText} isEnglish={isEnglishSubject}>
                      {children}
                    </ProblemSolvingScaffold>
                  );
                }
                return <ul {...props}>{children}</ul>;
              },
              li: ({ node, children, ...props }) => {
                const rawText = extractTextFromNode(node);
                
                if (rawText.startsWith('**詳細解析**') || rawText.startsWith('**答案**') || rawText.startsWith('解答：')) {
                  return (
                    <li {...props} style={{ listStyle: 'none' }}>
                      <InteractiveAnswerToggle rawText={rawText} isEnglish={isEnglishSubject}>
                        <span>{children}</span>
                      </InteractiveAnswerToggle>
                    </li>
                  );
                }

                if (!isEnglishSubject) return <li {...props}>{children}</li>;

                const engSentence = extractEnglishSentence(rawText);

                return (
                  <li {...props}>
                    <span>{children}</span>
                    {engSentence && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speechEngine.speak(engSentence);
                        }}
                        className="inline-pronounce-btn"
                        style={{ marginLeft: '8px' }}
                        title={`🔊 點擊聆聽此例句發音: "${engSentence}"`}
                      >
                        <Volume2 size={11} />
                        <span>聽例句</span>
                      </button>
                    )}
                  </li>
                );
              },
              blockquote: ({ node, children, ...props }) => {
                const rawText = extractTextFromNode(node);
                const engSentence = extractEnglishSentence(rawText);

                return (
                  <blockquote className="dialogue-bubble-quote" {...props}>
                    <div className="flex items-start gap-3 w-full">
                      <div 
                        className="rounded-full p-2 flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-primary)'
                        }}
                        title="教師教學叮嚀與核心對話"
                      >
                        <GraduationCap size={18} />
                      </div>
                      <div style={{ flex: 1 }}>{children}</div>
                      {isEnglishSubject && engSentence ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speechEngine.speak(engSentence);
                          }}
                          className="btn-outline flex items-center gap-1 text-xs"
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            flexShrink: 0,
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary)',
                            fontWeight: 700
                          }}
                          title={`點擊聆聽此段對話: "${engSentence}"`}
                        >
                          <Volume2 size={13} />
                          <span>聽對話</span>
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speechEngine.speak(rawText, { lang: 'zh-TW' });
                          }}
                          className="btn-outline flex items-center gap-1 text-xs"
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            flexShrink: 0,
                            backgroundColor: 'var(--accent-soft)',
                            borderColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary)',
                            fontWeight: 700
                          }}
                          title="聆聽老師叮嚀語音"
                        >
                          <Volume2 size={13} />
                          <span>聽叮嚀</span>
                        </button>
                      )}
                    </div>
                  </blockquote>
                );
              },
              em: ({ _node, children, ...props }) => {
                const text = String(children);
                const isEnglish = isEnglishSubject && /[a-zA-Z]{2,}/.test(text);

                return (
                  <em 
                    className={isEnglish ? 'cursor-pointer hover:text-primary transition-colors' : ''}
                    onClick={() => {
                      if (isEnglish) speechEngine.speak(text);
                    }}
                    title={isEnglish ? `🔊 點擊聆聽發音: "${text}"` : undefined}
                    {...props}
                  >
                    {children}
                    {isEnglish && (
                      <Volume2 size={11} style={{ display: 'inline', marginLeft: '2px', opacity: 0.7, verticalAlign: 'middle' }} />
                    )}
                  </em>
                );
              },
              code: ({ _node, inline, className, children, ...props }) => {
                const textContent = String(children).replace(/\n$/, '');
                // react-markdown v10 不再傳 inline：沒有語言標記、內容又沒有換行的就是行內程式碼
                const isInlineCode = inline ?? (!className && !String(children).includes('\n'));

                if (isInlineCode) {
                  const isEnglish = isEnglishSubject && /^[a-zA-Z0-9\s',.?!/-]+$/.test(textContent.trim());

                  return (
                    <code 
                      className={`inline-code-pill ${isEnglish ? 'cursor-pointer hover:opacity-80' : ''}`}
                      onClick={() => {
                        if (isEnglish) {
                          speechEngine.speak(textContent);
                        }
                      }}
                      title={isEnglish ? `🔊 點擊聆聽英文發音: "${textContent}"` : undefined}
                      {...props}
                    >
                      {children}
                      {isEnglish && (
                        <Volume2 size={11} style={{ display: 'inline', marginLeft: '4px', verticalAlign: 'middle', opacity: 0.7 }} />
                      )}
                    </code>
                  );
                }

                const cleanedDiagram = cleanDiagramText(textContent);
                return (
                  <div className="visual-diagram-card my-5">
                    <div className="diagram-header flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                        <BookOpen size={14} />
                        <span>🎨 視覺概念模型與圖解架構 (Visual Concept Diagram)</span>
                      </div>
                      <button
                        onClick={() => handleCopyDiagram(cleanedDiagram, cleanedDiagram.slice(0, 15))}
                        className="diagram-copy-btn text-xs flex items-center gap-1"
                        title="複製圖解內容"
                      >
                        {copiedCodeId === cleanedDiagram.slice(0, 15) ? (
                          <>
                            <Check size={12} style={{ color: 'var(--accent-success)' }} />
                            <span>已複製</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>複製圖解</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="diagram-pre">
                      <code className={className} {...props}>
                        {cleanedDiagram}
                      </code>
                    </pre>
                  </div>
                );
              }
            }}
          >
            {content}
          </ReactMarkdown>

          {/* Floating Text Selection Multi-Action Bubble */}
          {selectedTextBubble && (
            <div
              style={{
                position: 'absolute',
                top: `${selectedTextBubble.top}px`,
                left: `${selectedTextBubble.left}px`,
                zIndex: 9999
              }}
              className="animate-fade-in text-selection-action-bubble flex items-center gap-1.5 p-1.5 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700"
            >
              {/* Pronounce / Speak */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const lang = /[a-zA-Z]{2,}/.test(selectedTextBubble.text) ? 'en-US' : 'zh-TW';
                  speechEngine.speak(selectedTextBubble.text, { lang });
                }}
                className="bubble-action-btn"
                title="朗讀所選文字"
              >
                <Volume2 size={13} />
                <span>朗讀</span>
              </button>

              {/* Highlight colors */}
              <div className="flex items-center gap-1 px-1 border-l border-r border-slate-700">
                <button
                  onClick={(e) => { e.stopPropagation(); handleAddHighlight('yellow'); }}
                  className="w-5 h-5 rounded-full bg-amber-400 hover:scale-110 transition-transform"
                  title="劃黃色重點 (考點黃)"
                />
                <button
                  onClick={(e) => { e.stopPropagation(); handleAddHighlight('green'); }}
                  className="w-5 h-5 rounded-full bg-emerald-400 hover:scale-110 transition-transform"
                  title="劃綠色重點 (理解綠)"
                />
                <button
                  onClick={(e) => { e.stopPropagation(); handleAddHighlight('pink'); }}
                  className="w-5 h-5 rounded-full bg-rose-400 hover:scale-110 transition-transform"
                  title="劃粉色重點 (陷阱粉)"
                />
              </div>

              {/* Add to Notebook */}
              <button
                onClick={(e) => { e.stopPropagation(); handleAddSelectionToNote(); }}
                className="bubble-action-btn text-blue-300"
                title="將所選文字加入隨堂手寫筆記"
              >
                <PenTool size={12} />
                <span>入筆記</span>
              </button>

              {/* Copy */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(selectedTextBubble.text);
                  playSound('click');
                  setSelectedTextBubble(null);
                }}
                className="bubble-action-btn"
                title="複製文字"
              >
                <Copy size={12} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* 🎮 遊戲化五關卡實戰闖關評量 (4 階梯選擇題 + 1 知識點閃電配對) */}
      <LessonGamifiedMasteryQuest
        unitId={unitId}
        unitTitle={currentUnit.title}
        onQuestComplete={() => setQuestRefreshKey((k) => k + 1)}
      />

      {/* 5-Second Concept Pulse Check */}
      <LessonPulseCheck 
        unitId={unitId} 
        unitTitle={currentUnit.title} 
        keyConcepts={currentUnit.keyConcepts || []} 
      />

      {/* Bottom Action Footer: Growth-Mindset Celebration Card */}
      <div
        className="card mt-8 flex justify-between items-center flex-wrap gap-4"
        style={{
          padding: '24px 28px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1.5px solid var(--border-light)',
          borderTop: '4px solid var(--accent-success)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div className="flex items-start gap-4">
          {currentSubject && (
            <div className="flex-shrink-0 mt-0.5 hidden sm:block">
              <SubjectIconBadge id={currentSubject.id} size="md" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2" style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
              <Award size={20} style={{ color: 'var(--accent-success)' }} />
              <span>本課核心觀念已融會貫通！</span>
            </div>
            <div className="text-sm text-secondary" style={{ marginTop: '4px', lineHeight: 1.6 }}>
              太棒了！小節掌握度達 <strong>{masteredSections.length} / {sections.length || 4}</strong>，花 2 分鐘做 3 道隨堂小測驗，就能賺取 <strong style={{ color: 'var(--accent-success-text)' }}>+50 XP 經驗值</strong> 並解鎖榮譽勳章！
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {currentSubject && (
            <button 
              className="btn-outline flex items-center gap-1.5"
              onClick={() => {
                const sem = currentUnit.semester || '6A';
                navigate(`/exam-notes/${currentSubject.id}/${sem}/${reviewScope || 'all'}#note-${unitId}`);
              }}
              style={{
                padding: '12px 18px',
                fontSize: '0.92rem',
                fontWeight: 700,
                borderRadius: 'var(--radius-md)',
                borderColor: '#6366f1',
                color: '#6366f1'
              }}
              title="查看本單元考前重點筆記、版本提醒與段考題型練習"
            >
              <FileText size={16} /> 查看【{currentUnit?.title?.split('：')[1] || currentUnit?.title || '本單元'}】考前講義
            </button>
          )}

          {matchedLab && (
            <button 
              className="btn-outline flex items-center gap-1.5"
              onClick={() => navigate(`/labs?lab=${matchedLab.id}`)}
              style={{
                padding: '12px 18px',
                fontSize: '0.92rem',
                fontWeight: 700,
                borderRadius: 'var(--radius-md)',
                borderColor: matchedLab.color || '#10b981',
                color: matchedLab.color || '#10b981'
              }}
              title={`前往動態模擬實驗：${matchedLab.title}`}
            >
              <FlaskConical size={16} /> 動手做【{matchedLab.title.split(' ')[1] || matchedLab.title}】
            </button>
          )}

          {currentUnit.videoUrl && (
            <a 
              href={currentUnit.videoUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="btn-outline text-sm flex items-center gap-1"
              style={{ padding: '10px 18px', borderRadius: 'var(--radius-md)' }}
              title="前往推薦教育平台觀看相關教學影音"
            >
              <span>推薦延伸影音</span>
              <ExternalLink size={14} />
            </a>
          )}

          <button 
            className="btn-outline flex items-center gap-1.5"
            onClick={() => navigate('/top-standard')}
            style={{
              padding: '12px 18px',
              fontSize: '0.92rem',
              fontWeight: 800,
              borderRadius: 'var(--radius-md)',
              borderColor: '#d97706',
              color: '#b45309',
              backgroundColor: 'rgba(245, 158, 11, 0.08)'
            }}
            title="前往全版本教材對照與統測頂標攻略殿堂"
          >
            <Award size={16} /> 🏆 統測頂標與全版本攻略
          </button>

          <button 
            className="btn-primary flex items-center gap-2" 
            onClick={() => navigate(`/quiz/${unitId}`)}
            style={{
              padding: '12px 22px',
              fontSize: '0.95rem',
              fontWeight: 700,
              backgroundColor: 'var(--accent-success)',
              borderColor: 'var(--accent-success)',
              color: 'white',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
            }}
          >
            <CheckCircle2 size={18} /> 進入觀念小測驗 (+50 XP) →
          </button>

          <button 
            className="btn-primary flex items-center gap-2" 
            onClick={() => navigate(`/quiz/${unitId}?mode=challenge`)}
            style={{
              padding: '12px 22px',
              fontSize: '0.95rem',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
              border: 'none',
              color: 'white',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.35)'
            }}
            title="進行圖示壓軸題與進階素養模擬挑戰"
          >
            <Flame size={18} /> 進入單元模擬挑戰 (+100 XP)
          </button>
        </div>
      </div>

      {/* Next/Prev Unit Navigation */}
      <div className="flex justify-between items-center mt-6 pt-6 border-t border-light">
        {prevUnit ? (
          <button
            onClick={() => navigate(`/lesson/${prevUnit.id}`)}
            className="btn-outline flex items-center gap-2"
          >
            <ArrowLeft size={16} /> 
            <div className="text-left">
              <div className="text-xs text-tertiary">上一單元</div>
              <div className="font-bold text-sm">{prevUnit.title}</div>
            </div>
          </button>
        ) : (
          <div></div>
        )}
        
        {nextUnit ? (
          <button
            onClick={() => navigate(`/lesson/${nextUnit.id}`)}
            className="btn-primary flex items-center gap-2 bg-accent-soft text-accent-primary hover:bg-accent-primary hover:text-white"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)', border: 'none' }}
          >
            <div className="text-right">
              <div className="text-xs opacity-80">下一單元</div>
              <div className="font-bold text-sm">{nextUnit.title}</div>
            </div>
            <ArrowLeft size={16} style={{ transform: 'rotate(180deg)' }} />
          </button>
        ) : (
          <div></div>
        )}
      </div>
    </main>

    {/* 🛠️ Right Sticky Inspector & Workspace Dock (Widescreen xl screens Only) */}
    {widescreenMode && (
      <aside className="lesson-sidebar-right hidden xl:block">
        {/* Quick Cheat Sheet Card */}
        <div className="card p-4 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 mb-1.5">
            <Zap size={14} className="fill-amber-500" />
            <span>考前 1 分鐘極速秘笈</span>
          </div>
          <p className="text-[11px] text-secondary mb-3 leading-relaxed">
            快速瀏覽核心公式、名師避坑指引與單元重點速查表。
          </p>
          <button
            onClick={scrollToSummaryTable}
            className="w-full btn-outline text-xs py-1.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
          >
            <span>直達重點速查表</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Quick Scratchpad Card */}
        <div className="card p-4 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 mb-1.5">
            <PenTool size={14} />
            <span>隨堂計算草稿紙</span>
          </div>
          <p className="text-[11px] text-secondary mb-3 leading-relaxed">
            解題遇到計算？隨時開啟手寫草稿畫布與數字演練。
          </p>
          <button
            onClick={() => setIsScratchpadOpen(true)}
            className="w-full btn-primary text-xs py-1.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
          >
            <PenTool size={13} />
            <span>開啟草稿紙 ✍️</span>
          </button>
        </div>

        {/* Matched Lab Shortcut */}
        {matchedLab && (
          <div className="card p-4 rounded-2xl border mb-3.5 bg-secondary shadow-sm border-emerald-500/30">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">
              <FlaskConical size={14} />
              <span>配套互動實驗室</span>
            </div>
            <p className="text-[11px] text-secondary mb-3 leading-relaxed">
              {matchedLab.title}
            </p>
            <button
              onClick={() => navigate(`/labs/${matchedLab.id}`)}
              className="w-full text-xs py-1.5 px-3 rounded-xl font-bold bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-1.5 border border-emerald-500/30"
            >
              <FlaskConical size={13} />
              <span>實做實驗模擬 🔬</span>
            </button>
          </div>
        )}

        {/* Quick Quiz Launch Card */}
        <div className="card p-4 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1.5">
            <CheckCircle2 size={14} />
            <span>隨堂觀念測驗</span>
          </div>
          <p className="text-[11px] text-secondary mb-3 leading-relaxed">
            學完馬上小測驗！卡住可以看提示，答對獲 +20 XP。
          </p>
          <button
            onClick={() => navigate(`/quiz/${unitId}`)}
            className="w-full btn-primary text-xs py-1.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
          >
            <span>進入觀念測驗 ✏️</span>
          </button>
        </div>

        {/* Personal Highlights & Notes Card */}
        <div className="card p-4 rounded-2xl border mb-3.5 bg-secondary shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-secondary mb-1.5">
            <span className="flex items-center gap-1.5">
              <BookOpen size={13} />
              <span>隨堂手寫筆記</span>
            </span>
            <span className="text-[11px] text-amber-500 font-mono">
              {userHighlights.length} 條劃記
            </span>
          </div>
          <button
            onClick={() => setIsNotebookOpen(true)}
            className="w-full btn-outline text-xs py-1.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
          >
            <span>開啟筆記本抽屜</span>
          </button>
        </div>

        {/* PDF Notes Quick Link */}
        {currentSubject && (
          <button
            onClick={() => {
              const sem = currentUnit.semester || '6A';
              navigate(`/exam-notes/${currentSubject.id}/${sem}/${reviewScope || 'all'}#note-${unitId}`);
            }}
            className="w-full p-2.5 rounded-2xl border border-light text-xs font-bold text-secondary hover:text-primary hover:bg-tertiary transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-1.5">
              <FileText size={13} className="text-indigo-500" />
              <span>章節講義 PDF</span>
            </span>
            <ArrowRight size={13} />
          </button>
        )}
      </aside>
    )}

  </div>

  {/* 🚀 Sleek Floating Reader Control Dock (磨砂玻璃學習中控台) */}
  {showFloatingDock && (
        <div className="floating-reader-dock-wrapper animate-slide-up">
          <div className="floating-reader-dock flex items-center gap-1.5 p-1.5 rounded-full shadow-2xl">
            {/* TOC Popover Trigger */}
            <div className="relative">
              <button
                onClick={() => { setIsTocDrawerOpen(!isTocDrawerOpen); playSound('click'); }}
                className={`dock-btn ${isTocDrawerOpen ? 'active' : ''}`}
                title="單元章節目錄清單"
              >
                <ListChecks size={16} />
                <span className="hidden md:inline">目錄</span>
              </button>

              {isTocDrawerOpen && (
                <div 
                  className="absolute bottom-12 left-0 w-64 p-3 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 animate-scale-up z-50 max-h-72 overflow-y-auto"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-700 mb-2">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <ListChecks size={13} className="text-blue-400" />
                      <span>章節快速導航</span>
                    </span>
                    <button onClick={() => setIsTocDrawerOpen(false)} className="text-slate-400 hover:text-white">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {sections.map((s, idx) => {
                      const iconInfo = getSectionIconInfo(s.title);
                      const TocIcon = iconInfo.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            scrollToSection(s.id);
                            setIsTocDrawerOpen(false);
                          }}
                          className={`w-full text-left p-1.5 rounded-lg text-xs flex items-center justify-between gap-1 transition-colors ${
                            activeSectionId === s.id ? 'bg-blue-600 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          <span className="truncate flex items-center gap-1.5">
                            <TocIcon size={12} style={{ color: activeSectionId === s.id ? '#ffffff' : iconInfo.color }} />
                            <span>{s.shortLabel}</span>
                          </span>
                          {masteredSections.includes(s.id) && <CheckCircle2 size={12} className="text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Scratchpad Trigger */}
            <button
              onClick={() => { setIsScratchpadOpen(true); playSound('click'); }}
              className="dock-btn text-blue-500 hover:text-blue-600"
              title="隨堂計算草稿紙"
            >
              <PenTool size={16} />
              <span className="hidden md:inline">草稿</span>
            </button>

            {/* Notebook Trigger */}
            <button
              onClick={() => { setIsNotebookOpen(true); playSound('click'); }}
              className="dock-btn relative"
              title="隨堂個人筆記與劃記"
            >
              <BookOpen size={16} />
              <span className="hidden md:inline">筆記</span>
              {userHighlights.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>

            {/* Flashcards Trigger */}
            <button
              onClick={() => { setIsFlashcardsOpen(true); playSound('click'); }}
              className="dock-btn text-purple-500"
              title="速記翻牌卡"
            >
              <Zap size={16} />
              <span className="hidden md:inline">閃卡</span>
            </button>

            {/* Cheat Sheet Trigger */}
            <button
              onClick={() => { setIsCheatSheetOpen(true); playSound('click'); }}
              className="dock-btn text-amber-500"
              title="考前極速秘笈"
            >
              <FileText size={16} />
              <span className="hidden md:inline">秘笈</span>
            </button>

            {/* Visual Knowledge Hub Trigger */}
            <button
              onClick={() => { setIsKnowledgeHubOpen(true); playSound('click'); }}
              className="dock-btn text-emerald-500 font-bold"
              title="108 課綱知識點圖解卡"
            >
              <Lightbulb size={16} />
              <span className="hidden md:inline">知識圖鑑</span>
            </button>

            {/* Reading Theme Toggle */}
            <button
              onClick={toggleReadingTheme}
              className="dock-btn"
              title="切換閱讀護眼底色"
            >
              <Palette size={16} />
            </button>

            {/* TTS Toggle */}
            <button
              onClick={toggleUniversalSpeech}
              className={`dock-btn ${isPlaying ? 'text-blue-500 animate-pulse' : ''}`}
              title={isPlaying ? '停止朗讀' : '語音伴讀'}
            >
              {isPlaying ? <Square size={14} style={{ fill: 'currentColor' }} /> : <Volume2 size={16} />}
            </button>

            {/* Widescreen Toggle */}
            <button
              onClick={toggleWidescreenMode}
              className={`dock-btn ${widescreenMode ? 'text-indigo-500 font-bold' : ''}`}
              title={widescreenMode ? '切換為標準單欄閱讀' : '展開電腦橫向多欄巨幕講堂'}
            >
              <Monitor size={16} />
            </button>

            {/* True Browser Fullscreen Toggle */}
            <button
              onClick={toggleBrowserFullscreen}
              className={`dock-btn ${isBrowserFullscreen ? 'text-amber-500 font-bold' : ''}`}
              title={isBrowserFullscreen ? '退出全螢幕講堂' : '開啟全螢幕講堂'}
            >
              {isBrowserFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            {/* Back to Top */}
            <button
              onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); playSound('click'); }}
              className="dock-btn"
              title="回到最上方"
            >
              <ChevronUp size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonPage;
