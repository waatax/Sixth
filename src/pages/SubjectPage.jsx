import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { coursesData } from '../data/courses';
import { 
  PlayCircle, 
  CheckCircle2, 
  BookOpen, 
  ArrowLeft, 
  Compass, 
  ArrowRight, 
  Clock, 
  ShieldCheck, 
  Volume2, 
  Headphones,
  Search,
  X,
  Trophy,
  Sparkles,
  FileText,
  Download,
  Bookmark,
  Map,
  List
} from 'lucide-react';
import { speechEngine } from '../utils/speechHelper';
import { useGamification } from '../context/GamificationContext';
import SubjectIconBadge from '../components/common/SubjectIconBadge';
import { triggerHaptic, playSound, dispatchDynamicIsland } from '../utils/soundEffects';
import { TEXTBOOK_VERSIONS_108, getUnitCompleteCatalog } from '../data/curriculumCatalog108';
import DuolingoSkillTree from '../components/duolingo/DuolingoSkillTree';
import DuolingoLessonModal from '../components/duolingo/DuolingoLessonModal';
import TextbookReferenceCompendiumModal from '../components/duolingo/TextbookReferenceCompendiumModal';

const SubjectPage = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { 
    unitStars = {}, 
    readLessons = {}, 
    toggleBookmark, 
    isBookmarked,
    selectedTextbookVersion = 'all',
    setPreferredTextbookVersion
  } = useGamification();
  const [selectedSemester, setSelectedSemester] = useState('all'); // 'all' | '6A' | '6B'
  const [selectedTier, setSelectedTier] = useState('all'); // 'all' | 'tier1' | 'tier2' | 'tier3'
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('duolingo'); // 'duolingo' | 'list' | 'roadmap'
  const [activeDuolingoUnit, setActiveDuolingoUnit] = useState(null);
  const [compendiumUnit, setCompendiumUnit] = useState(null);

  const subject = coursesData.subjects.find(s => s.id === subjectId);
  const units = coursesData.units[subjectId] || [];

  // Helper for tier grouping
  const getTierInfo = (index, total) => {
    const ratio = index / total;
    if (ratio < 0.35) {
      return { id: 'tier1', label: '🌱 基礎加固・快速暖身', short: '基礎加固', color: 'var(--accent-success)', bg: 'var(--accent-success-soft)' };
    } else if (ratio < 0.75) {
      return { id: 'tier2', label: '🌿 核心觀念・段考必考', short: '核心必考', color: 'var(--accent-primary)', bg: 'var(--accent-soft)' };
    } else {
      return { id: 'tier3', label: '🌳 實戰整合・高分挑戰', short: '實戰高分', color: 'var(--accent-purple)', bg: 'var(--accent-purple-soft)' };
    }
  };

  // Last studied unit
  const lastStudiedUnitId = useMemo(() => {
    try {
      return localStorage.getItem(`sixth_last_studied_${subjectId}`);
    } catch  {
      return null;
    }
  }, [subjectId]);

  const lastStudiedUnit = units.find(u => u.id === lastStudiedUnitId);

  // Filtered units
  const filteredUnits = useMemo(() => {
    return units.map((u, idx) => ({
      ...u,
      originalIndex: idx,
      tier: getTierInfo(idx, units.length),
      catalog: getUnitCompleteCatalog(u)
    })).filter(u => {
      const matchSemester = selectedSemester === 'all' || u.semester === selectedSemester;
      const matchTier = selectedTier === 'all' || u.tier.id === selectedTier;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch = !q || 
        u.title.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q) ||
        (u.keyConcepts && u.keyConcepts.some(c => c.toLowerCase().includes(q)));
      return matchSemester && matchTier && matchSearch;
    });
  }, [units, selectedSemester, selectedTier, searchQuery]);

  // Overall Mastery stats
  const totalStars = units.reduce((acc, u) => acc + (unitStars[u.id] || 0), 0);
  const maxStars = units.length * 3;
  const completedCount = units.filter(u => (unitStars[u.id] || 0) > 0).length;
  const masteryPercent = maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0;

  if (!subject) return (
    <div className="container py-12 text-center">
      <h2 className="h2">找不到該科目</h2>
      <Link to="/" className="btn-primary mt-4 inline-flex">返回首頁</Link>
    </div>
  );

  const handleRecordLastStudied = (unitId) => {
    try {
      localStorage.setItem(`sixth_last_studied_${subjectId}`, unitId);
      localStorage.setItem('sixth_last_unit', unitId);
    } catch  {}
  };

  return (
    <div className="flex flex-col gap-6 py-3 pb-16 animate-fade-in">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Link to="/grade6" className="flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors font-bold" title="返回八大學習領域總覽">
          <ArrowLeft size={16} /> 返回八大學習領域總覽
        </Link>
        <Link
          to="/top-standard"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-full"
          style={{
            background: 'rgba(245, 158, 11, 0.14)',
            color: '#b45309',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            textDecoration: 'none'
          }}
        >
          <Trophy size={13} /> 🏆 108全版本對照＆統測頂標攻略
        </Link>
      </div>

      {/* Subject Header Banner */}
      <div 
        className="card shadow-sm" 
        style={{ 
          padding: '28px', 
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-xl)',
          border: '1.5px solid var(--border-light)',
          borderLeft: `6px solid ${subject.color}`
        }}
      >
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div className="flex items-start gap-4" style={{ flex: 1, minWidth: '280px' }}>
            {/* Mascot & Subject Crest Avatar */}
            <SubjectIconBadge id={subject.id} size="xl" />

            <div>
              <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                <h1 className="h1" style={{ margin: 0, fontSize: '1.8rem' }}>
                  {subject.name}
                </h1>
                <span className="badge" style={{ backgroundColor: `${subject.color}20`, color: subject.color, fontWeight: 800, fontSize: '0.78rem' }}>
                  🐾 {subject.mascot}
                </span>
                <span className="badge badge-success" style={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  ✨ {subject.badge}
                </span>
              </div>
              <p className="text-secondary" style={{ fontSize: '0.98rem', lineHeight: 1.65, maxWidth: '720px', margin: 0 }}>
                {subject.desc}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span className="badge badge-accent" style={{ fontSize: '0.88rem', padding: '6px 14px' }}>
              共 {units.length} 個圖解闖關單元
            </span>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <span className="badge text-[11px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                🖥️ 支援電腦橫向巨幕
              </span>
              <span className="text-xs text-secondary flex items-center gap-1">
                <ShieldCheck size={14} style={{ color: 'var(--accent-success)' }} />
                每課平均 3~5 分鐘零負擔
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 📊 Subject Mastery Dashboard */}
      <div
        className="card p-4 flex flex-col md:flex-row justify-between items-center gap-4"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius-lg)',
          border: '1.5px solid var(--border-light)'
        }}
      >
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--accent-warning-soft)', color: 'var(--accent-warning)' }}
          >
            <Trophy size={22} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-4 text-xs font-bold mb-1">
              <span style={{ color: 'var(--text-primary)' }}>學科學力掌握進度：</span>
              <span className="text-amber-500 font-extrabold">⭐ {totalStars} / {maxStars} 星 ({masteryPercent}%)</span>
            </div>
            <div style={{ height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden', minWidth: '220px' }}>
              <div 
                style={{ 
                  width: `${masteryPercent}%`, 
                  height: '100%', 
                  backgroundColor: masteryPercent === 100 ? 'var(--accent-success)' : 'var(--accent-warning)',
                  borderRadius: '4px',
                  transition: 'width 0.4s ease'
                }} 
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
          <span className="text-xs text-secondary">
            已通關 <strong>{completedCount}</strong> / {units.length} 單元
          </span>
          {lastStudiedUnit && (
            <Link
              to={`/lesson/${lastStudiedUnit.id}`}
              className="btn-primary text-xs flex items-center gap-1.5 py-2 px-3.5"
              style={{ backgroundColor: 'var(--accent-primary)', borderRadius: 'var(--radius-md)' }}
            >
              <Sparkles size={13} />
              <span>繼續上次：{lastStudiedUnit.title}</span>
            </Link>
          )}
        </div>
      </div>

      {/* 🧭 Scaffolding 3-Step Guide */}
      <div
        className="card flex items-center justify-between flex-wrap gap-3 py-3.5 px-5"
        style={{ 
          backgroundColor: 'var(--bg-secondary)', 
          border: '1px solid var(--border-light)', 
          borderRadius: 'var(--radius-lg)',
          fontSize: '0.88rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--text-primary)' }}>
          <span style={{ fontSize: '1.1rem' }}>🗺️</span>
          <span>闖關地圖任務順序：</span>
        </div>
        <div className="flex items-center gap-2 text-secondary flex-wrap text-xs md:text-sm">
          <span className="badge" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)', fontWeight: 700 }}>
            ① 點選單元看圖解
          </span>
          <span>➔</span>
          <span className="badge" style={{ backgroundColor: 'var(--accent-success-soft)', color: 'var(--accent-success)', fontWeight: 700 }}>
            ② 做 3 題隨堂測驗獲 3 星評級
          </span>
          <span>➔</span>
          <span className="badge" style={{ backgroundColor: 'var(--accent-warning-soft)', color: 'var(--accent-warning-text)', fontWeight: 700 }}>
            ③ 累積星光成就培育守護神獸
          </span>
        </div>
      </div>

      {/* 📖 Subject Pre-Exam Review Notes Banner */}
      <div
        className="card p-4 flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in"
        style={{
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%)',
          border: '1.5px solid var(--accent-primary)',
          borderRadius: 'var(--radius-xl)'
        }}
      >
        <div className="flex items-center gap-3.5" style={{ flex: 1 }}>
          <SubjectIconBadge id="exam-notes" size="md" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-base" style={{ color: 'var(--text-primary)' }}>
                {subject.name}・教科書考前筆記大複習
              </span>
              <span className="badge badge-accent text-[11px] font-bold">108 課綱段考必備</span>
              <span className="badge badge-success text-[11px] font-bold">支援 A4 / PDF 下載列印</span>
            </div>
            <p className="text-xs text-secondary mt-1 mb-0" style={{ lineHeight: 1.5 }}>
              名師核心觀念、解題公式口訣、易錯防雷陷阱、段考題型解析與 10 分鐘必會檢核清單！
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 w-full md:w-auto justify-end flex-wrap">
          <Link
            to={`/exam-notes/${subjectId}/6A`}
            className="btn-outline text-xs font-bold flex items-center gap-1.5 py-2 px-3"
            style={{ borderRadius: 'var(--radius-md)', textDecoration: 'none' }}
          >
            <FileText size={13} />
            <span>📘 6上講義</span>
          </Link>
          <a
            href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/downloads/pdf/${subjectId}_6A_all.pdf`}
            download={`${subjectId}_6A_all.pdf`}
            className="btn-outline text-xs font-bold flex items-center gap-1 py-2 px-2.5"
            style={{ 
              borderRadius: 'var(--radius-md)', 
              textDecoration: 'none', 
              color: '#6366f1', 
              borderColor: 'rgba(99, 102, 241, 0.4)',
              backgroundColor: 'rgba(99, 102, 241, 0.08)'
            }}
            title="一鍵下載 6上全冊 A4 格式 PDF 講義"
          >
            <Download size={13} />
            <span>6上 PDF</span>
          </a>
          <Link
            to={`/exam-notes/${subjectId}/6B`}
            className="btn-primary text-xs font-bold flex items-center gap-1.5 py-2 px-3"
            style={{ 
              borderRadius: 'var(--radius-md)', 
              textDecoration: 'none', 
              backgroundColor: subject.color, 
              borderColor: subject.color 
            }}
          >
            <FileText size={13} />
            <span>📗 6下講義</span>
          </Link>
          <a
            href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/downloads/pdf/${subjectId}_6B_all.pdf`}
            download={`${subjectId}_6B_all.pdf`}
            className="btn-outline text-xs font-bold flex items-center gap-1 py-2 px-2.5"
            style={{ 
              borderRadius: 'var(--radius-md)', 
              textDecoration: 'none', 
              color: '#059669', 
              borderColor: 'rgba(5, 150, 105, 0.4)',
              backgroundColor: 'rgba(5, 150, 105, 0.08)'
            }}
            title="一鍵下載 6下全冊 A4 格式 PDF 講義"
          >
            <Download size={13} />
            <span>6下 PDF</span>
          </a>
        </div>
      </div>

      {/* 🔬 Subject Exclusive Interactive Lab & Shorts Quick Jump */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to={`/labs?lab=${{
            math: 'circle-area',
            science: 'lever-seesaw',
            mandarin: 'hanzi-six-scripts',
            social: 'five-powers-balance',
            english: 'english-tense',
            arts: 'color-wheel-mixer',
            health_pe: 'cpr-rhythm-metronome',
            integrative: 'time-management-matrix'
          }[subjectId] || 'circle-area'}`}
          className="card p-3.5 flex items-center justify-between gap-3 text-decoration-none transition-all hover:border-emerald-500"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1.5px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <div className="flex items-center gap-3">
            <SubjectIconBadge id="labs" size="sm" />
            <div>
              <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span>{subject.shortName}領域動態互動實驗室</span>
                <span className="badge badge-success text-[10px]">PhET 風格</span>
              </div>
              <div className="text-[11px] text-secondary mt-0.5">
                動手拉桿、視覺化探究算理與現象
              </div>
            </div>
          </div>
          <ArrowRight size={16} className="text-emerald-500 flex-shrink-0" />
        </Link>

        <Link
          to={`/shorts?subject=${subjectId === 'arts' ? 'arts' : subjectId}`}
          className="card p-3.5 flex items-center justify-between gap-3 text-decoration-none transition-all hover:border-pink-500"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            border: '1.5px solid var(--border-light)',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <div className="flex items-center gap-3">
            <SubjectIconBadge id="shorts" size="sm" />
            <div>
              <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                <span>{subject.shortName}領域 30秒知識短影音</span>
                <span className="badge badge-accent text-[10px]">Reels</span>
              </div>
              <div className="text-[11px] text-secondary mt-0.5">
                語音伴學、重點口訣與趣味快問答
              </div>
            </div>
          </div>
          <ArrowRight size={16} className="text-pink-500 flex-shrink-0" />
        </Link>
      </div>

      {/* 🎧 English Audio Warm-up Widget */}
      {subjectId === 'english' && (
        <div 
          className="card animate-fade-in p-4"
          style={{
            background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.06) 0%, rgba(16, 185, 129, 0.05) 100%)',
            border: '1.5px solid var(--accent-primary)',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
            <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--accent-primary)', fontSize: '0.95rem' }}>
              <Headphones size={18} />
              <span>🎧 雙語朗讀空間：所有英文單元均支援「原音朗讀」、「點擊發音練習」與「語速調節」！</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-secondary font-bold">設定朗讀速度:</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-full border">
                {[
                  { label: '🐢 0.75x', val: 0.75 },
                  { label: '🎯 1.0x', val: 1.0 },
                  { label: '🚀 1.25x', val: 1.25 }
                ].map(s => (
                  <button
                    key={s.val}
                    onClick={() => speechEngine.setRate(s.val)}
                    className="px-2 py-0.5 text-xs font-bold rounded-full hover:bg-blue-100 dark:hover:bg-slate-700"
                    style={{
                      backgroundColor: speechEngine.rate === s.val ? 'var(--accent-primary)' : 'transparent',
                      color: speechEngine.rate === s.val ? '#ffffff' : 'inherit'
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xs text-secondary mb-3">
            快速暖身：點擊下方高頻日常問候句，立即測試你的瀏覽器語音發音：
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { en: "Good morning! How are you today?", zh: "早安！今天好嗎？" },
              { en: "Excuse me, where is the library?", zh: "請問圖書館在哪？" },
              { en: "What time do you usually wake up?", zh: "你通常幾點起床？" },
              { en: "Practice makes perfect!", zh: "熟能生巧！" }
            ].map((phrase, idx) => (
              <button
                key={idx}
                onClick={() => speechEngine.speak(phrase.en)}
                className="btn-outline flex items-center gap-1.5"
                style={{
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8rem',
                  backgroundColor: 'var(--bg-secondary)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)'
                }}
                title={`點擊聆聽: "${phrase.en}" (${phrase.zh})`}
              >
                <Volume2 size={13} style={{ color: 'var(--accent-primary)' }} />
                <span className="font-semibold">{phrase.en}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 🔍 Search, Semester & Tier Filter Bar */}
      <div 
        className="card p-3.5 flex flex-col gap-2.5"
        style={{ backgroundColor: 'var(--bg-secondary)', border: '1.5px solid var(--border-light)', borderRadius: 'var(--radius-xl)' }}
      >
        {/* Row 1: Semester Tabs & Search Input */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-3">
          {/* Semester pills */}
          <div className="flex gap-1.5 flex-wrap mobile-scroll-row w-full md:w-auto">
            {[
              { id: 'all', label: `🌟 全部學期 (${units.length})` },
              { id: '6A', label: `📘 6年級上學期 (${units.filter(u => u.semester === '6A').length})` },
              { id: '6B', label: `📗 6年級下學期 (${units.filter(u => u.semester === '6B').length})` }
            ].map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedSemester(s.id)}
                className={`btn-pill text-xs px-3 py-1.5 font-bold ${selectedSemester === s.id ? 'active' : ''}`}
              >
                {s.label}
              </button>
            ))}

            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open_quick_quiz_menu', {
                  detail: { subject: subjectId, semester: selectedSemester === 'all' ? '6A' : selectedSemester, scope: 'midterm' }
                }));
                playSound('ios_tap');
              }}
              className="btn-pill text-xs px-3 py-1.5 font-black text-white"
              style={{
                background: 'linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)',
                border: 'none'
              }}
            >
              ⚡ 本科期中/期末快速測驗選單
            </button>
          </div>

          {/* Real-time search input */}
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary" />
            <input
              type="text"
              placeholder="搜尋單元標題或核心考點..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-8 pr-8 py-1.5 text-xs w-full"
              style={{ borderRadius: 'var(--radius-full)' }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-tertiary hover:text-primary"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Learning Tier Stepper pills, Textbook Version Filter & View Mode switcher */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-light flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-tertiary">版本對照：</span>
            {TEXTBOOK_VERSIONS_108.map(ver => (
              <button
                key={ver.id}
                onClick={() => { setPreferredTextbookVersion(ver.id); playSound('ios_tap'); }}
                className="px-2.5 py-1 rounded-full text-[11px] font-black transition-all cursor-pointer"
                style={{
                  backgroundColor: selectedTextbookVersion === ver.id ? ver.color : 'var(--bg-tertiary)',
                  color: selectedTextbookVersion === ver.id ? '#ffffff' : 'var(--text-secondary)',
                  border: selectedTextbookVersion === ver.id ? `1px solid ${ver.color}` : '1px solid var(--border-light)'
                }}
              >
                {ver.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center p-0.5 rounded-lg bg-tertiary border border-light">
            <button
              onClick={() => { setViewMode('duolingo'); playSound('ios_tap'); }}
              className={`px-2.5 py-1 text-xs font-black rounded-md flex items-center gap-1 transition-all ${
                viewMode === 'duolingo' ? 'bg-emerald-600 text-white shadow-sm' : 'text-secondary hover:text-primary'
              }`}
              title="互動學習遊戲闖關地圖"
            >
              <span>🎮 學習遊戲地圖</span>
            </button>
            <button
              onClick={() => { setViewMode('list'); playSound('ios_tap'); }}
              className={`px-2.5 py-1 text-xs font-bold rounded-md flex items-center gap-1 transition-all ${
                viewMode === 'list' ? 'bg-blue-600 text-white shadow-sm' : 'text-secondary hover:text-primary'
              }`}
              title="卡片精讀視圖"
            >
              <List size={13} />
              <span>卡片</span>
            </button>
            <button
              onClick={() => { setViewMode('roadmap'); playSound('ios_tap'); }}
              className={`px-2.5 py-1 text-xs font-bold rounded-md flex items-center gap-1 transition-all ${
                viewMode === 'roadmap' ? 'bg-blue-600 text-white shadow-sm' : 'text-secondary hover:text-primary'
              }`}
              title="闖關冒險路徑圖"
            >
              <Map size={13} />
              <span>冒險地圖</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unit Cards List vs Duolingo Skill Tree vs Adventure Roadmap View */}
      {filteredUnits.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-secondary mb-2">沒有找到符合搜尋條件的單元。</p>
          <button
            onClick={() => { setSelectedTier('all'); setSearchQuery(''); }}
            className="btn-outline text-xs mt-2"
          >
            清除搜尋條件
          </button>
        </div>
      ) : viewMode === 'duolingo' ? (
        <div
          className="card p-4 sm:p-6"
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-xl)',
            border: '1.5px solid var(--border-light)'
          }}
        >
          <DuolingoSkillTree
            units={filteredUnits}
            subject={subject}
            selectedVersion={selectedTextbookVersion}
            onStartLesson={(u) => setActiveDuolingoUnit(u)}
            onOpenCompendium={(u) => setCompendiumUnit(u)}
          />
        </div>
      ) : viewMode === 'roadmap' ? (
        <div className="adventure-roadmap-container py-4 relative">
          {/* Vertical connecting line */}
          <div 
            className="absolute left-6 sm:left-8 top-8 bottom-8 w-1 rounded-full pointer-events-none"
            style={{ 
              background: `linear-gradient(to bottom, ${subject.color}, rgba(99, 102, 241, 0.4), var(--border-light))` 
            }}
          />

          <div className="flex flex-col gap-6 relative z-10">
            {filteredUnits.map((unit, idx) => {
              const stars = unitStars[unit.id] || 0;
              const isCompleted = stars > 0;
              const isRead = !!readLessons[unit.id];
              const isMarked = isBookmarked(unit.id);
              const isNextTarget = !isCompleted && (idx === 0 || (unitStars[filteredUnits[idx - 1]?.id] || 0) > 0);

              return (
                <div 
                  key={unit.id}
                  className="flex items-start gap-4 sm:gap-6 pl-2"
                >
                  {/* Step Milestone Circle */}
                  <div
                    className={`flex-shrink-0 w-10 sm:w-12 h-10 sm:h-12 rounded-2xl flex items-center justify-center font-black text-sm sm:text-base transition-all shadow-md ${
                      isCompleted 
                        ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/20' 
                        : isNextTarget
                          ? 'bg-blue-600 text-white ring-4 ring-blue-500/30 animate-pulse'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500 border border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {isCompleted ? (
                      stars === 3 ? '👑' : '⭐'
                    ) : (
                      unit.originalIndex + 1
                    )}
                  </div>

                  {/* Step Card Content */}
                  <div 
                    className="card flex-1 p-4 sm:p-5 hover:border-blue-400 transition-all cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-xl)',
                      border: isCompleted 
                        ? '1.5px solid rgba(16, 185, 129, 0.4)' 
                        : isNextTarget 
                          ? '1.5px solid rgba(59, 130, 246, 0.6)' 
                          : '1.5px solid var(--border-light)'
                    }}
                    onClick={() => {
                      handleRecordLastStudied(unit.id);
                      navigate(`/lesson/${unit.id}`);
                    }}
                  >
                    <div className="flex justify-between items-start gap-2 flex-wrap mb-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span 
                          className="badge text-[11px] font-bold"
                          style={{
                            backgroundColor: unit.semester === '6A' ? 'rgba(59, 130, 246, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                            color: unit.semester === '6A' ? '#2563eb' : '#059669'
                          }}
                        >
                          {unit.semester === '6A' ? '📘 6上' : '📗 6下'}
                        </span>
                        <span className="badge text-[11px] font-bold" style={{ backgroundColor: unit.tier.bg, color: unit.tier.color }}>
                          {unit.tier.short}
                        </span>
                        {isRead && (
                          <span className="badge badge-success text-[10px] font-bold">
                            精讀完成 ✅
                          </span>
                        )}
                        {isNextTarget && (
                          <span className="badge badge-accent text-[10px] font-black animate-bounce">
                            🎯 推薦當前攻克關卡
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {isCompleted && (
                          <span className="text-amber-500 text-xs font-black">
                            {'⭐'.repeat(stars)}
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(unit.id);
                            triggerHaptic('light');
                            playSound('ios_tap');
                          }}
                          className="p-1 text-secondary hover:text-amber-500"
                        >
                          <Bookmark size={15} className={isMarked ? 'fill-amber-500 text-amber-500' : ''} />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-primary m-0 mb-1">
                      {unit.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-secondary m-0 line-clamp-2 leading-relaxed">
                      {unit.description}
                    </p>

                    {/* Quick action buttons */}
                    <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-light flex-wrap">
                      <div className="flex items-center gap-1 flex-wrap">
                        {unit.keyConcepts?.slice(0, 3).map((kc, kIdx) => (
                          <span key={kIdx} className="text-[11px] px-2 py-0.5 rounded-md bg-tertiary text-secondary font-medium">
                            #{kc}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/quiz/${unit.id}`}
                          onClick={(e) => { e.stopPropagation(); handleRecordLastStudied(unit.id); }}
                          className="btn-outline text-xs px-2.5 py-1 rounded-lg font-bold"
                        >
                          隨堂測驗
                        </Link>
                        <Link
                          to={`/lesson/${unit.id}`}
                          onClick={(e) => { e.stopPropagation(); handleRecordLastStudied(unit.id); }}
                          className="btn-primary text-xs px-3 py-1 rounded-lg font-bold flex items-center gap-1"
                        >
                          <span>進入單元</span>
                          <ArrowRight size={12} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="units-list flex flex-col gap-5 mt-1">
          {filteredUnits.map((unit) => {
            const tier = unit.tier;
            const stars = unitStars[unit.id] || 0;
            const isCompleted = stars > 0;
            const isRead = !!readLessons[unit.id];
            const isMarked = isBookmarked(unit.id);

            return (
              <div
                key={unit.id}
                className="card card-hoverable flex flex-col gap-4"
                style={{ 
                  padding: '24px', 
                  borderRadius: 'var(--radius-xl)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: isCompleted ? '1.5px solid rgba(16, 185, 129, 0.4)' : '1.5px solid var(--border-light)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                {/* Unit Header & Badges */}
                <div className="flex justify-between items-start flex-wrap gap-3">
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span
                        className="badge"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--text-inverse)',
                          fontWeight: 700,
                          padding: '4px 10px'
                        }}
                      >
                        第 {unit.originalIndex + 1} 關
                      </span>
                      <span 
                        className="badge font-bold" 
                        style={{ 
                          backgroundColor: unit.semester === '6A' ? 'rgba(59, 130, 246, 0.12)' : 'rgba(16, 185, 129, 0.12)', 
                          color: unit.semester === '6A' ? '#2563eb' : '#059669', 
                          fontSize: '0.72rem' 
                        }}
                      >
                        {unit.semester === '6A' ? '📘 6上' : '📗 6下'}
                      </span>
                      <span 
                        className="badge" 
                        style={{ backgroundColor: tier.bg, color: tier.color, fontWeight: 700, fontSize: '0.72rem' }}
                      >
                        {tier.label}
                      </span>
                      {isRead && (
                        <span 
                          className="badge badge-success flex items-center gap-1 font-bold"
                          style={{ fontSize: '0.72rem' }}
                        >
                          <CheckCircle2 size={11} /> 精讀完成
                        </span>
                      )}
                      {unit.competencyCode && (
                        <span 
                          className="badge text-[10px] font-bold"
                          style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                        >
                          {unit.competencyCode}
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-amber-500">
                        難度：{'★'.repeat(unit.difficulty || 2)}{'☆'.repeat(3 - (unit.difficulty || 2))}
                      </span>
                      <span className="text-xs text-secondary flex items-center gap-1 font-semibold">
                        <Clock size={12} />
                        約 {unit.estimatedMinutes || 15} 分鐘
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="h3" style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                        {unit.title}
                      </h2>
                      {subjectId === 'english' && (
                        <button
                          onClick={() => speechEngine.speak(unit.title)}
                          className="btn-outline inline-flex items-center gap-1 text-xs"
                          style={{
                            padding: '3px 9px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent-primary)',
                            borderColor: 'var(--accent-primary)',
                            fontWeight: 700
                          }}
                          title={`🔊 聆聽本單元英文標題發音: "${unit.title}"`}
                        >
                          <Volume2 size={12} />
                          <span>聽標題發音</span>
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-secondary" style={{ marginTop: '8px', lineHeight: 1.65 }}>
                      {unit.description}
                    </p>
                  </div>

                  {/* Completion Star Badge & Bookmark Toggle */}
                  <div className="flex items-center gap-2.5">
                    {isCompleted ? (
                      <div className="flex flex-col items-end gap-1">
                        <div className="text-amber-500 font-black text-base tracking-wider">
                          {'⭐'.repeat(stars)}
                          {'☆'.repeat(3 - stars)}
                        </div>
                        <span className="badge badge-success text-[11px] font-bold">
                          {stars === 3 ? '🏆 完美 3 星通關' : '✅ 已通關'}
                        </span>
                      </div>
                    ) : (
                      <span className="badge" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}>
                        🌱 待挑戰 (未通關)
                      </span>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(unit.id);
                        triggerHaptic('light');
                        playSound('ios_tap');
                        dispatchDynamicIsland({
                          title: isMarked ? '已取消星標收藏' : '⭐ 已加入星標收藏',
                          subtitle: unit.title,
                          icon: isMarked ? '🗑️' : '🔖'
                        });
                      }}
                      className="p-1.5 rounded-xl border border-light transition-all hover:scale-105"
                      style={{
                        backgroundColor: isMarked ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-tertiary)',
                        color: isMarked ? '#f59e0b' : 'var(--text-tertiary)',
                        borderColor: isMarked ? '#f59e0b' : 'var(--border-light)'
                      }}
                      title={isMarked ? '點擊取消收藏' : '加入星標收藏'}
                    >
                      <Bookmark size={16} className={isMarked ? 'fill-amber-500 text-amber-500' : ''} />
                    </button>
                  </div>
                </div>
                
                {/* Core Knowledge Points */}
                <div
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                    <Compass size={15} style={{ color: 'var(--accent-primary)' }} />
                    <span>本單元核心考點與圖解關鍵：</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                    {unit.keyConcepts.map((concept, i) => (
                      <button 
                        key={i} 
                        onClick={() => setSearchQuery(concept)}
                        className="flex items-center gap-1.5 text-xs text-secondary hover:text-primary transition-colors text-left"
                        style={{ background: 'none', border: 'none', padding: '2px 0', cursor: 'pointer' }}
                        title={`點擊即時搜尋「${concept}」相關單元`}
                      >
                        <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>#</span>
                        <span className="hover:underline">{concept}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div
                  className="flex justify-between items-center flex-wrap gap-2.5 pt-3 border-t"
                  style={{ borderTop: '1px solid var(--border-light)' }}
                >
                  {/* Auxiliary Video Link & Notes Shortcut */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {unit.videoUrl && (
                      <a 
                        href={unit.videoUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="flex items-center gap-1.5 text-xs text-secondary hover:text-primary transition-colors"
                        title="前往推薦教育平台觀看相關教學影音"
                      >
                        <PlayCircle size={15} />
                        <span>📺 延伸影音</span>
                      </a>
                    )}
                    <Link
                      to={`/exam-notes/${subjectId}`}
                      className="btn-outline flex items-center gap-1 text-xs font-bold"
                      style={{ padding: '6px 12px', borderRadius: 'var(--radius-md)' }}
                      title="查看本學科段考講義與考前重點"
                    >
                      <FileText size={13} className="text-indigo-500" />
                      <span>章節講義</span>
                    </Link>
                  </div>

                  {/* Primary Core Actions */}
                  <div className="flex gap-2 flex-wrap ml-auto">
                    <button
                      onClick={() => setCompendiumUnit(unit)}
                      className="btn-outline flex items-center gap-1 text-xs font-bold cursor-pointer"
                      style={{ padding: '8px 12px' }}
                    >
                      📚 課本＆參考書
                    </button>
                    <button
                      onClick={() => setActiveDuolingoUnit(unit)}
                      className="flex items-center gap-1.5 text-xs md:text-sm font-black text-white rounded-xl cursor-pointer"
                      style={{
                        padding: '8px 15px',
                        background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                        border: 'none',
                        boxShadow: '0 3px 0 #15803d'
                      }}
                    >
                      🎮 學習遊戲
                    </button>
                    <Link 
                      to={`/quiz/${unit.id}`} 
                      className="btn-outline flex items-center gap-1.5 text-xs md:text-sm font-bold" 
                      style={{
                        padding: '8px 16px',
                        borderColor: 'var(--accent-success)',
                        color: 'var(--accent-success-text)'
                      }}
                      onClick={() => handleRecordLastStudied(unit.id)}
                    >
                      <CheckCircle2 size={15} /> 觀念測驗
                    </Link>
                    <Link 
                      to={`/lesson/${unit.id}`} 
                      className="btn-primary flex items-center gap-1.5 text-xs md:text-sm font-bold" 
                      style={{ padding: '8px 20px' }}
                      onClick={() => handleRecordLastStudied(unit.id)}
                    >
                      <BookOpen size={15} /> 圖解單元
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Duolingo Interactive Lesson & Textbook/Reference Compendium Modals */}
      <DuolingoLessonModal
        isOpen={!!activeDuolingoUnit}
        onClose={() => setActiveDuolingoUnit(null)}
        unit={activeDuolingoUnit}
        subject={subject}
      />

      <TextbookReferenceCompendiumModal
        isOpen={!!compendiumUnit}
        onClose={() => setCompendiumUnit(null)}
        unit={compendiumUnit}
        subject={subject}
        onStartDuolingoLesson={(u) => setActiveDuolingoUnit(u)}
      />
    </div>
  );
};

export default SubjectPage;
