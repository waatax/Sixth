import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, Flame, RotateCcw, Search, Sparkles } from "lucide-react";
import { gardenLessons, subjectsForGrade } from "../../data/elementaryGarden.js";
import { EDUCATION_STAGES, SIX_MODULES, STAGE_CURRICULUM_PACKS } from "../../data/threeEngineData.js";
import { lessonState, recommendLesson, taipeiDay } from "../../utils/gardenEngine.js";
import { DAILY_GOAL, levelOf, questsOf, streakOf } from "../../utils/islandGame.js";
import { bartleById } from "../../utils/threeEngine.js";
import { useIsland } from "./IslandContext.jsx";
import { gradeNames, IslandScene, Ring, subjectById, SubjectIcon, subjectVars } from "./parts.jsx";
import { StageSwitcherBar } from "./ThreeEngineWidgets.jsx";

const games = [
  ["/games/rocket", "🚀", "火箭速算"],
  ["/games/match", "🃏", "翻牌配對"],
  ["/games/sort", "🗂️", "分類島"],
  ["/games/boss", "🏆", "島主挑戰"],
];

function GradePicker({ grade, onPick, big }) {
  return (
    <div className={`isl-grades ${big ? "big" : ""}`} role="group" aria-label="選擇年級">
      {gradeNames.map((name, i) => (
        <button type="button" key={name} className={grade === i + 1 ? "on" : ""} aria-pressed={grade === i + 1} onClick={() => onPick(i + 1)}>
          <b>{name}</b>
          <small>年級</small>
        </button>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { island, progress, engine, nowTs, stage, journey, telemetry, setPref, setStage } = useIsland();
  const [params, setParams] = useSearchParams();
  const asked = Number(params.get("grade"));
  useEffect(() => {
    document.title = "小小學習島｜三引擎跨階段智慧學習系統";
  }, []);
  useEffect(() => {
    if (asked >= 1 && asked <= 6 && Number.isInteger(asked) && asked !== island.grade) setPref("grade", asked);
  }, [asked, island.grade, setPref]);

  const grade = island.grade;
  const lessons = useMemo(() => gardenLessons.filter((l) => l.grade === (grade || 6)), [grade]);
  const level = levelOf(island.xp);
  const streak = streakOf(island);
  const today = island.days[taipeiDay()] || { xp: 0 };
  const quests = questsOf(island);
  const bartle = bartleById(engine.bartle);

  const [wonderSeed, setWonderSeed] = useState(0);
  const wonderLesson = useMemo(() => {
    if (!lessons.length) return null;
    const list = lessons.filter((l) => l.funFact);
    if (!list.length) return lessons[0];
    const dayStr = taipeiDay();
    const charSum = [...dayStr].reduce((s, c) => s + c.charCodeAt(0), 0);
    const idx = Math.abs(charSum + wonderSeed) % list.length;
    return list[idx];
  }, [lessons, wonderSeed]);

  // Discovery + Onboarding Screen (preserves SSR contract: "小小學習島" & "你現在幾年級")
  if (!grade && stage.id === "elementary") {
    return (
      <div className="isl-welcome">
        <IslandScene level={2} />
        <h1>歡迎來到小小學習島！</h1>
        <p>融合「超速學習 × 第一性原理 × 八角人本動機」三引擎，先畫地圖減法，再用圖解與實戰真正學懂。</p>
        <div className="te-welcome-stages" role="group" aria-label="選擇學習階段">
          {EDUCATION_STAGES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`te-welcome-stage-btn ${stage.id === s.id ? "on" : ""}`}
              aria-pressed={stage.id === s.id}
              onClick={() => setStage(s.id)}
            >
              <span aria-hidden="true">{s.emoji}</span>
              <span>{s.label}</span>
              <small>{s.shortTag}</small>
            </button>
          ))}
        </div>
        <h2>你現在幾年級？</h2>
        <GradePicker grade={0} big onPick={(n) => setPref("grade", n)} />
        <small>之後隨時可切換國小／國中／高中／大學／資格考五大模式。</small>
      </div>
    );
  }

  const activeGrade = grade || 6;
  const next = recommendLesson(lessons, progress);
  const nextState = lessonState(next, progress);
  const nextSubject = subjectById(next.subject);
  const due = lessons.filter((l) => lessonState(l, progress).due);
  const completed = lessons.filter((l) => lessonState(l, progress).complete).length;
  const stagePack = STAGE_CURRICULUM_PACKS[stage.id] || null;
  const dueCards = engine.questionBook.filter((c) => c.due <= nowTs).length;

  const moduleStats = {
    pruning: engine.prunedIds.length ? `已裁剪 ${engine.prunedIds.length} 項` : "10% 地圖",
    sprint: engine.sprints.length ? `完成 ${engine.sprints.length} 衝刺` : `${stage.defaultSprintMins}分啟動`,
    arena: telemetry.overallAccuracy !== null ? `遷移率 ${telemetry.overallAccuracy}%` : "直接實戰",
    drill: telemetry.topFault ? `瓶頸 ${telemetry.topFault.code}` : "5 大鑽研",
    telemetry: dueCards > 0 ? `${dueCards} 卡待提取` : `${engine.questionBook.length} 題筆記`,
    feynman: engine.feynmanEntries.length ? `${engine.feynmanEntries.length} 則費曼` : "直覺驗收",
  };

  return (
    <div className="isl-home">
      {/* Band 1: 跨階段適配與動態動機旅程控制台 */}
      <StageSwitcherBar />

      {/* Band 2: 沙漠綠洲（Desert Oasis）— 依教育階段呈現唯一最關鍵行動 */}
      {stage.id === "elementary" ? (
        <>
          <section className="isl-next" style={subjectVars(nextSubject)} aria-labelledby="next-title">
            <span className="isl-subject-badge"><SubjectIcon subject={nextSubject} size={26} /></span>
            <div>
              <p className="isl-eyebrow">
                🏜️ 沙漠綠洲 · {nextState.due ? "到期提取複習" : nextState.started ? "接著完成" : "今日最關鍵一步"} · {nextSubject.name}
              </p>
              <h2 id="next-title">{next.title}</h2>
              <p>{next.goal}</p>
            </div>
            <Link to={`/explore/${next.id}`} className="isl-btn isl-btn-wide">
              出發 <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>

          <section className="isl-hero" aria-labelledby="home-title">
            <IslandScene level={level.level} />
            <div className="isl-hero-info">
              <p className="isl-eyebrow">{stage.rhythmLabel}</p>
              <h1 id="home-title">{gradeNames[activeGrade - 1]}年級的探險家，你好！</h1>
              <p className="isl-level-name">Lv.{level.level} {level.name} · {bartle.emoji} {bartle.name}模式</p>
              <div className="isl-xp" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="升級進度">
                <span style={{ width: `${level.progress * 100}%` }} />
              </div>
              <small>{level.next ? `再 ${level.toNext} 點真實進展，小島解鎖「${level.next.unlock}」（嚴禁空洞簽到點數）` : "你已經是學習島主了！"}</small>
            </div>
          </section>
        </>
      ) : (
        <section className="te-command-hero" aria-labelledby="home-title">
          <p className="isl-eyebrow">{stage.heroEyebrow}</p>
          <h1 id="home-title">{stage.heroMission}</h1>
          <p>{stage.pruningStrategy}</p>
          <div className="te-command-meta">
            <span className="te-badge accent">{stage.rhythmLabel}</span>
            <span className="te-badge">{bartle.emoji} {bartle.name}：{bartle.drive}</span>
            <span className="te-badge">{journey.current.name}：{journey.current.ultralearningStep}</span>
          </div>
          <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
            <Link to={`/engine/${bartle.recommendedModule}`} className="isl-btn">
              進入推薦模組：{SIX_MODULES.find((m) => m.id === bartle.recommendedModule)?.shortName} <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/engine/pruning" className="isl-btn-soft">
              ✂️ 啟動五步課綱減法
            </Link>
            <Link to="/engine/prompts" className="isl-btn-soft">
              🤖 產生專屬 AI Prompt
            </Link>
          </div>
        </section>
      )}

      {/* Band 3: 三引擎六大核心功能模組流 */}
      <section className="te-six-section" aria-labelledby="six-mod-title">
        <div className="te-six-head">
          <h2 id="six-mod-title">三引擎六大核心學習模組</h2>
          <Link to="/engine/prompts">AI Prompt 工程中樞 <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
        <div className="te-six-grid">
          {SIX_MODULES.map((m) => (
            <Link key={m.id} to={`/engine/${m.id}`} className="te-mod-card">
              <div className="te-mod-top">
                <span className="te-mod-num">{m.emoji} {m.num} {m.shortName}</span>
                <span className="te-mod-stat">{moduleStats[m.id]}</span>
              </div>
              <b>{m.name}</b>
              <small>{m.summary}</small>
            </Link>
          ))}
        </div>
      </section>

      {/* Non-Elementary Stage Curated First-Principles Pack Preview */}
      {stagePack && (
        <section className="isl-card" aria-labelledby="stage-pack-title">
          <div className="isl-card-head">
            <h2 id="stage-pack-title">{stage.emoji} {stagePack.title}</h2>
            <Link to="/engine/pruning">完整裁剪 <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <p className="isl-lead" style={{ marginBottom: 10 }}>
            <b>專家對標：</b>{stagePack.expertBenchmark}
          </p>
          <div className="te-topic-list">
            {stagePack.topics.map((t) => {
              const isPruned = engine.prunedIds.includes(t.id);
              return (
                <div key={t.id} className={`te-topic-card ${isPruned ? "pruned" : ""}`}>
                  <div className="te-stage-top">
                    <b>{t.subject} · {t.title}</b>
                    <span className={`te-badge ${t.prunable ? "warn" : "good"}`}>
                      出題熱度 {t.examFreq}% · 白痴指數 {t.idiotIndex}
                    </span>
                  </div>
                  <p className="te-axiom-line"><b>第一性公理：</b>{t.axiom}</p>
                  <div className="te-meta-foot">
                    <span>🚧 速率決定瓶頸：{t.bottleneck}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Grade 6 Flagship Top-Standard & All-Publisher Hub */}
      {activeGrade === 6 && stage.id === "elementary" && (
        <section className="isl-g6-hub" aria-labelledby="g6-hub-title">
          <div className="isl-g6-hub-head">
            <span className="isl-g6-badge">👑 小六專屬旗艦領航</span>
            <h2 id="g6-hub-title">108 課綱全版本段考預備 ＆ 統測頂標殿堂</h2>
            <p>完整對齊康軒、南一、翰林（英語含何嘉仁、朗文、敦煌），涵蓋八科 64 單元深度圖解、五標雷達與遊戲化闖關評量。</p>
          </div>
          <div className="isl-g6-hub-links">
            <Link to="/top-standard" className="isl-g6-primary">🏆 統測頂標＆全版本專區</Link>
            <Link to="/grade6">📚 八大學科 64 單元</Link>
            <Link to="/practice">🎯 段考練習室</Link>
            <Link to="/exam-notes">📒 考前講義 PDF</Link>
          </div>
        </section>
      )}

      {/* Band 4: CD7 好奇復活節彩蛋（今日奇妙探索） */}
      {wonderLesson && (
        <section className="isl-wonder-box" aria-labelledby="wonder-title">
          <div className="isl-wonder-box-head">
            <span className="isl-wonder-tag"><Sparkles size={14} aria-hidden="true" /> CD7 好奇彩蛋 · 今日奇妙探索</span>
            <button
              type="button"
              className="isl-wonder-shuffle"
              onClick={() => setWonderSeed((s) => s + 1)}
              title="換一則奇妙發現"
              aria-label="換一則奇妙發現"
            >
              換一則 🎲
            </button>
          </div>
          <div className="isl-wonder-body">
            <div className="isl-wonder-text">
              <h3 id="wonder-title">
                <b>{subjectById(wonderLesson.subject).name}</b> · {wonderLesson.title}
              </h3>
              <p>{wonderLesson.funFact}</p>
            </div>
            <Link to={`/explore/${wonderLesson.id}`} className="isl-wonder-link">
              去解密 <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Band 5: 白帽每日真實任務 ＋ 程序化反射遊戲 */}
      <div className="isl-home-cols">
        <section className="isl-card isl-today" aria-labelledby="today-title">
          <div className="isl-today-head">
            <Ring value={today.xp} max={DAILY_GOAL} size={68} color="var(--sea)" label={`今日真實進展 ${today.xp}／${DAILY_GOAL}`}>
              <b>{Math.min(today.xp, 99)}</b>
            </Ring>
            <div>
              <h2 id="today-title">今日真實行動（白帽）</h2>
              <p className="isl-streak"><Flame size={15} aria-hidden="true" /> 連續 {streak} 天 · 休息一天不會中斷</p>
            </div>
          </div>
          <ul className="isl-quests">
            {quests.map((q) => (
              <li key={q.id} className={q.done ? "done" : ""}>
                <Link to={q.to}>
                  <span className="isl-quest-icon" aria-hidden="true">{q.done ? <Check size={18} /> : q.icon}</span>
                  <span>{q.label}{q.max ? ` (${q.value}/${q.max})` : ""}</span>
                  <span className="sr-only">{q.done ? "已完成" : "尚未完成"}</span>
                </Link>
              </li>
            ))}
          </ul>
          {due.length > 0 && (
            <Link to={`/explore/${due[0].id}`} className="isl-review-link">
              <RotateCcw size={16} aria-hidden="true" /> {due.length} 課已達記憶臨界點，回來提取複習
            </Link>
          )}
        </section>

        <section className="isl-card" aria-labelledby="game-title">
          <div className="isl-card-head">
            <h2 id="game-title">程序化反射特訓（有每日上限）</h2>
            <Link to="/games">全部遊戲 <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="isl-game-mini">
            {games.map(([to, emoji, name]) => (
              <Link key={to} to={to}>
                <span aria-hidden="true">{emoji}</span>
                {name}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Band 6: 108 課綱 1–6 年級全學科知識地圖 */}
      <section aria-labelledby="sub-title">
        <div className="isl-section-head">
          <h2 id="sub-title">{gradeNames[activeGrade - 1]}年級 108 課綱知識島</h2>
          <span>{completed} / {lessons.length} 課</span>
        </div>
        <GradePicker grade={activeGrade} onPick={(n) => { setPref("grade", n); setParams({}, { replace: true }); }} />
        <div className="isl-subjects">
          {subjectsForGrade(activeGrade).map((s) => {
            const list = lessons.filter((l) => l.subject === s.id);
            const done = list.filter((l) => lessonState(l, progress).complete).length;
            return (
              <Link key={s.id} to={`/map?grade=${activeGrade}&subject=${s.id}`} className="isl-subject" style={subjectVars(s)}>
                <Ring value={done} max={list.length} size={58} label={`${s.name}完成 ${done}／${list.length}`}>
                  <SubjectIcon subject={s} size={24} />
                </Ring>
                <b>{s.name}</b>
                <small>{done}/{list.length} 課</small>
              </Link>
            );
          })}
        </div>
        <Link to="/map" className="isl-search-link">
          <Search size={18} aria-hidden="true" /> 用課本單元名稱找課、做三欄拆解與課綱減法
        </Link>
      </section>

      <section className="isl-more" aria-label="更多學習工具">
        <Link to="/engine"><span aria-hidden="true">⚡</span><b>三引擎工作台</b><small>六大模組一站操作</small></Link>
        <Link to="/engine/prompts"><span aria-hidden="true">🤖</span><b>AI Prompt 中樞</b><small>四大場景一鍵生成</small></Link>
        {activeGrade === 6 && <Link to="/top-standard"><span aria-hidden="true">🏆</span><b>統測頂標專區</b><small>全版本對照與五標</small></Link>}
        {activeGrade === 6 && <Link to="/grade6"><span aria-hidden="true">📚</span><b>小六八大學科</b><small>64 單元深度圖解</small></Link>}
        <Link to="/check"><span aria-hidden="true">📡</span><b>實戰小考遙測</b><small>定位速率決定瓶頸</small></Link>
        {activeGrade === 6 && <Link to="/practice"><span aria-hidden="true">🎓</span><b>小六練習室</b><small>64 單元與題庫</small></Link>}
        {activeGrade === 6 && <Link to="/exam-notes"><span aria-hidden="true">📒</span><b>段考講義與影片</b><small>八科複習與練習</small></Link>}
        <Link to="/labs"><span aria-hidden="true">🔬</span><b>互動實驗</b><small>動手驗證想法</small></Link>
        <Link to="/flashcards"><span aria-hidden="true">🗂️</span><b>記憶閃卡</b><small>先回想再翻面</small></Link>
      </section>
    </div>
  );
}
