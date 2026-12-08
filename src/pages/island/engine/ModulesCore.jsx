import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Pause, Play, Plus, RotateCcw, Scissors, Trash2 } from "lucide-react";
import { gardenLessons, subjectsForGrade } from "../../../data/elementaryGarden.js";
import { STAGE_CURRICULUM_PACKS } from "../../../data/threeEngineData.js";
import { analyzeLessonMetalearning, computePruningMetrics } from "../../../utils/threeEngine.js";
import { playSound } from "../../../utils/soundEffects.js";
import { useIsland } from "../IslandContext.jsx";
import { gradeNames, Rich, subjectById } from "../parts.jsx";

// =========================================================================
// MODULE 01: 第一性原理與課綱裁剪大廳 (Metalearning & Pruning Hub)
// =========================================================================
export function PruningHubPanel() {
  const { island, engine, stage, togglePrune, toggleEmphasize } = useIsland();
  const [grade, setGrade] = useState(island.grade || 6);
  const subjects = subjectsForGrade(grade);
  const [subject, setSubject] = useState(subjects[0]?.id || "math");

  const safeSubject = subjects.some((s) => s.id === subject) ? subject : subjects[0]?.id || "math";
  const stagePack = STAGE_CURRICULUM_PACKS[stage.id] || null;

  const items = useMemo(() => {
    if (stagePack) return stagePack.topics;
    return gardenLessons
      .filter((l) => l.grade === grade && l.subject === safeSubject)
      .map((l) => {
        const m = analyzeLessonMetalearning(l);
        return {
          id: l.id,
          lessonId: l.id,
          subject: subjectById(l.subject)?.name || l.subject,
          title: l.title,
          axiom: m.axiom,
          concepts: [m.columns.concept],
          facts: [m.columns.fact],
          procedures: [m.columns.procedure],
          bottleneck: m.bottleneck,
          examFreq: m.idiotIndex.priority === "core" ? 90 : m.idiotIndex.priority === "essential" ? 75 : 35,
          idiotIndex: m.idiotIndex.score,
          minutes: l.minutes || 5,
          prunable: m.idiotIndex.prunable,
        };
      });
  }, [stagePack, grade, safeSubject]);

  const metrics = useMemo(
    () => computePruningMetrics(items, engine.prunedIds, engine.restoredIds),
    [items, engine.prunedIds, engine.restoredIds],
  );

  return (
    <div className="te-panel">
      <section className="isl-card">
        <div className="isl-card-head">
          <h2>✂️ 模組一：第一性原理與五步減法課綱裁剪大廳</h2>
          <span>10% 課前研究法則</span>
        </div>
        <p className="isl-lead" style={{ marginBottom: 10 }}>
          馬斯克五步法（質疑要求 → 刪除冗餘 → 簡化 → 加速 → 自動化）× Ultralearning 知識三欄分類。先砍掉高「學習白痴指數」的水分，再投入稀缺專注力。
        </p>

        {!stagePack && (
          <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
            <div className="isl-map-grades" role="group" aria-label="選擇國小年級">
              {gradeNames.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  className={grade === i + 1 ? "on" : ""}
                  aria-pressed={grade === i + 1}
                  onClick={() => setGrade(i + 1)}
                >
                  {name}<small>年級</small>
                </button>
              ))}
            </div>
            <div className="isl-chips" role="group" aria-label="選擇科目">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={safeSubject === s.id ? "on" : ""}
                  aria-pressed={safeSubject === s.id}
                  onClick={() => setSubject(s.id)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {stagePack && (
          <p className="te-axiom-line" style={{ marginBottom: 12 }}>
            <b>🏆 專家路徑對標（Benchmarking）：</b>{stagePack.expertBenchmark}
          </p>
        )}

        <div className="te-kpi-row">
          <div className="te-kpi">
            <b>{metrics.keptCount}/{metrics.total}</b>
            <small>保留核心單元</small>
          </div>
          <div className="te-kpi">
            <b>{metrics.prunedCount}</b>
            <small>已裁剪暫緩</small>
          </div>
          <div className="te-kpi">
            <b>{metrics.minutesSaved} 分</b>
            <small>降噪省下時間</small>
          </div>
          <div className="te-kpi">
            <b>{metrics.addBackRatio}%</b>
            <small>10% 補回基準</small>
          </div>
        </div>
        <p style={{ fontSize: ".84em", color: "var(--muted)", marginTop: 8 }}>
          <b>馬斯克減法檢核：</b>{metrics.muskVerdict}
        </p>
      </section>

      <div className="te-topic-list">
        {items.map((item) => {
          const isPruned = engine.prunedIds.includes(item.id);
          const isEmph = engine.emphasizedIds.includes(item.id);
          return (
            <article key={item.id} className={`te-topic-card ${isPruned ? "pruned" : ""} ${isEmph ? "emphasized" : ""}`}>
              <div className="te-stage-top">
                <b>{item.subject} · {item.title}</b>
                <div className="te-command-meta">
                  <span className={`te-badge ${item.idiotIndex >= 2.5 ? "warn" : "good"}`}>
                    白痴指數 {item.idiotIndex} · 出題熱度 {item.examFreq}%
                  </span>
                  <span className="te-badge">{item.minutes} 分鐘</span>
                </div>
              </div>
              <p className="te-axiom-line">
                <b>底層公理：</b><Rich>{item.axiom}</Rich>
              </p>
              <div className="te-3col">
                <div>
                  <b>💡 概念（深度理解）</b>
                  <p><Rich>{item.concepts.join("；")}</Rich></p>
                </div>
                <div>
                  <b>📌 事實（SRS 提取）</b>
                  <p><Rich>{item.facts.join("；")}</Rich></p>
                </div>
                <div>
                  <b>⚙️ 程序（直接演練）</b>
                  <p><Rich>{item.procedures.join("；")}</Rich></p>
                </div>
              </div>
              <div className="te-stage-top">
                <small style={{ color: "var(--muted)" }}>🚧 速率決定瓶頸：<Rich>{item.bottleneck}</Rich></small>
                <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
                  <button
                    type="button"
                    className={`te-mini-btn ${isEmph ? "on" : ""}`}
                    onClick={() => toggleEmphasize(item.id)}
                  >
                    {isEmph ? "★ 核心必攻" : "標為核心"}
                  </button>
                  <button
                    type="button"
                    className={`te-mini-btn ${isPruned ? "warn" : ""}`}
                    onClick={() => togglePrune(item.id)}
                  >
                    <Scissors size={13} aria-hidden="true" />
                    {isPruned ? "↩ 補回（計入10%）" : "裁剪排除"}
                  </button>
                  {item.lessonId && (
                    <Link to={`/explore/${item.lessonId}`} className="te-mini-btn">
                      進入微課 <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// MODULE 02: 心流專注與並行衝刺工作台 (Focus & Parallel Sprint Workbench)
// =========================================================================
const SPRINT_PRESETS = [
  { id: "5min", mins: 5, label: "5 分鐘啟動法則", note: "對抗啟動拖延：承諾只做 5 分鐘即可停止" },
  { id: "25min", mins: 25, label: "25 分鐘番茄衝刺", note: "日常單點突破與主動提取" },
  { id: "50min", mins: 50, label: "50 分鐘深度專注塊", note: "高中／大學／資格考跨章節交錯推導" },
];

export function SprintWorkbenchPanel() {
  const { island, engine, stage, telemetry, completeSprint, addTask, toggleTask, removeTask } = useIsland();
  const initialPreset = SPRINT_PRESETS.find((p) => p.mins === stage.defaultSprintMins) || SPRINT_PRESETS[0];
  const [preset, setPreset] = useState(initialPreset);
  const [secondsLeft, setSecondsLeft] = useState(initialPreset.mins * 60);
  const [running, setRunning] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskTrack, setTaskTrack] = useState("A");

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setJustFinished(true);
          completeSprint({ minutes: preset.mins, mode: preset.id, label: preset.label });
          if (island.sound) playSound("correct");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, preset, completeSprint, island.sound]);

  function pickPreset(p) {
    setRunning(false);
    setJustFinished(false);
    setPreset(p);
    setSecondsLeft(p.mins * 60);
  }

  function handleAddTask(e) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({ track: taskTrack, title: taskTitle.trim(), minutes: taskTrack === "A" ? 25 : 5 });
    setTaskTitle("");
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  // Build Interleaving Queue from 3 different subjects for current grade
  const interleaveQueue = useMemo(() => {
    const g = island.grade || 6;
    const subs = subjectsForGrade(g).slice(0, 3);
    return subs
      .map((s) => {
        const list = gardenLessons.filter((l) => l.grade === g && l.subject === s.id);
        return list[0] ? { subject: s, lesson: list[0] } : null;
      })
      .filter(Boolean);
  }, [island.grade]);

  const trackA = engine.parallelTasks.filter((t) => t.track === "A");
  const trackB = engine.parallelTasks.filter((t) => t.track === "B");

  return (
    <div className="te-panel">
      <div className="te-grid-2">
        {/* Stepped Anti-Procrastination Timer */}
        <section className="isl-card" style={{ display: "grid", gap: 10 }}>
          <h2>⏱️ 階梯式抗拖延計時器（反帕金森死線）</h2>
          <div className="isl-chips" role="group" aria-label="選擇專注時長">
            {SPRINT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={preset.id === p.id ? "on" : ""}
                aria-pressed={preset.id === p.id}
                onClick={() => pickPreset(p)}
              >
                {p.mins} 分
              </button>
            ))}
          </div>
          <div className="te-timer-box">
            <span className="te-badge accent">{preset.label}</span>
            <div className="te-timer-clock" role="timer" aria-live="off">{mm}:{ss}</div>
            <small style={{ color: "var(--muted)" }}>{preset.note}</small>
            <div className="te-btn-row">
              <button
                type="button"
                className="isl-btn"
                onClick={() => {
                  setJustFinished(false);
                  if (secondsLeft === 0) setSecondsLeft(preset.mins * 60);
                  setRunning((r) => !r);
                }}
              >
                {running ? <><Pause size={17} aria-hidden="true" /> 暫停</> : <><Play size={17} aria-hidden="true" /> {secondsLeft === preset.mins * 60 ? "開始衝刺" : "繼續"}</>}
              </button>
              <button
                type="button"
                className="isl-btn-soft"
                onClick={() => {
                  setRunning(false);
                  setJustFinished(false);
                  setSecondsLeft(preset.mins * 60);
                }}
              >
                <RotateCcw size={15} aria-hidden="true" /> 重設
              </button>
            </div>
            {justFinished && (
              <p className="te-badge good">
                🎉 白帽回歸：完成 {preset.mins} 分鐘衝刺！立刻記下你剛打通的一句洞察。
              </p>
            )}
          </div>
          <small style={{ color: "var(--muted)" }}>
            累積完成衝刺：{engine.sprints.length} 次（共 {engine.sprints.reduce((n, s) => n + s.minutes, 0)} 分鐘）
          </small>
        </section>

        {/* Csikszentmihalyi Flow Channel Calibrator */}
        <section className="isl-card" style={{ display: "grid", gap: 10 }}>
          <h2>🌊 心流頻道動態校準儀（Flow Channel）</h2>
          <svg viewBox="0 0 280 180" style={{ width: "100%", height: "auto" }} role="img" aria-label={`心流校準位置：${telemetry.flowZone.label}`}>
            <rect x="34" y="12" width="230" height="140" rx="10" fill="#f8fafc" stroke="#cbd5e1" />
            {/* Anxiety upper-left, Flow diagonal band, Boredom lower-right */}
            <polygon points="34,152 34,12 164,12 34,120" fill="#ffe4e6" opacity="0.65" />
            <polygon points="34,120 164,12 264,12 264,56 120,152 34,152" fill="#d1fae5" opacity="0.75" />
            <polygon points="120,152 264,56 264,152" fill="#e0f2fe" opacity="0.75" />
            <text x="58" y="36" fontSize="11" fontWeight="700" fill="#be123c">焦慮過載區</text>
            <text x="148" y="84" fontSize="12" fontWeight="800" fill="#166534" textAnchor="middle">黃金心流頻道</text>
            <text x="210" y="138" fontSize="11" fontWeight="700" fill="#0e7490" textAnchor="middle">舒適無聊區</text>
            <circle
              cx={34 + (telemetry.flowZone.x / 100) * 230}
              cy={152 - (telemetry.flowZone.y / 100) * 140}
              r="8"
              fill={telemetry.flowZone.color}
              stroke="#fff"
              strokeWidth="2.5"
            />
            <text x="148" y="170" fontSize="10" fill="#55637a" textAnchor="middle">目前能力掌握度 →</text>
            <text x="14" y="84" fontSize="10" fill="#55637a" textAnchor="middle" transform="rotate(-90 14 84)">任務難度 →</text>
          </svg>
          <p className="te-axiom-line" style={{ borderLeftColor: telemetry.flowZone.color }}>
            <b>{telemetry.flowZone.label}：</b>{telemetry.flowZone.advice}
          </p>
          <div style={{ display: "grid", gap: 6 }}>
            <b style={{ fontSize: ".88em" }}>🔀 建議跨科交錯學習排程（Interleaving）</b>
            {interleaveQueue.map(({ subject, lesson }, i) => (
              <Link key={lesson.id} to={`/explore/${lesson.id}`} className="te-task-row" style={{ justifyContent: "space-between" }}>
                <span>{i + 1}. {subject.name} · {lesson.title}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Anti-Parkinson Parallel Processing Kanban */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>🚀 馬斯克並行推進看板（消除線性等待浪費）</h2>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          將主線深度推進（軌道 A）與碎片閉卷提取／複習（軌道 B）並行排程，避免 A 卡住就浪費整段時間。
        </p>
        <form onSubmit={handleAddTask} className="te-input-row">
          <select
            className="te-select"
            style={{ flex: "0 0 auto", width: "auto" }}
            value={taskTrack}
            onChange={(e) => setTaskTrack(e.target.value)}
            aria-label="選擇並行軌道"
          >
            <option value="A">軌道 A（深度主線）</option>
            <option value="B">軌道 B（碎片提取）</option>
          </select>
          <input
            type="text"
            className="te-input"
            style={{ flex: "1 1 180px" }}
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="輸入具體可驗證衝刺任務（禁止模糊寫『讀一小時書』）"
            aria-label="新增並行衝刺任務"
          />
          <button type="submit" className="te-mini-btn on">
            <Plus size={15} aria-hidden="true" /> 新增
          </button>
        </form>
        <div className="te-grid-2">
          <div style={{ display: "grid", gap: 6 }}>
            <b style={{ fontSize: ".9em", color: "var(--sea-dark)" }}>軌道 A：深度實戰與公理突破</b>
            <div className="te-track-list">
              {trackA.map((t) => (
                <div key={t.id} className={`te-task-row ${t.done ? "done" : ""}`}>
                  <button type="button" className="te-task-check" aria-pressed={t.done} aria-label={`標記完成 ${t.title}`} onClick={() => toggleTask(t.id)}>
                    {t.done && <Check size={15} aria-hidden="true" />}
                  </button>
                  <span style={{ flex: 1, fontSize: ".88em" }}>{t.title}</span>
                  <button type="button" className="te-mini-btn" aria-label={`刪除 ${t.title}`} onClick={() => removeTask(t.id)}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            <b style={{ fontSize: ".9em", color: "#6d28d9" }}>軌道 B：並行閉卷提取與錯題卡</b>
            <div className="te-track-list">
              {trackB.map((t) => (
                <div key={t.id} className={`te-task-row ${t.done ? "done" : ""}`}>
                  <button type="button" className="te-task-check" aria-pressed={t.done} aria-label={`標記完成 ${t.title}`} onClick={() => toggleTask(t.id)}>
                    {t.done && <Check size={15} aria-hidden="true" />}
                  </button>
                  <span style={{ flex: 1, fontSize: ".88em" }}>{t.title}</span>
                  <button type="button" className="te-mini-btn" aria-label={`刪除 ${t.title}`} onClick={() => removeTask(t.id)}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// MODULE 03: 高擬真直接實戰場 (Directness & Extreme Arena)
// =========================================================================
export function DirectArenaPanel() {
  const { island, engine, stage, addMilestone, toggleMilestone, addQuestionCard } = useIsland();
  const stagePack = STAGE_CURRICULUM_PACKS[stage.id] || null;
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [showAxiom, setShowAxiom] = useState(false);
  const [milestoneText, setMilestoneText] = useState("");

  const sampleList = useMemo(() => {
    if (stagePack) {
      return stagePack.topics.map((t) => ({
        id: t.id,
        subject: t.subject,
        title: t.title,
        ...t.sampleQ,
      }));
    }
    const g = island.grade || 6;
    return gardenLessons
      .filter((l) => l.grade === g && l.questions.some((q) => q.type === "mcq"))
      .slice(0, 6)
      .map((l) => {
        const q = l.questions.find((x) => x.type === "mcq");
        return {
          id: l.id,
          subject: subjectById(l.subject)?.name || l.subject,
          title: l.title,
          question: q.question,
          options: q.options,
          answerIndex: q.answerIndex,
          axiomHint: l.goal,
          explanation: q.explanation,
        };
      });
  }, [stagePack, island.grade]);

  const current = sampleList[idx % Math.max(1, sampleList.length)];
  const answered = picked !== null;
  const isRight = answered && picked === current?.answerIndex;

  function handleAddMilestone(e) {
    e.preventDefault();
    if (!milestoneText.trim()) return;
    addMilestone(milestoneText.trim());
    setMilestoneText("");
  }

  return (
    <div className="te-panel">
      {/* Flight Simulator Quick Extreme Challenge */}
      {current && (
        <section className="isl-card" style={{ display: "grid", gap: 10 }}>
          <div className="isl-card-head">
            <h2>🎯 飛行模擬實戰場（{stage.fullName}）</h2>
            <span>第 {(idx % sampleList.length) + 1}/{sampleList.length} 題</span>
          </div>
          <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
            極限思維（Extreme Thinking）：拒絕「等我準備好再開始」，直接置身真實應用場景暴露缺口！
          </p>
          <div className="te-badge accent" style={{ justifySelf: "start" }}>
            {current.subject} · {current.title}
          </div>
          <h3 style={{ fontSize: "1.1em", lineHeight: 1.5 }}><Rich>{current.question}</Rich></h3>
          <div className="isl-options">
            {current.options.map((opt, i) => {
              const cls = [
                picked === i && "picked",
                answered && i === current.answerIndex && "right",
                answered && picked === i && !isRight && "wrong",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={opt}
                  type="button"
                  className={cls}
                  disabled={answered}
                  onClick={() => {
                    setPicked(i);
                    if (island.sound) playSound(i === current.answerIndex ? "correct" : "wrong");
                  }}
                >
                  <span className="isl-letter" aria-hidden="true">{"ABCD"[i]}</span>
                  <span><Rich>{opt}</Rich></span>
                </button>
              );
            })}
          </div>
          {!answered && (
            <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
              <button type="button" className="te-mini-btn" onClick={() => setShowAxiom((v) => !v)}>
                {showAxiom ? "隱藏公理線索" : "⚡ 只看底層公理線索（不看詳解）"}
              </button>
            </div>
          )}
          {showAxiom && !answered && (
            <p className="te-axiom-line"><b>第一性公理提示：</b>{current.axiomHint}</p>
          )}
          {answered && (
            <div className={`isl-feedback ${isRight ? "good" : "again"}`} role="status">
              <strong>{isRight ? "遷移驗證通過！" : "偵測到遷移缺口（高價值遙測訊號）"}</strong>
              <p><Rich>{current.explanation}</Rich></p>
              <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
                <button
                  type="button"
                  className="isl-btn"
                  onClick={() => {
                    setIdx((n) => n + 1);
                    setPicked(null);
                    setShowAxiom(false);
                  }}
                >
                  下一題實戰 <ArrowRight size={16} aria-hidden="true" />
                </button>
                {!isRight && (
                  <button
                    type="button"
                    className="te-mini-btn"
                    onClick={() =>
                      addQuestionCard({
                        prompt: current.question,
                        answer: `${current.options[current.answerIndex]}（${current.explanation}）`,
                        subject: current.subject,
                        faultCode: "ERR-T",
                      })
                    }
                  >
                    收入問題筆記本
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="te-btn-row" style={{ justifyContent: "flex-start", marginTop: 4 }}>
            <Link to="/check" className="te-mini-btn on">進入全真限時小考（Overkill）</Link>
            <Link to="/top-standard" className="te-mini-btn">小六統測頂標殿堂</Link>
            <Link to="/practice" className="te-mini-btn">64 單元練習室</Link>
          </div>
        </section>
      )}

      {/* IKEA Effect Project-Based Workshop */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <div className="isl-card-head">
          <h2>🛠️ 專案導向工作坊（IKEA 效應 · CD4 所有權）</h2>
          <span>{engine.projectMilestones.filter((m) => m.done).length}/{engine.projectMilestones.length} 完成</span>
        </div>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          人類對親手組裝創造的作品擁有極高所有權感。先定義一個真實作品目標（報告、程式、教案或實驗），卡關時再回頭補知識。
        </p>
        <form onSubmit={handleAddMilestone} className="te-input-row">
          <input
            type="text"
            className="te-input"
            style={{ flex: "1 1 200px" }}
            value={milestoneText}
            onChange={(e) => setMilestoneText(e.target.value)}
            placeholder="新增你的作品實作里程碑（例如：完成一份 3 頁數據分析報告）"
            aria-label="新增作品實作里程碑"
          />
          <button type="submit" className="te-mini-btn on">
            <Plus size={15} aria-hidden="true" /> 加入作品清單
          </button>
        </form>
        <div className="te-track-list">
          {engine.projectMilestones.map((m) => (
            <div key={m.id} className={`te-task-row ${m.done ? "done" : ""}`}>
              <button type="button" className="te-task-check" aria-pressed={m.done} aria-label={`切換完成 ${m.title}`} onClick={() => toggleMilestone(m.id)}>
                {m.done && <Check size={15} aria-hidden="true" />}
              </button>
              <span style={{ flex: 1, fontSize: ".9em" }}>{m.title}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
