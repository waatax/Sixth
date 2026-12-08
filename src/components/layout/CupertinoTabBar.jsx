import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  Zap, 
  FlaskConical, 
  Swords, 
  LayoutGrid, 
  X, 
  Timer, 
  CheckCircle2, 
  GraduationCap, 
  FileText, 
  Layers, 
  HelpCircle,
  Globe,
  Search,
  BookmarkCheck,
  Award,
  Lightbulb
} from 'lucide-react';
import { triggerHaptic, playSound } from '../../utils/soundEffects';

const CupertinoTabBar = () => {
  const location = useLocation();
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);

  const mainTabs = [
    { path: '/grade6', label: '八大學科', icon: BookOpen },
    { path: '/top-standard', label: '統測頂標', icon: Award },
    { path: '/duolingo', label: '學習遊戲', icon: Zap },
    { path: '/exam-notes', label: '段考講義', icon: FileText },
  ];

  const moreItems = [
    { path: '/engine', label: '⚡ 三引擎核心實驗室', icon: Zap, color: '#0c7c8a', desc: '六大模組、五階段適配與AI Prompt' },
    { path: '/top-standard', label: '🏆 統測頂標全版本專區', icon: Award, color: '#d97706', desc: '五標雷達、康軒南一翰林何嘉仁對照' },
    { path: '#quick-quiz', label: '⚡ 快速段考測驗選單', icon: Zap, color: '#2563eb', desc: '上下學期×科目×期中期末快速組卷', isQuickQuiz: true },
    { path: '/practice', label: '🎯 小六段考練習室', icon: CheckCircle2, color: '#0c7c8a', desc: '分科期中期末智慧抽題與兩段提示' },
    { path: '/island', label: '🏝️ 小小學習島 (1–6年級)', icon: Globe, color: '#0284c7', desc: '297 座微課程島嶼與趣味遊戲' },
    { path: '/duolingo', label: '🎮 全科學習遊戲闖關', icon: Award, color: '#16a34a', desc: '108課綱全版本課本與參考書遊戲' },
    { path: '/labs', label: '🔬 互動探究實驗室', icon: FlaskConical, color: '#10b981', desc: '動手操作科學與數學模擬實驗' },
    { path: '/shorts', label: '🎬 30秒知識短影音', icon: Zap, color: '#ec4899', desc: '考前重點精華滑卡快覽' },
    { path: '/boss-battle', label: '⚔️ 魔王城堡挑戰賽', icon: Swords, color: '#8b5cf6', desc: '擊敗四大學期段考魔王' },
    { path: '#knowledge-hub', label: '💡 視覺知識庫圖鑑', icon: Lightbulb, color: '#f59e0b', desc: '256 個知識點圖解卡', isHub: true },
    { path: '/exam-notes', label: '章節講義 (PDF)', icon: FileText, color: '#6366f1', desc: '八科段考重點與A4講義' },
    { path: '/flashcards', label: '速記翻翻卡', icon: BookmarkCheck, color: '#f59e0b', desc: '考前重點高效速記' },
    { path: '/mock-exam', label: '全真模擬考', icon: Timer, color: '#ef4444', desc: '倒數計時真實段考' },
    { path: '/mistakes', label: '錯題粉碎擂台', icon: CheckCircle2, color: '#10b981', desc: '揮動重錘擊碎弱點' },
    { path: '/gept', label: '全民英檢先修', icon: Award, color: '#8b5cf6', desc: '單字聽力雙語特訓' },
    { path: '/prep', label: '國中七年級先修', icon: GraduationCap, color: '#0ea5e9', desc: '會考必備銜接要點' },
    { path: '/memory-game', label: '記憶翻牌挑戰', icon: Layers, color: '#ec4899', desc: '專注力與腦力特訓' },
    { path: '/question-bank', label: '段考題型題庫', icon: HelpCircle, color: '#14b8a6', desc: '依段考題型編寫的練習題' },
    { path: '/resources', label: '全臺教育導航', icon: Globe, color: '#64748b', desc: '因材網與開放試題庫' }
  ];

  const handleTabClick = () => {
    triggerHaptic('selection');
    playSound('ios_tap');
  };

  const handleJumpToSearch = () => {
    setIsMoreSheetOpen(false);
    triggerHaptic('light');
    playSound('ios_tap');
    window.dispatchEvent(new CustomEvent('open_command_palette'));
  };

  const isMoreActive = moreItems.some(item => location.pathname === item.path);

  return (
    <>
      {/* Bottom Frosted Cupertino TabBar */}
      <nav aria-label="行動底部導航" className="cupertino-tab-bar">
        {mainTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              onClick={handleTabClick}
              className={`cupertino-tab-item ios-pressable ${isActive ? 'active' : ''}`}
            >
              <div className="tab-icon">
                <Icon size={21} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span>{tab.label}</span>
            </Link>
          );
        })}

        {/* 5th Tab: More Action Sheet Trigger */}
        <button
          onClick={() => {
            setIsMoreSheetOpen(true);
            triggerHaptic('selection');
            playSound('ios_tap');
          }}
          className={`cupertino-tab-item ios-pressable ${isMoreActive ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          aria-label="更多功能選單"
        >
          <div className="tab-icon">
            <LayoutGrid size={21} strokeWidth={isMoreActive ? 2.5 : 2} />
          </div>
          <span>更多功能</span>
        </button>
      </nav>

      {/* iOS Action Sheet for 'More' */}
      {isMoreSheetOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            backgroundColor: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)'
          }}
          onClick={() => setIsMoreSheetOpen(false)}
        >
          <div 
            className="ios-action-sheet" 
            onClick={(e) => e.stopPropagation()}
            style={{
              maxHeight: '85vh',
              overflowY: 'auto'
            }}
          >
            {/* Sheet Handle Indicator (iOS Pull-bar) */}
            <div className="flex justify-center mb-3">
              <div 
                style={{ 
                  width: '42px', 
                  height: '5px', 
                  borderRadius: '3px', 
                  backgroundColor: 'var(--border-strong)', 
                  opacity: 0.7 
                }} 
              />
            </div>

            {/* Sheet Header */}
            <div className="flex justify-between items-center pb-3 mb-3 border-b" style={{ borderColor: 'var(--border-light)' }}>
              <div className="flex items-center gap-2">
                <LayoutGrid size={20} style={{ color: 'var(--accent-primary)' }} />
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                  全功能學習庫
                </span>
              </div>
              <button
                onClick={() => setIsMoreSheetOpen(false)}
                className="ios-pressable flex items-center justify-center"
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                  border: 'none'
                }}
                aria-label="關閉"
              >
                <X size={16} />
              </button>
            </div>

            {/* 🔍 快速主題搜尋快捷條 */}
            <button
              onClick={handleJumpToSearch}
              className="w-full mb-3.5 p-3 rounded-2xl flex items-center justify-between text-left ios-pressable"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1.5px solid var(--accent-primary)',
                color: 'var(--accent-primary)'
              }}
            >
              <div className="flex items-center gap-2.5">
                <Search size={18} />
                <div>
                  <div className="text-xs font-black">🔍 智能探索 64 門主題課堂</div>
                  <div className="text-[10px] text-tertiary">圓面積、酸鹼試紙、修辭、負數一鍵搜尋</div>
                </div>
              </div>
              <span className="text-[11px] font-extrabold py-1 px-2.5 rounded-full bg-white dark:bg-slate-900 shadow-sm">
                前往 ➔
              </span>
            </button>

            {/* Grid of All Modules */}
            <div className="grid grid-cols-2 gap-2.5 mb-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isSelected = location.pathname === item.path;

                if (item.isHub || item.isQuickQuiz) {
                  return (
                    <button
                      key={item.label}
                      onClick={() => {
                        setIsMoreSheetOpen(false);
                        handleTabClick();
                        if (item.isQuickQuiz) {
                          window.dispatchEvent(new CustomEvent('open_quick_quiz_menu'));
                        } else {
                          window.dispatchEvent(new CustomEvent('open_knowledge_hub'));
                        }
                      }}
                      className="ios-pressable p-3 rounded-2xl flex items-start gap-2.5 text-left w-full cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-light)'
                      }}
                    >
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '11px',
                          backgroundColor: `${item.color}18`,
                          border: `1.5px solid ${item.color}35`,
                          color: item.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          boxShadow: `0 2px 6px ${item.color}15`
                        }}
                      >
                        <Icon size={18} strokeWidth={2.2} />
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            fontSize: '0.84rem', 
                            fontWeight: 700, 
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden'
                          }}
                        >
                          {item.label}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => {
                      setIsMoreSheetOpen(false);
                      handleTabClick();
                    }}
                    className="ios-pressable p-3 rounded-2xl flex items-start gap-2.5 text-left"
                    style={{
                      textDecoration: 'none',
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-tertiary)',
                      border: isSelected ? '1.5px solid var(--accent-primary)' : '1px solid var(--border-light)'
                    }}
                  >
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '11px',
                        backgroundColor: `${item.color}18`,
                        border: `1.5px solid ${item.color}35`,
                        color: item.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: `0 2px 6px ${item.color}15`
                      }}
                    >
                      <Icon size={18} strokeWidth={2.2} />
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          fontSize: '0.84rem', 
                          fontWeight: 700, 
                          color: isSelected ? 'var(--accent-text)' : 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                          overflow: 'hidden'
                        }}
                      >
                        {item.label}
                      </div>
                      <div 
                        style={{ 
                          fontSize: '0.68rem', 
                          color: 'var(--text-tertiary)', 
                          marginTop: '2px',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                          overflow: 'hidden'
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CupertinoTabBar;
