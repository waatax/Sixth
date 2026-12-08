import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Lock, Plus, Radio, RotateCcw, ShieldCheck, Trash2, Unlock } from "lucide-react";
import { gardenLessons } from "../../../data/elementaryGarden.js";
import {
  ARCHITECTURAL_GUARDRAILS,
  DRILL_TOOLS,
  FAULT_CODES,
  REUSABLE_PROMPT_PATTERNS,
  STAGE_CURRICULUM_PACKS,
  SYSTEM_PROMPT_DIMENSIONS,
} from "../../../data/threeEngineData.js";
import { taipeiDay } from "../../../utils/gardenEngine.js";
import { evaluateFeynmanExplanation, generateEnginePrompt } from "../../../utils/threeEngine.js";
import { useIsland } from "../IslandContext.jsx";
import { gradeNames, subjectById } from "../parts.jsx";

// =========================================================================
// MODULE 04: 瓶頸微技能診斷與鑽研實驗室 (Drill & Bottleneck Lab)
// =========================================================================
export function BottleneckDrillPanel() {
  const { telemetry, island } = useIsland();
  const [activeTool, setActiveTool] = useState("time-slicing");
  const [sliceSec, setSliceSec] = useState(15);
  const [sliceRunning, setSliceRunning] = useState(false);

  useEffect(() => {
    if (!sliceRunning) return undefined;
    const t = setInterval(() => {
      setSliceSec((s) => {
        if (s <= 1) {
          setSliceRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [sliceRunning]);

  const targetGrade = island.grade || 6;
  // Find prerequisite lessons (one grade earlier in the weakest subject) for Prerequisite Chaining
  const prereqLessons = useMemo(() => {
    const weakSubId = telemetry.weakestSubject?.id || "math";
    const lowerGrade = Math.max(1, targetGrade - 1);
    return gardenLessons.filter((l) => l.grade === lowerGrade && l.subject === weakSubId).slice(0, 4);
  }, [telemetry.weakestSubject, targetGrade]);

  const weakLessons = useMemo(() => {
    const wrongItems = telemetry.weakestSubject?.wrongKeys || [];
    if (wrongItems.length) {
      const seen = new Set();
      return wrongItems
        .filter((w) => {
          if (seen.has(w.lessonId)) return false;
          seen.add(w.lessonId);
          return true;
        })
        .slice(0, 4);
    }
    return gardenLessons
      .filter((l) => l.grade === targetGrade)
      .slice(0, 3)
      .map((l) => ({ lessonId: l.id, lessonTitle: l.title }));
  }, [telemetry.weakestSubject, targetGrade]);

  const typeLabel = { mcq: "選擇題", tf: "是非題", num: "填數字", ord: "順序題", pair: "配對題" };

  return (
    <div className="te-panel">
      {/* Roger Craig Weakness Visualization & Rate-Determining Step */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>🔬 速率決定步驟（Rate-Determining Step）診斷圖</h2>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          借鏡 Roger Craig 弱點視覺化分析：單點鑽研只為了解決拖垮整體表現的唯一核心瓶頸，絕不陷入糟糕的局部優化。
        </p>
        <div className="te-kpi-row">
          <div className="te-kpi">
            <b>{telemetry.weakestSubject ? subjectById(telemetry.weakestSubject.id)?.name || telemetry.weakestSubject.id : "待測"}</b>
            <small>最弱科目瓶頸</small>
          </div>
          <div className="te-kpi">
            <b>{telemetry.weakestType ? typeLabel[telemetry.weakestType.id] || telemetry.weakestType.id : "待測"}</b>
            <small>最弱題型微技能</small>
          </div>
          <div className="te-kpi">
            <b>{telemetry.topFault ? telemetry.topFault.code : "無故障"}</b>
            <small>最高頻故障碼</small>
          </div>
          <div className="te-kpi">
            <b>{telemetry.avgLatencySec ? `${telemetry.avgLatencySec}s` : "–"}</b>
            <small>平均提取耗時</small>
          </div>
        </div>

        {telemetry.subjectList.length > 0 ? (
          <ul className="isl-bars">
            {telemetry.subjectList.map((s) => {
              const sub = subjectById(s.id);
              return (
                <li key={s.id}>
                  <span>{sub?.name || s.id}</span>
                  <i>
                    <b
                      style={{
                        width: `${s.accuracy}%`,
                        background: s.accuracy < 65 ? "#be123c" : s.accuracy < 85 ? "#d97706" : "#1c7a45",
                      }}
                    />
                  </i>
                  <small>{s.accuracy}%</small>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="te-axiom-line">
            目前尚未累積足夠實戰樣本。請先到 <Link to="/check" style={{ textDecoration: "underline", fontWeight: 800 }}>實戰小考</Link> 完成 5 題，系統會自動標繪你的弱點熱力圖！
          </p>
        )}
      </section>

      {/* Five Drill Tools Interactive Lab */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>⚙️ 五大專業鑽研工具（Direct → Drill）</h2>
        <div className="isl-chips" role="group" aria-label="選擇五大鑽研工具">
          {DRILL_TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={activeTool === t.id ? "on" : ""}
              aria-pressed={activeTool === t.id}
              onClick={() => setActiveTool(t.id)}
            >
              {t.emoji} {t.name.split("（")[0]}
            </button>
          ))}
        </div>

        {DRILL_TOOLS.filter((t) => t.id === activeTool).map((tool) => (
          <div key={tool.id} className="te-meta-card">
            <b>{tool.emoji} {tool.name}</b>
            <p style={{ fontSize: ".88em" }}><b>適用時機：</b>{tool.when}</p>
            <p style={{ fontSize: ".88em" }}><b>操作方式：</b>{tool.how}</p>

            {tool.id === "time-slicing" && (
              <div className="te-timer-box">
                <span className="te-badge accent">15 秒破題起手式時間切片</span>
                <div className="te-timer-clock">{sliceSec}s</div>
                <small style={{ color: "var(--muted)" }}>
                  看一道題目，只在 15 秒內口述「這題要用的第一條公理與第一步算式」，不必算完！
                </small>
                <div className="te-btn-row">
                  <button
                    type="button"
                    className="isl-btn"
                    onClick={() => {
                      if (sliceSec === 0) setSliceSec(15);
                      setSliceRunning((r) => !r);
                    }}
                  >
                    {sliceRunning ? "暫停切片" : "啟動 15 秒破題倒數"}
                  </button>
                  <button type="button" className="isl-btn-soft" onClick={() => { setSliceRunning(false); setSliceSec(15); }}>
                    重設 15s
                  </button>
                </div>
              </div>
            )}

            {tool.id === "prerequisite-chaining" && (
              <div style={{ display: "grid", gap: 6 }}>
                <b style={{ fontSize: ".86em" }}>🔗 自動偵測最短前置知識回溯鏈（{gradeNames[Math.max(0, targetGrade - 2)]}年級基礎）：</b>
                {prereqLessons.map((l) => (
                  <Link key={l.id} to={`/explore/${l.id}`} className="te-task-row" style={{ justifyContent: "space-between" }}>
                    <span>{gradeNames[l.grade - 1]}年級 · {l.title}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}

            {(tool.id === "magnifying-glass" || tool.id === "cognitive-components" || tool.id === "copycat") && (
              <div style={{ display: "grid", gap: 6 }}>
                <b style={{ fontSize: ".86em" }}>🎯 建議立刻單點突破的單元：</b>
                {weakLessons.map((w) => (
                  <Link key={w.lessonId} to={`/explore/${w.lessonId}`} className="te-task-row" style={{ justifyContent: "space-between" }}>
                    <span>{w.lessonTitle}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ))}
                <Link to="/check" className="te-mini-btn on" style={{ justifySelf: "start" }}>
                  前往單一題型聚焦測驗
                </Link>
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

// =========================================================================
// MODULE 05: 主動提取、遙測反饋與抗遺忘引擎 (Retrieval, Telemetry & SRS)
// =========================================================================
export function TelemetrySrsPanel() {
  const { engine, telemetry, addQuestionCard, reviewQuestionCard, removeQuestionCard, updateEngine } = useIsland();
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [subject, setSubject] = useState("核心科目");
  const [faultCode, setFaultCode] = useState("ERR-C");
  const [revealed, setRevealed] = useState({});

  function handleAddCard(e) {
    e.preventDefault();
    if (!prompt.trim() || !answer.trim()) return;
    addQuestionCard({ prompt: prompt.trim(), answer: answer.trim(), subject, faultCode });
    setPrompt("");
    setAnswer("");
  }

  const daysUntilExam = useMemo(() => {
    if (!engine.examDate) return null;
    const diff = Date.parse(`${engine.examDate}T00:00:00+08:00`) - Date.now();
    return Math.ceil(diff / 86400000);
  }, [engine.examDate]);

  return (
    <div className="te-panel">
      {/* Starship SN8 Telemetry: Say Bad News Loudly */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>📡 火箭遙測反饋中心（壞消息大聲說 · 訊號 vs 雜訊）</h2>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          如同星艦 SN8 試飛爆炸後立即定位增壓不足，每一次答錯都是救命遙測訊號。將錯誤分為 4 種可追蹤故障碼：
        </p>
        <div className="te-grid-2">
          {Object.values(FAULT_CODES).map((fc) => {
            const count = telemetry.faultCounts[fc.code] || 0;
            return (
              <div key={fc.code} className="te-meta-card" style={{ borderLeft: `5px solid ${fc.color}` }}>
                <div className="te-stage-top">
                  <span className="te-fault-tag" style={{ background: fc.soft, color: fc.color }}>
                    <Radio size={13} aria-hidden="true" /> {fc.code} · {fc.label}
                  </span>
                  <b>{count} 次</b>
                </div>
                <small style={{ color: "var(--muted)" }}>{fc.signal}</small>
                <small style={{ color: "var(--ink)", fontWeight: 700 }}>修正指令：{fc.action}</small>
              </div>
            );
          })}
        </div>
      </section>

      {/* Safety Margin & Exam Countdown (Guardrail #4) */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>🛡️ 考場安全邊際計算器（防範災難性試錯）</h2>
        <div className="te-grid-2">
          <label style={{ display: "grid", gap: 4, fontSize: ".88em", fontWeight: 700 }}>
            目標及格／頂標門檻（{engine.examTargetScore}%）
            <input
              type="range"
              min="60"
              max="98"
              value={engine.examTargetScore}
              onChange={(e) => updateEngine({ examTargetScore: Number(e.target.value) })}
            />
          </label>
          <label style={{ display: "grid", gap: 4, fontSize: ".88em", fontWeight: 700 }}>
            目標考試／交付日期（CD6 適度迫切感）
            <input
              type="date"
              className="te-input"
              value={engine.examDate}
              onChange={(e) => updateEngine({ examDate: e.target.value })}
            />
          </label>
        </div>
        <div className="te-kpi-row">
          <div className="te-kpi">
            <b>{telemetry.projectedScore !== null ? `${telemetry.projectedScore}%` : "待測"}</b>
            <small>預估實戰穩定度</small>
          </div>
          <div className="te-kpi">
            <b style={{ color: telemetry.safetyMargin !== null && telemetry.safetyMargin < 0 ? "#be123c" : "#1c7a45" }}>
              {telemetry.safetyMargin !== null ? `${telemetry.safetyMargin >= 0 ? "+" : ""}${telemetry.safetyMargin}%` : "待建立"}
            </b>
            <small>安全邊際餘裕</small>
          </div>
          <div className="te-kpi">
            <b>{daysUntilExam !== null ? `${daysUntilExam} 天` : "未設"}</b>
            <small>距離目標倒數</small>
          </div>
          <div className="te-kpi">
            <b>{telemetry.dueCount}</b>
            <small>到期 SRS 題數</small>
          </div>
        </div>
      </section>

      {/* Question-Book (Closed-Book Retrieval replacing passive copying) */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <div className="isl-card-head">
          <h2>📓 問題筆記本（Question-Book · 閉卷主動提取）</h2>
          <span>共 {engine.questionBook.length} 張卡</span>
        </div>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          禁止無效抄寫課本！把任何易錯觀念改寫為「待回答的問題」，利用合意的困難對抗 1/3/7/14 天遺忘曲線。
        </p>
        <form onSubmit={handleAddCard} style={{ display: "grid", gap: 8 }}>
          <div className="te-input-row">
            <input
              type="text"
              className="te-input"
              style={{ flex: "1 1 140px" }}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="科目"
              aria-label="問題筆記本科目"
            />
            <select
              className="te-select"
              style={{ flex: "1 1 160px" }}
              value={faultCode}
              onChange={(e) => setFaultCode(e.target.value)}
              aria-label="選擇故障碼分類"
            >
              {Object.values(FAULT_CODES).map((fc) => (
                <option key={fc.code} value={fc.code}>{fc.code} · {fc.short}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            className="te-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="輸入待提取的問題（例如：為什麼催化劑不會改變化學平衡常數 K？）"
            aria-label="問題卡題目"
          />
          <textarea
            className="te-textarea"
            style={{ minHeight: 68 }}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="輸入白話核心答案與公理依據"
            aria-label="問題卡答案"
          />
          <button type="submit" className="isl-btn" style={{ justifySelf: "start" }}>
            <Plus size={16} aria-hidden="true" /> 建立閉卷問題卡
          </button>
        </form>

        {engine.questionBook.length > 0 ? (
          <div style={{ display: "grid", gap: 8 }}>
            {engine.questionBook.map((card) => {
              const open = Boolean(revealed[card.id]);
              const fc = FAULT_CODES[card.faultCode] || FAULT_CODES["ERR-C"];
              const isDue = card.due <= Date.now();
              return (
                <div key={card.id} className="te-qb-card">
                  <div className="te-stage-top">
                    <span className="te-fault-tag" style={{ background: fc.soft, color: fc.color }}>
                      {card.subject} · {fc.code}
                    </span>
                    <small style={{ color: isDue ? "var(--again)" : "var(--muted)", fontWeight: 700 }}>
                      {isDue ? "⏰ 到期提取" : `下次複習：${taipeiDay(card.due)}`} · 連勝 {card.streak}/4
                    </small>
                  </div>
                  <b>{card.prompt}</b>
                  {open ? (
                    <>
                      <div className="te-qb-answer">{card.answer}</div>
                      <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
                        <button
                          type="button"
                          className="te-mini-btn on"
                          onClick={() => {
                            reviewQuestionCard(card.id, true);
                            setRevealed((r) => ({ ...r, [card.id]: false }));
                          }}
                        >
                          <Check size={14} aria-hidden="true" /> 閉卷想出來了（延長 SRS）
                        </button>
                        <button
                          type="button"
                          className="te-mini-btn warn"
                          onClick={() => {
                            reviewQuestionCard(card.id, false);
                            setRevealed((r) => ({ ...r, [card.id]: false }));
                          }}
                        >
                          <RotateCcw size={14} aria-hidden="true" /> 還沒熟（明天重測）
                        </button>
                        <button type="button" className="te-mini-btn" aria-label="刪除此卡" onClick={() => removeQuestionCard(card.id)}>
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="te-mini-btn"
                      style={{ justifySelf: "start" }}
                      onClick={() => setRevealed((r) => ({ ...r, [card.id]: true }))}
                    >
                      先在腦中回想，再翻開驗證答案
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="isl-fav-empty">
            答錯題目時點擊「收入問題筆記本」，或直接在上方建立你的第一張閉卷問題卡！
          </p>
        )}
      </section>
    </div>
  );
}

// =========================================================================
// MODULE 06: 費曼直覺驗收與 A/B 實驗創造室 (Intuition & Experimentation)
// =========================================================================
export function FeynmanStudioPanel() {
  const { engine, stage, saveFeynman, addExperiment } = useIsland();
  const [topic, setTopic] = useState(
    stage.id === "elementary"
      ? "分數除以分數為什麼要顛倒相乘"
      : STAGE_CURRICULUM_PACKS[stage.id]?.topics?.[0]?.title || "第一性原理推導",
  );
  const [draft, setDraft] = useState("");
  const [evalRes, setEvalRes] = useState(null);

  // 10-Minute Struggle Lock Timer (protect intuition building before peeking at solution)
  const [struggleSec, setStruggleSec] = useState(600);
  const [struggleOn, setStruggleOn] = useState(false);

  // Learning A/B Experiment Tracker
  const [hypo, setHypo] = useState("先閉卷前向盲測再看公理，比先看詳解留存率更高");
  const [varA, setVarA] = useState("先看詳解再做題");
  const [varB, setVarB] = useState("先盲測＋10分掙扎再對公理");
  const [scoreA, setScoreA] = useState(65);
  const [scoreB, setScoreB] = useState(88);

  useEffect(() => {
    if (!struggleOn) return undefined;
    const t = setInterval(() => {
      setStruggleSec((s) => {
        if (s <= 1) {
          setStruggleOn(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [struggleOn]);

  function runFeynman() {
    if (!draft.trim()) return;
    const res = evaluateFeynmanExplanation(draft, topic, "");
    setEvalRes(res);
    saveFeynman({ topic: topic.trim() || "費曼白板", text: draft.trim(), score: res.score, verdict: res.verdict });
  }

  function handleSaveAb(e) {
    e.preventDefault();
    if (!varA.trim() || !varB.trim()) return;
    addExperiment({ hypothesis: hypo, variantA: varA, variantB: varB, scoreA, scoreB });
  }

  const mm = String(Math.floor(struggleSec / 60)).padStart(2, "0");
  const ss = String(struggleSec % 60).padStart(2, "0");

  return (
    <div className="te-panel">
      <div className="te-grid-2">
        {/* Feynman Whiteboard + Depth-Illusion Detector */}
        <section className="isl-card" style={{ display: "grid", gap: 10 }}>
          <h2>💡 費曼直覺驗收白板（黃金角落 CD3）</h2>
          <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
            不用抽象術語、舉出生活實例並講透「為什麼成立」。系統將偵測術語跳躍並拋出蘇格拉底層層追問。
          </p>
          <input
            type="text"
            className="te-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="輸入你要驗收的概念主題"
            aria-label="費曼驗收主題"
          />
          <textarea
            className="te-textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="想像你在教一位完全沒學過的朋友：這件事在生活裡就像……因為……所以……如果改變前提就會……"
            aria-label="費曼白話解釋輸入區"
          />
          <button type="button" className="isl-btn" onClick={runFeynman} disabled={!draft.trim()}>
            執行深度錯覺偵測並存入知識庫
          </button>

          {evalRes && (
            <div className="te-meta-card">
              <div className="te-stage-top">
                <b>直覺深度評分：{evalRes.score} / 100</b>
                <span className={`te-badge ${evalRes.score >= 78 ? "good" : "warn"}`}>{evalRes.verdict}</span>
              </div>
              <div className="te-command-meta">
                <span className={`te-badge ${evalRes.checks.hasExample ? "good" : "warn"}`}>
                  {evalRes.checks.hasExample ? "✓ 具象實例" : "✗ 缺生活例子"}
                </span>
                <span className={`te-badge ${evalRes.checks.hasWhy ? "good" : "warn"}`}>
                  {evalRes.checks.hasWhy ? "✓ 因果為什麼" : "✗ 缺原理推導"}
                </span>
                <span className={`te-badge ${evalRes.checks.jargonFree ? "good" : "warn"}`}>
                  {evalRes.checks.jargonFree ? "✓ 白話無跳躍" : "✗ 術語跳躍"}
                </span>
              </div>
              <ul className="isl-guide-list">
                {evalRes.probes.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          )}
        </section>

        {/* 10-Minute Struggle Lock Timer */}
        <section className="isl-card" style={{ display: "grid", gap: 10 }}>
          <h2>🔐 10 分鐘掙扎計時保護鎖</h2>
          <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
            破除「看懂詳解就以為自己會了」的解釋深度錯覺。遇到難題先鎖定詳解 10 分鐘，強迫大腦從第一性公理自行推導！
          </p>
          <div className="te-timer-box">
            <span className="te-badge accent">
              {struggleOn ? <><Lock size={13} aria-hidden="true" /> 推導保護進行中</> : <><Unlock size={13} aria-hidden="true" /> 準備開始獨立推導</>}
            </span>
            <div className="te-timer-clock">{mm}:{ss}</div>
            <div className="te-btn-row">
              <button
                type="button"
                className="isl-btn"
                onClick={() => {
                  if (struggleSec === 0) setStruggleSec(600);
                  setStruggleOn((v) => !v);
                }}
              >
                {struggleOn ? "暫停計時" : "啟動 10 分鐘掙扎推導"}
              </button>
              <button type="button" className="isl-btn-soft" onClick={() => { setStruggleOn(false); setStruggleSec(600); }}>
                重設 10 分
              </button>
            </div>
            <small style={{ color: "var(--muted)" }}>
              卡住時請先問自己：1. 這題涉及哪條底層公理？ 2. 我能畫一個最簡單的極端特例嗎？
            </small>
          </div>
          {engine.feynmanEntries.length > 0 && (
            <div style={{ display: "grid", gap: 6 }}>
              <b style={{ fontSize: ".88em" }}>📚 近期費曼直覺知識庫（{engine.feynmanEntries.length} 則）</b>
              {engine.feynmanEntries.slice(0, 3).map((e) => (
                <div key={e.id} className="te-task-row" style={{ justifyContent: "space-between" }}>
                  <span style={{ fontSize: ".85em" }}><b>{e.topic}</b> · {e.verdict}</span>
                  <span className="te-badge good">{e.score}分</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Learning Method A/B Experiment Tracker */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>🧪 學習法 A/B 實驗追蹤器（非災難性試錯沙盒）</h2>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          像梵谷與星艦團隊一樣科學迭代你的學習方法：實測兩種策略在隔日提取正確率上的真實差異，淘汰無效習慣。
        </p>
        <form onSubmit={handleSaveAb} style={{ display: "grid", gap: 8 }}>
          <input type="text" className="te-input" value={hypo} onChange={(e) => setHypo(e.target.value)} placeholder="實驗假說" aria-label="學習實驗假說" />
          <div className="te-grid-2">
            <div style={{ display: "grid", gap: 6 }}>
              <input type="text" className="te-input" value={varA} onChange={(e) => setVarA(e.target.value)} placeholder="策略 A" aria-label="策略 A 名稱" />
              <label style={{ fontSize: ".84em", fontWeight: 700 }}>
                策略 A 提取正確率：{scoreA}%
                <input type="range" min="0" max="100" value={scoreA} onChange={(e) => setScoreA(Number(e.target.value))} style={{ width: "100%" }} />
              </label>
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              <input type="text" className="te-input" value={varB} onChange={(e) => setVarB(e.target.value)} placeholder="策略 B" aria-label="策略 B 名稱" />
              <label style={{ fontSize: ".84em", fontWeight: 700 }}>
                策略 B 提取正確率：{scoreB}%
                <input type="range" min="0" max="100" value={scoreB} onChange={(e) => setScoreB(Number(e.target.value))} style={{ width: "100%" }} />
              </label>
            </div>
          </div>
          <button type="submit" className="isl-btn" style={{ justifySelf: "start" }}>記錄 A/B 實驗結果</button>
        </form>
        {engine.abExperiments.length > 0 && (
          <div style={{ display: "grid", gap: 6 }}>
            {engine.abExperiments.slice(0, 4).map((ex) => (
              <div key={ex.id} className="te-meta-card">
                <div className="te-stage-top">
                  <b>{ex.hypothesis}</b>
                  <span className="te-badge good">
                    勝出：{ex.winner === "A" ? `策略 A (${ex.scoreA}%)` : ex.winner === "B" ? `策略 B (${ex.scoreB}%)` : "平手"}
                  </span>
                </div>
                <small style={{ color: "var(--muted)" }}>
                  A：{ex.variantA} ({ex.scoreA}%) vs B：{ex.variantB} ({ex.scoreB}%)
                </small>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// =========================================================================
// AI SYSTEM PROMPT ARCHITECTURE & REUSABLE PROMPT GENERATOR (Report Ch. 5)
// =========================================================================
export function PromptEngineeringPanel() {
  const { stage, telemetry, engine, octalysis } = useIsland();
  const [patternId, setPatternId] = useState("pruning-architect");
  const [subject, setSubject] = useState(
    stage.id === "elementary"
      ? "國小六年級數學"
      : STAGE_CURRICULUM_PACKS[stage.id]?.topics?.[0]?.subject || "核心學科",
  );
  const [topic, setTopic] = useState(
    stage.id === "elementary"
      ? "分數除法與比例推理"
      : STAGE_CURRICULUM_PACKS[stage.id]?.topics?.[0]?.title || "核心公理單元",
  );
  const [deadline, setDeadline] = useState("30 天");
  const [copied, setCopied] = useState(false);

  const bottleneckText = telemetry.topFault
    ? `${telemetry.topFault.code} ${telemetry.topFault.label}（${telemetry.topFault.signal}）`
    : "ERR-T 情境遷移失敗（課本例題會做，換成真實考題變形就卡關）";

  const latestFeynman = engine.feynmanEntries[0]?.text || "";

  const generated = useMemo(
    () =>
      generateEnginePrompt(patternId, {
        stage: stage.id,
        subject,
        topic,
        deadline,
        bottleneck: bottleneckText,
        userDraft: latestFeynman || "（在此貼上你的白話概念解釋或解題草稿）",
      }),
    [patternId, stage.id, subject, topic, deadline, bottleneckText, latestFeynman],
  );

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="te-panel">
      {/* Live Prompt Pattern Builder */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <div className="isl-card-head">
          <h2>🤖 四大場景點火 Prompt 產生器</h2>
          <span>自動帶入：{stage.label}</span>
        </div>
        <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
          將三引擎底層規則轉譯為可直接貼給 AI 助教的 System Prompt，拒絕成為「只會吐標準答案的詳解機」。
        </p>

        <div className="isl-chips" role="group" aria-label="選擇四大 Prompt 模板">
          {REUSABLE_PROMPT_PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={patternId === p.id ? "on" : ""}
              aria-pressed={patternId === p.id}
              onClick={() => {
                setPatternId(p.id);
                setCopied(false);
              }}
            >
              {p.emoji} {p.title.replace(" Prompt", "")}
            </button>
          ))}
        </div>

        <div className="te-grid-2">
          <input type="text" className="te-input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="科目名稱" aria-label="Prompt 科目名稱" />
          <input type="text" className="te-input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="單元／主題名稱" aria-label="Prompt 主題名稱" />
        </div>
        <input type="text" className="te-input" value={deadline} onChange={(e) => setDeadline(e.target.value)} placeholder="目標期限（例如：14 天段考、30 天證照考）" aria-label="Prompt 目標期限" />

        <div className="te-stage-top">
          <b style={{ fontSize: ".88em" }}>
            已自動注入遙測瓶頸與 {stage.fullName} 紅線規則：
          </b>
          <button type="button" className={`te-mini-btn ${copied ? "on" : ""}`} onClick={copyPrompt}>
            {copied ? <><Check size={14} aria-hidden="true" /> 已複製 Prompt</> : <><Copy size={14} aria-hidden="true" /> 一鍵複製 Prompt</>}
          </button>
        </div>
        <pre className="te-prompt-pre">{generated}</pre>
      </section>

      {/* Core System Prompt Architecture 4 Dimensions */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <h2>🧩 核心 System Prompt 設計維度（System Prompt Architecture）</h2>
        <div className="isl-table-wrap">
          <table className="isl-table">
            <caption className="sr-only">AI 系統核心 Prompt 設計維度</caption>
            <thead>
              <tr>
                <th scope="col">設計維度</th>
                <th scope="col">理論來源依據</th>
                <th scope="col">AI 行為約束與指令洞察</th>
              </tr>
            </thead>
            <tbody>
              {SYSTEM_PROMPT_DIMENSIONS.map((d) => (
                <tr key={d.id}>
                  <th scope="row">{d.dimension}</th>
                  <td>{d.theory}</td>
                  <td style={{ textAlign: "left" }}>{d.constraint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live 4 Guardrails Compliance Audit */}
      <section className="isl-card" style={{ display: "grid", gap: 10 }}>
        <div className="isl-card-head">
          <h2>🛡️ 四大不可妥協系統防錯紅線即時稽核</h2>
          <span className={`te-badge ${octalysis.guardrailOk ? "good" : "warn"}`}>
            <ShieldCheck size={14} aria-hidden="true" /> {octalysis.guardrailOk ? "全線合規" : "請檢視平衡"}
          </span>
        </div>
        <div className="te-guard-list">
          {ARCHITECTURAL_GUARDRAILS.map((g) => (
            <div key={g.id} className="te-guard-item">
              <b>{g.num}：{g.title}</b>
              <p>{g.rule}</p>
              <small>✓ 實時狀態：{g.enforcement}</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
