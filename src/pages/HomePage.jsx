import { useState } from 'react';
import { Link } from 'react-router-dom';
import { coursesData } from '../data/courses';
import { 
  Zap, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  FileText,
  BookOpen,
  Download,
  FlaskConical,
  Flame,
  Lightbulb
} from 'lucide-react';
import GuidedStartWizard from '../components/common/GuidedStartWizard';
import DailyQuestCard from '../components/common/DailyQuestCard';
import DailyLuckyWheel from '../components/gamification/DailyLuckyWheel';
import PetSanctuaryModal from '../components/gamification/PetSanctuaryModal';
import GachaLootModal from '../components/gamification/GachaLootModal';
import LectureNotesDownloadHub from '../components/home/LectureNotesDownloadHub';
import TopicDiscoveryExplorer from '../components/home/TopicDiscoveryExplorer';
import ResumeLearningBanner from '../components/home/ResumeLearningBanner';
import GlobalKnowledgeRadar from '../components/home/GlobalKnowledgeRadar';
import SubjectIconBadge from '../components/common/SubjectIconBadge';
import { useGamification } from '../context/GamificationContext';
import { triggerHaptic, playSound, dispatchDynamicIsland } from '../utils/soundEffects';

// 八大學科精選代表主題標籤 (信達雅：讓學童一眼掌握核心亮點)
const SUBJECT_HIGHLIGHT_TOPICS = {
  math: ['圓面積', '比與比值', '速率追趕', '柱體體積', '未知數方程'],
  science: ['水溶液酸鹼', '槓桿天平', '電磁鐵', '天氣鋒面', '顯微鏡'],
  mandarin: ['閱讀理解', '修辭成語', '古典詩詞', '記敘議論文', '造字六書'],
  social: ['臺灣民主', '多元族群', '產業轉型', 'SDGs永續', '世界遺產'],
  english: ['Daily Routines', 'Past Tense 冒險', '問路方向', 'GEPT核心字彙'],
  arts: ['色彩構圖', '音樂節奏', '戲劇舞台', '定格動畫與偶戲'],
  health_pe: ['青春期蛻變', '餐盤營養', 'CPR急救防護', '心理抗壓'],
  integrative: ['自律時間管理', '高EQ人際溝通', '生涯天賦探索', '媒體素養']
};

const HomePage = () => {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isSanctuaryOpen, setIsSanctuaryOpen] = useState(false);
  const [isGachaOpen, setIsGachaOpen] = useState(false);

  const { 
    currentTitle, 
    activePetTemplate, 
    currentPetStats, 
    unitStars 
  } = useGamification();

  const categories = [
    { id: 'all', label: '全部八大學科 (8)', icon: '📚' },
    { id: 'core', label: '核心基石 (國・數・自・社)', icon: '🌱' },
    { id: 'literacy', label: '素養探索 (英・藝・體・綜)', icon: '🌟' }
  ];

  const filteredSubjects = coursesData.subjects.filter(subject => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'core') {
      return ['mandarin', 'math', 'science', 'social'].includes(subject.id);
    }
    if (categoryFilter === 'literacy') {
      return ['english', 'arts', 'health_pe', 'integrative'].includes(subject.id);
    }
    return true;
  });

  const currentEvolution = activePetTemplate?.evolutions.slice().reverse().find(e => (currentPetStats?.level || 1) >= e.minLevel) || activePetTemplate?.evolutions[0];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      triggerHaptic('light');
      playSound('ios_tap');
    }
  };

  return (
    <div className="flex flex-col gap-8 py-2 pb-20 animate-fade-in">
      {/* ============================================================ */}
      {/* 🌟 1. 2026 旗艦首頁 Hero 學習導航看版 */}
      {/* ============================================================ */}
      <div 
        className="card"
        style={{
          padding: '28px 30px',
          borderRadius: '26px',
          background: 'linear-gradient(135deg, var(--bg-secondary) 0%, rgba(99, 102, 241, 0.08) 50%, rgba(236, 72, 153, 0.06) 100%)',
          border: '1.5px solid var(--border-light)',
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div className="flex justify-between items-center flex-wrap gap-6">
          <div style={{ maxWidth: '720px' }}>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="badge badge-accent" style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                ✨ 108 課綱六年級 (6上 / 6下) 自主學習門戶
              </span>
              <span className="badge badge-success flex items-center gap-1 font-bold">
                <ShieldCheck size={13} />
                完全免登入・無廣告・公益綠色學習
              </span>
              <span className="badge text-xs font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                🖥️ 支援電腦橫向巨幕與全螢幕講堂
              </span>
            </div>
            
            <h1 className="h1" style={{ margin: 0, fontSize: '1.9rem', letterSpacing: '-0.02em', lineHeight: 1.3 }}>
              歡迎回來，{currentTitle}！今天想學什麼呢？
            </h1>

            <p className="text-secondary" style={{ marginTop: '10px', fontSize: '0.96rem', lineHeight: 1.65 }}>
              不管你現在程度如何，照著下面 3 個步驟，每一課都能學會：
            </p>
            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 mb-0 p-0" style={{ listStyle: 'none' }}>
              {[
                { n: '1', t: '看圖解課文', d: '先看白話解釋和圖解，看不懂可以按朗讀', c: 'var(--accent-primary)' },
                { n: '2', t: '做四選一小測驗', d: '每題都有完整詳解，錯了也沒關係', c: '#7c3aed' },
                { n: '3', t: '複習錯題本', d: '把錯的題目再做一次，直到全對', c: '#10b981' }
              ].map(step => (
                <li key={step.n} className="flex items-start gap-2 p-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-light)' }}>
                  <span className="flex items-center justify-center font-black text-white rounded-full flex-shrink-0" style={{ width: 26, height: 26, backgroundColor: step.c, fontSize: '0.9rem' }}>{step.n}</span>
                  <span className="min-w-0">
                    <strong className="block text-sm" style={{ color: 'var(--text-primary)' }}>{step.t}</strong>
                    <span className="block text-xs text-secondary leading-relaxed">{step.d}</span>
                  </span>
                </li>
              ))}
            </ol>

            {/* Quick Fast Jump Action Buttons：手機兩欄等大按鈕，觸控範圍至少 44px */}
            <div className="hero-actions grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 mt-4">
              {/* 🏆 統測頂標與全版本專區 */}
              <Link
                to="/top-standard"
                onClick={() => { triggerHaptic('medium'); playSound('ios_tap'); }}
                className="ios-pressable flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
                  color: '#ffffff',
                  boxShadow: '0 3px 10px rgba(217, 119, 6, 0.38)',
                  border: 'none',
                  textDecoration: 'none'
                }}
              >
                <span>🏆 統測頂標全版本</span>
              </Link>

              {/* 🎮 學習遊戲 (全科闖關＆課本參考書) */}
              <Link
                to="/duolingo?play=1"
                onClick={() => { triggerHaptic('medium'); playSound('ios_tap'); }}
                className="ios-pressable flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                  color: '#ffffff',
                  boxShadow: '0 3px 10px rgba(22, 163, 74, 0.38)',
                  border: 'none',
                  textDecoration: 'none'
                }}
              >
                <span>🎮 學習遊戲闖關</span>
              </Link>

              {/* ⚡ 快速測驗選單 (上下學期 × 科目 × 期中/期末) */}
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open_quick_quiz_menu'));
                  triggerHaptic('medium');
                  playSound('pop');
                }}
                className="ios-pressable flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)',
                  color: '#ffffff',
                  boxShadow: '0 3px 10px rgba(239, 68, 68, 0.35)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Zap size={14} className="fill-white" />
                <span>⚡ 段考小測驗</span>
              </button>

              {/* 🎯 智能主題探索快捷鍵 */}
              <button
                onClick={() => scrollToSection('topic-discovery-section')}
                className="ios-pressable btn-primary flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                  color: '#ffffff',
                  boxShadow: '0 3px 10px rgba(124, 58, 237, 0.35)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Sparkles size={14} />
                <span>🎯 找有興趣的主題</span>
              </button>

              <button
                onClick={() => scrollToSection('subjects-section')}
                className="ios-pressable flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--border-strong)',
                  boxShadow: 'var(--shadow-sm)',
                  cursor: 'pointer'
                }}
              >
                <BookOpen size={14} style={{ color: 'var(--accent-primary)' }} />
                <span>📚 八大學科課綱</span>
              </button>

              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open_knowledge_hub', { detail: { subject: 'all' } }));
                  triggerHaptic('medium');
                  playSound('pop');
                }}
                className="ios-pressable flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#f59e0b',
                  color: '#ffffff',
                  boxShadow: '0 3px 10px rgba(245, 158, 11, 0.35)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Lightbulb size={14} className="animate-pulse" />
                <span>💡 知識點圖解卡</span>
              </button>

              <button
                onClick={() => scrollToSection('lecture-notes-hub')}
                className="ios-pressable flex items-center gap-1.5 text-xs font-black py-2 px-3.5"
                style={{
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#6366f1',
                  color: '#ffffff',
                  boxShadow: '0 3px 10px rgba(99, 102, 241, 0.35)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Download size={14} />
                <span>📑 下載講義 PDF</span>
              </button>

              <Link
                to="/labs"
                onClick={() => { triggerHaptic('selection'); playSound('ios_tap'); }}
                className="ios-pressable btn-outline flex items-center gap-1.5 text-xs font-bold py-2 px-3"
                style={{ borderRadius: 'var(--radius-md)', textDecoration: 'none' }}
              >
                <FlaskConical size={14} className="text-emerald-500" />
                <span>🔬 互動實驗室</span>
              </Link>
            </div>
          </div>

          {/* Right Action Widgets: Pet, Wheel, Gacha */}
          <div className="flex flex-wrap gap-2 sm:justify-end w-full sm:w-auto">
            <button
              onClick={() => {
                setIsSanctuaryOpen(true);
                triggerHaptic('light');
                playSound('pet_happy');
                dispatchDynamicIsland({ title: '守護神獸庇護所', subtitle: '純淨陪伴成長', icon: currentEvolution?.emoji || '🦊' });
              }}
              className="ios-pressable btn-outline flex items-center justify-center gap-1.5 text-xs font-bold"
              style={{
                padding: '9px 14px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-secondary)'
              }}
            >
              <span>{currentEvolution?.emoji || '🦊'} 守護神獸 (Lv.{currentPetStats?.level})</span>
            </button>

            <button
              onClick={() => {
                setIsWheelOpen(true);
                triggerHaptic('medium');
                playSound('ios_tap');
                dispatchDynamicIsland({ title: '每日幸運大轉盤', subtitle: '天天免費補給', icon: '🎡' });
              }}
              className="ios-pressable btn-outline flex items-center justify-center gap-1.5 text-xs font-bold"
              style={{
                padding: '9px 14px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-secondary)'
              }}
            >
              <span>🎡 幸運轉盤</span>
            </button>

            <button
              onClick={() => {
                setIsGachaOpen(true);
                triggerHaptic('medium');
                playSound('chest_open');
                dispatchDynamicIsland({ title: '神獸轉蛋盲盒', subtitle: '免費集齊圖鑑', icon: '🎁' });
              }}
              className="ios-pressable flex items-center justify-center gap-1.5 text-xs font-bold"
              style={{
                padding: '9px 14px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid #f59e0b',
                color: '#d97706'
              }}
            >
              <span>🎁 神獸盲盒</span>
            </button>
          </div>
        </div>
      </div>
 
      {/* ============================================================ */}
      {/* 🎯 1.5 學習記憶：接續上次學習進度 / 推薦起點 */}
      {/* ============================================================ */}
      <ResumeLearningBanner />

      {/* ============================================================ */}
      {/* 🧭 1.8 全科知識圖譜掌握儀表盤與每日自律三部曲 */}
      {/* ============================================================ */}
      <GlobalKnowledgeRadar />

      {/* ============================================================ */}
      {/* 🎮 1.85 108課綱全科互動學習遊戲 ＆ 全版本課本參考書旗艦卡 */}
      {/* ============================================================ */}
      <div
        className="card p-4 sm:p-5 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, rgba(37, 99, 235, 0.08) 55%, rgba(168, 85, 247, 0.08) 100%)',
          border: '1.5px solid rgba(34, 197, 94, 0.45)',
          borderRadius: 'var(--radius-xl)'
        }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 shadow-md"
              style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
            >
              🎮
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-base sm:text-lg text-slate-800 dark:text-slate-100">
                  🎮 108 課綱全科互動學習遊戲 ＆ 全版本課本・參考書資料庫
                </span>
                <span className="badge badge-success text-[11px] font-black">
                  6上 / 6下 11大領域
                </span>
                <span className="badge badge-accent text-[11px] font-bold">
                  康軒・南一・翰林・何嘉仁・自修評量講義
                </span>
              </div>
              <p className="text-xs sm:text-sm text-secondary m-0 mt-1 max-w-3xl leading-relaxed">
                完整編列<strong>基本核心科目（國、數、自、社、英）</strong>與<strong>專業素養科目（藝術、健體、綜合、資訊科技、本土雙語、國中先修）</strong>！支援<strong>字塊拼圖、配對消消樂、重點填空、聽力辨識、防雷是非</strong>與<strong>皇冠升級系統 (Lv.1~Lv.5)</strong>！
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to="/duolingo?play=1"
              onClick={() => {
                playSound('levelup');
                triggerHaptic('medium');
              }}
              className="ios-pressable px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm text-white flex items-center gap-1.5 shadow-md"
              style={{
                background: 'linear-gradient(135deg, #16a34a, #059669)',
                textDecoration: 'none',
                boxShadow: '0 4px 0 #065f46'
              }}
            >
              <span>⚡ 立即試玩學習遊戲</span>
            </Link>
            <Link
              to="/duolingo"
              onClick={() => {
                playSound('ios_tap');
                triggerHaptic('medium');
              }}
              className="ios-pressable px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm text-white flex items-center gap-2 shadow-md"
              style={{
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                textDecoration: 'none',
                boxShadow: '0 4px 0 #15803d'
              }}
            >
              <span>進入學習遊戲地圖</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 💡 1.9 全科視覺知識庫與 256 微知識點純向量 Infographics 圖鑑 */}
      {/* ============================================================ */}
      <div 
        className="card mb-6 p-4 sm:p-5 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(59, 130, 246, 0.08) 50%, rgba(16, 185, 129, 0.08) 100%)',
          border: '1.5px solid rgba(245, 158, 11, 0.3)',
          borderRadius: 'var(--radius-xl)'
        }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-md"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)' }}
            >
              <Lightbulb size={24} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-base sm:text-lg text-slate-800 dark:text-slate-100">
                  💡 108 課綱全科視覺知識庫與微知識點圖鑑
                </span>
                <span className="badge badge-accent text-[11px] font-bold">
                  256 微知識點
                </span>
                <span className="badge badge-success text-[11px] font-bold">
                  圖解卡
                </span>
              </div>
              <p className="text-xs sm:text-sm text-secondary m-0 mt-1 max-w-2xl leading-relaxed">
                八大學科 64 單元，每個知識點都有<strong>白話解釋</strong>、<strong>生活例子</strong>、<strong>重點規則</strong>、<strong>易錯提醒</strong>和<strong>一張圖解卡</strong>，看不懂的地方還能按「朗讀」聽一遍！
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              playSound('ios_tap');
              triggerHaptic('medium');
              window.dispatchEvent(new CustomEvent('open_knowledge_hub'));
            }}
            className="ios-pressable px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
            style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <span>開啟全科知識圖鑑</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 🎯 2. 【全新核心】全科知識主題探索與智能搜尋中心 (直覺找到感興趣主題) */}
      {/* ============================================================ */}
      <TopicDiscoveryExplorer />

      {/* ============================================================ */}
      {/* 📚 3. 【核心直覺入口】八大學科學習領域課綱地圖 */}
      {/* ============================================================ */}
      <section id="subjects-section" className="scroll-mt-20">
        <div className="flex justify-between items-center flex-wrap gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-accent font-bold">系統課綱</span>
              <h2 className="h2" style={{ margin: 0, fontSize: '1.4rem' }}>
                📖 八大學科・選一科開始學
              </h2>
            </div>
            <p className="text-xs text-secondary mt-1 mb-0">
              點擊學科直接展開課綱單元地圖；亦可一鍵直達專屬章節段考講義與重點筆記！
            </p>
          </div>

          {/* iOS Segmented Control */}
          <div className="ios-segmented-control mobile-scroll-row">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`ios-segment-item ${categoryFilter === cat.id ? 'active' : ''}`}
                onClick={() => {
                  setCategoryFilter(cat.id);
                  triggerHaptic('selection');
                  playSound('ios_tap');
                }}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 8 Subjects Grid */}
        <div
          className="subjects-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(270px, 100%), 1fr))',
            gap: '20px'
          }}
        >
          {filteredSubjects.map(subject => {
            const units = coursesData.units[subject.id] || [];
            const unitCount = units.length;
            
            // Calculate total stars earned in this subject
            let subjectStars = 0;
            units.forEach(u => {
              subjectStars += (unitStars[u.id] || 0);
            });
            const maxSubjectStars = unitCount * 3;
            const completedCount = units.filter(u => (unitStars[u.id] || 0) > 0).length;
            const progressPercent = maxSubjectStars > 0 ? Math.round((subjectStars / maxSubjectStars) * 100) : 0;
            const highlightTopics = SUBJECT_HIGHLIGHT_TOPICS[subject.id] || [];

            return (
              <div
                key={subject.id} 
                className="ios-glass-card flex flex-col justify-between" 
                style={{ 
                  padding: '24px', 
                  borderRadius: '24px',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1.5px solid var(--border-light)',
                  borderTop: `6px solid ${subject.color}`,
                  background: `linear-gradient(145deg, var(--bg-secondary) 0%, ${subject.color}0c 100%)`,
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div>
                  {/* Top Header: 信達雅 Squircle 向量圖示 + 吉祥物與星星徽章 */}
                  <div className="flex justify-between items-start mb-3.5">
                    <SubjectIconBadge id={subject.id} size="lg" />

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className="badge"
                        style={{
                          backgroundColor: `${subject.color}18`,
                          color: subject.color,
                          fontWeight: 800,
                          fontSize: '0.78rem',
                          padding: '3px 9px',
                          borderRadius: 'var(--radius-full)'
                        }}
                      >
                        🐾 {subject.mascot}
                      </span>
                      <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5" style={{ fontSize: '0.74rem' }}>
                        ⭐ {subjectStars} / {maxSubjectStars} 星
                      </span>
                    </div>
                  </div>

                  {/* Subject Title */}
                  <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.28rem', fontWeight: 800 }}>
                    {subject.name}
                  </h3>

                  {/* Slogan Badge */}
                  <div className="mt-1.5 mb-2">
                    <span 
                      className="badge" 
                      style={{ 
                        backgroundColor: 'var(--bg-tertiary)', 
                        color: 'var(--text-secondary)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        border: '1px solid var(--border-light)'
                      }}
                    >
                      ✨ {subject.badge}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-secondary" style={{ lineHeight: 1.55, fontSize: '0.86rem', margin: 0 }}>
                    {subject.desc}
                  </p>

                  {/* 🔥 熱門亮點主題標籤 (讓使用者一眼看出有哪些感興趣主題) */}
                  <div className="mt-3">
                    <div className="text-[10px] text-tertiary font-bold mb-1 flex items-center gap-1">
                      <Flame size={11} className="text-amber-500" />
                      <span>精選探索亮點：</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {highlightTopics.map((topic, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[11px] font-semibold py-0.5 px-2 rounded-md"
                          style={{
                            backgroundColor: `${subject.color}10`,
                            color: subject.color,
                            border: `1px solid ${subject.color}20`
                          }}
                        >
                          #{topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Unit Progress Mini-bar */}
                  <div className="mt-3 pt-2">
                    <div className="flex justify-between items-center text-[11px] text-secondary font-bold mb-1">
                      <span>學習進度：{completedCount} / {unitCount} 單元</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          width: `${progressPercent}%`, 
                          height: '100%', 
                          backgroundColor: subject.color,
                          borderRadius: '3px',
                          transition: 'width 0.3s ease'
                        }} 
                      />
                    </div>
                  </div>
                </div>

                {/* Subject Dual Actions (進入闖關 + 講義下載) */}
                <div 
                  className="flex flex-col gap-2 pt-4 mt-3 border-t"
                  style={{ borderTop: '1px solid var(--border-light)' }}
                >
                  <div className="flex items-center gap-2">
                    {/* Primary Button: 進入學科學習 */}
                    <Link
                      to={`/subject/${subject.id}`}
                      onClick={() => {
                        triggerHaptic('selection');
                        playSound('ios_tap');
                      }}
                      className="ios-pressable btn-primary flex-1 flex items-center justify-center gap-1.5 text-xs font-black py-2.5 px-3 text-center"
                      style={{
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: subject.color,
                        borderColor: subject.color,
                        color: '#ffffff',
                        textDecoration: 'none',
                        boxShadow: `0 3px 10px ${subject.color}35`
                      }}
                    >
                      <span>🚀 進入課堂 ({unitCount} 關)</span>
                      <ArrowRight size={13} />
                    </Link>

                    {/* Secondary Button: 專屬章節講義 */}
                    <Link
                      to={`/exam-notes/${subject.id}`}
                      onClick={() => {
                        triggerHaptic('light');
                        playSound('ios_tap');
                      }}
                      className="ios-pressable btn-outline flex items-center justify-center gap-1 text-xs font-bold py-2.5 px-3"
                      style={{
                        borderRadius: 'var(--radius-md)',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                      title="查看並下載本學科段考講義與考前重點"
                    >
                      <FileText size={13} />
                      <span>章節講義</span>
                    </Link>
                  </div>

                  {/* Fast Semester Pills */}
                  <div className="flex items-center justify-between text-[11px] text-secondary px-1">
                    <span className="font-bold">快速跳轉：</span>
                    <div className="flex gap-2">
                      <Link 
                        to={`/exam-notes/${subject.id}/6A`} 
                        className="hover:underline font-bold"
                        style={{ color: subject.color }}
                      >
                        📘 6上講義
                      </Link>
                      <span>·</span>
                      <Link 
                        to={`/exam-notes/${subject.id}/6B`} 
                        className="hover:underline font-bold"
                        style={{ color: subject.color }}
                      >
                        📗 6下講義
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 📑 4. 【全新高光】章節講義與考前手冊快速下載中心 */}
      {/* ============================================================ */}
      <LectureNotesDownloadHub />

      {/* ============================================================ */}
      {/* ☀️ 5. 每日自主微任務 (Daily Quest) */}
      {/* ============================================================ */}
      <DailyQuestCard />

      {/* ============================================================ */}
      {/* 🎮 6. 沉浸式素養與實戰工具殿堂 (互動實驗、短影音、魔王城堡、計時模擬) */}
      {/* ============================================================ */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="h2" style={{ margin: 0, fontSize: '1.3rem' }}>
              🎮 沉浸式素養探究與實戰工具殿堂
            </h2>
            <span className="badge badge-accent font-bold">多元自主學習</span>
          </div>
        </div>

        <div
          className="grid gap-3.5"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}
        >
          {/* Card 1: Interactive Labs */}
          <Link
            to="/labs"
            className="card card-hoverable flex items-start gap-3.5 p-4"
            style={{
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1.5px solid var(--border-light)',
              borderLeft: '5px solid #10b981',
              background: 'linear-gradient(135deg, var(--bg-secondary) 0%, rgba(16, 185, 129, 0.08) 100%)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="labs" size="md" />
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-base text-primary">
                <span>互動探究實驗室</span>
                <span className="badge badge-success text-[10px] font-bold">PhET</span>
              </div>
              <div className="text-xs text-secondary mt-1" style={{ lineHeight: 1.5 }}>
                圓面積切割拼貼、槓桿天平、水溶液酸鹼動態科學模擬
              </div>
            </div>
          </Link>

          {/* Card 2: Shorts Reels */}
          <Link
            to="/shorts"
            className="card card-hoverable flex items-start gap-3.5 p-4"
            style={{
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1.5px solid var(--border-light)',
              borderLeft: '5px solid #ec4899',
              background: 'linear-gradient(135deg, var(--bg-secondary) 0%, rgba(236, 72, 153, 0.08) 100%)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="shorts" size="md" />
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-base text-primary">
                <span>知識短影音</span>
                <span className="badge badge-error text-[10px] font-bold">HOT</span>
              </div>
              <div className="text-xs text-secondary mt-1" style={{ lineHeight: 1.5 }}>
                直式全螢幕！30秒微學習+即時突擊快答激勵
              </div>
            </div>
          </Link>

          {/* Card 3: Boss Castle */}
          <Link
            to="/boss-battle"
            className="card card-hoverable flex items-start gap-3.5 p-4"
            style={{
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1.5px solid var(--border-light)',
              borderLeft: '5px solid #8b5cf6',
              background: 'linear-gradient(135deg, var(--bg-secondary) 0%, rgba(139, 92, 246, 0.08) 100%)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="boss-battle" size="md" />
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-base text-primary">
                <span>魔王城堡挑戰賽</span>
                <span className="badge text-[10px] font-bold text-purple-600 bg-purple-100">RPG</span>
              </div>
              <div className="text-xs text-secondary mt-1" style={{ lineHeight: 1.5 }}>
                極速答題魔法雷擊！消滅四大守護魔王奪取智慧水晶
              </div>
            </div>
          </Link>

          {/* Card 4: Memory Game */}
          <Link
            to="/memory-game"
            className="card card-hoverable flex items-start gap-3.5 p-4"
            style={{
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1.5px solid var(--border-light)',
              borderLeft: '5px solid #3b82f6',
              background: 'linear-gradient(135deg, var(--bg-secondary) 0%, rgba(59, 130, 246, 0.08) 100%)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="memory-game" size="md" />
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-base text-primary">
                <span>記憶翻牌對決</span>
                <span className="badge badge-success text-[10px] font-bold">翻牌</span>
              </div>
              <div className="text-xs text-secondary mt-1" style={{ lineHeight: 1.5 }}>
                公式、成語與GEPT字彙連擊翻牌快速配對
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ⚡ 7. 快速充電與考前利器 (閃卡、模擬考、錯題本、英檢、國中先修) */}
      {/* ============================================================ */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="h2" style={{ margin: 0, fontSize: '1.3rem' }}>
            ⚡ 快速充電與段考輔助利器
          </h2>
          <span className="badge badge-accent">全方位支援</span>
        </div>

        <div
          className="grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '14px'
          }}
        >
          <Link
            to="/flashcards"
            className="card card-hoverable flex items-start gap-3.5 p-3.5"
            style={{ 
              borderLeft: '4px solid var(--accent-warning)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-secondary)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="flashcards" size="sm" customColor="#f59e0b" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>速記閃卡</div>
              <div className="text-xs text-secondary" style={{ marginTop: '2px', lineHeight: 1.4 }}>
                公式、專有名詞與核心句型 3 秒快速複習
              </div>
            </div>
          </Link>

          <Link
            to="/mock-exam"
            className="card card-hoverable flex items-start gap-3.5 p-3.5"
            style={{ 
              borderLeft: '4px solid var(--accent-primary)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-secondary)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="mock-exam" size="sm" customColor="#ef4444" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>計時全真模擬</div>
              <div className="text-xs text-secondary" style={{ marginTop: '2px', lineHeight: 1.4 }}>
                10 分鐘 10 題實戰綜合測驗與即時精準解析
              </div>
            </div>
          </Link>

          <Link
            to="/mistakes"
            className="card card-hoverable flex items-start gap-3.5 p-3.5"
            style={{ 
              borderLeft: '4px solid var(--accent-error)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-secondary)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="mistakes" size="sm" customColor="#10b981" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>錯題粉碎本</div>
              <div className="text-xs text-secondary" style={{ marginTop: '2px', lineHeight: 1.4 }}>
                自動收錄易錯陷阱題，智能複習消滅學習弱點
              </div>
            </div>
          </Link>

          <Link
            to="/gept"
            className="card card-hoverable flex items-start gap-3.5 p-3.5"
            style={{ 
              borderLeft: '4px solid hsl(192, 88%, 45%)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-secondary)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="gept" size="sm" customColor="#8b5cf6" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>全民英檢先修</div>
              <div className="text-xs text-secondary" style={{ marginTop: '2px', lineHeight: 1.4 }}>
                GEPT 初級聽力朗讀與五級核心單字特訓
              </div>
            </div>
          </Link>

          <Link
            to="/prep"
            className="card card-hoverable flex items-start gap-3.5 p-3.5"
            style={{ 
              borderLeft: '4px solid var(--accent-purple)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-secondary)',
              textDecoration: 'none'
            }}
          >
            <SubjectIconBadge id="prep" size="sm" customColor="#0ea5e9" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>國中七年級先修</div>
              <div className="text-xs text-secondary" style={{ marginTop: '2px', lineHeight: 1.4 }}>
                國一數學負數、一元一次方程式與理化銜接精華
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 🧭 Guided Start Wizard Anchor */}
      <GuidedStartWizard />

      {/* Lucky Wheel Modal */}
      <DailyLuckyWheel
        isOpen={isWheelOpen}
        onClose={() => setIsWheelOpen(false)}
      />

      {/* Sanctuary Modal */}
      <PetSanctuaryModal
        isOpen={isSanctuaryOpen}
        onClose={() => setIsSanctuaryOpen(false)}
      />

      {/* Gacha Loot Modal */}
      <GachaLootModal
        isOpen={isGachaOpen}
        onClose={() => setIsGachaOpen(false)}
      />
    </div>
  );
};

export default HomePage;
