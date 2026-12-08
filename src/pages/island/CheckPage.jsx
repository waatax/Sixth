import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookmarkPlus, CheckCircle2, Radio, RotateCcw, ShieldAlert } from "lucide-react";
import { gardenLessons, subjectsForGrade } from "../../data/elementaryGarden.js";
import { FAULT_CODES } from "../../data/threeEngineData.js";
import { shuffled, streakOf } from "../../utils/islandGame.js";
import { classifyFaultCode } from "../../utils/threeEngine.js";
import { useIsland } from "./IslandContext.jsx";
import { fireConfetti, gradeNames, QuestionCard, Rich, Ring, subjectById, SubjectIcon, subjectVars } from "./parts.jsx";

const LENGTHS = [5, 10, 20];
const QUESTION_TYPES = [
  { id: "all", name: "全部題型" },
  { id: "mcq", name: "🎯 選擇題" },
  { id: "tf", name: "⭕ 是非題" },
  { id: "num", name: "🔢 填數字" },
  { id: "ord", name: "🚂 順序題" },
  { id: "pair", name: "🃏 配對題" },
];

export default function CheckPage() {
  const { island, progress, engine, stage, answer, checkDone, addQuestionCard, saveFeynman } = useIsland();
  const [grade, setGrade] = useState(island.grade || 3);
  const [subject, setSubject] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [length, setLength] = useState(10);
  const [overkill, setOverkill] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [run, setRun] = useState(null);
  const [index, setIndex] = useState(0);
  const [marks, setMarks] = useState([]);
  const [faultLog, setFaultLog] = useState([]);
  const [bulkSaved, setBulkSaved] = useState(false);
  const [takeaway, setTakeaway] = useState("");
  const [takeawaySaved, setTakeawaySaved] = useState(false);

  useEffect(() => {
    document.title = "實戰小考與遙測診斷｜小小學習島";
  }, []);
  const subjects = subjectsForGrade(grade);

  useEffect(() => {
    if (!overkill || !run || index >= run.length || secondsLeft <= 0) return undefined;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [overkill, run, index, secondsLeft]);

  function start() {
    const lessons = shuffled(gardenLessons.filter((l) => l.grade === grade && (subject === "all" || l.subject === subject)));
    const questions = [];
    for (let round = 0; questions.length < length && round < 4; round++) {
      for (const lesson of lessons) {
        if (questions.length === length) break;
        const pool = typeFilter === "all" ? lesson.questions : lesson.questions.filter((q) => q.type === typeFilter);
        const q = pool[round % pool.length];
        if (q && !questions.some((x) => x.q.key === q.key)) questions.push({ q, lesson });
      }
    }
    if (questions.length < length && typeFilter !== "all") {
      for (const lesson of lessons) {
        for (const q of lesson.questions) {
          if (questions.length === length) break;
          if (q.type === typeFilter && !questions.some((x) => x.q.key === q.key)) {
            questions.push({ q, lesson });
          }
        }
      }
    }
    setRun(shuffled(questions));
    setIndex(0);
    setMarks([]);
    setFaultLog([]);
    setBulkSaved(false);
    setSecondsLeft(overkill ? questions.length * 20 : 0);
  }

  function onAnswered(correct, meta = {}) {
    const item = run[index];
    answer(item.q, correct, { silent: true, latencyMs: meta.latencyMs, usedHint: meta.usedHint, subject: item.lesson.subject });
    setMarks((m) => [...m, correct]);
    const fc = correct ? null : meta.faultCode || classifyFaultCode(item.q, meta.latencyMs, meta.usedHint);
    setFaultLog((f) => [...f, fc]);
  }

  function onNext() {
    const nextIndex = index + 1;
    if (nextIndex === run.length) {
      const correct = [...marks].filter(Boolean).length;
      checkDone({ time: Date.now(), grade, subject, total: run.length, correct });
      if (correct / run.length >= 0.8) fireConfetti();
    }
    setIndex(nextIndex);
  }

  if (run && index < run.length) {
    const item = run[index];
    return (
      <div className="isl-check">
        <div className="isl-check-bar" role="progressbar" aria-label="小考進度" aria-valuemin={0} aria-valuemax={run.length} aria-valuenow={index}>
          <span style={{ width: `${(index / run.length) * 100}%` }} />
        </div>
        <div className="te-stage-top">
          <p className="isl-check-count" style={subjectVars(subjectById(item.lesson.subject))}>
            第 {index + 1} / {run.length} 題 · {subjectById(item.lesson.subject).name}
          </p>
          {overkill && (
            <span className={`isl-timer ${secondsLeft <= 20 ? "low" : ""}`} role="timer">
              🔥 Overkill {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
            </span>
          )}
        </div>
        <QuestionCard key={`${item.q.key}-${index}`} question={item.q} testMode stageId={stage.id} onAnswered={onAnswered} onNext={onNext} />
        <p className="isl-check-note">高擬真飛行模擬：作答中途不公布提示，全部做完產出遙測故障碼診斷。</p>
      </div>
    );
  }

  if (run) {
    const correct = marks.filter(Boolean).length;
    const pct = Math.round((correct / run.length) * 100);
    const wrong = run
      .map((item, i) => ({ ...item, faultCode: faultLog[i] || classifyFaultCode(item.q, 7000, false), ok: marks[i] }))
      .filter((x) => !x.ok);
    const bySubject = {};
    run.forEach((item, i) => {
      const s = (bySubject[item.lesson.subject] ||= { total: 0, correct: 0 });
      s.total++;
      if (marks[i]) s.correct++;
    });
    const typeLabels = {
      mcq: "🎯 選擇題",
      tf: "⭕ 是非題",
      num: "🔢 填數字",
      ord: "🚂 順序題",
      pair: "🃏 配對題",
    };
    const byType = {};
    run.forEach((item, i) => {
      const t = (byType[item.q.type] ||= { total: 0, correct: 0 });
      t.total++;
      if (marks[i]) t.correct++;
    });

    const weakestSub = Object.entries(bySubject).sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total)[0];
    const safetyDelta = pct - (engine.examTargetScore || 80);
    const message =
      pct >= 90
        ? "高遷移驗證通過！安全邊際充足，建議過幾天再做跨日提取。"
        : pct >= 60
          ? "已定位核心瓶頸：把下方故障碼項目收進問題筆記本並啟動單點鑽研。"
          : "極具價值的遙測數據！壞消息最救命——直接回補下列速率決定步驟。";

    function saveAllWrongToBook() {
      if (bulkSaved) return;
      for (const { q, lesson, faultCode } of wrong) {
        const ans = q.type === "mcq" ? q.options[q.answerIndex] : q.options[0];
        addQuestionCard({
          prompt: q.question,
          answer: `${ans}（${q.explanation}）`,
          subject: subjectById(lesson.subject)?.name || "綜合",
          lessonId: lesson.id,
          faultCode,
        });
      }
      setBulkSaved(true);
    }

    return (
      <div className="isl-report">
        <div className="isl-report-top">
          <Ring value={correct} max={run.length} size={120} stroke={12} color="var(--sea)" label={`答對 ${correct}／${run.length}`}>
            <b className="isl-report-num">{correct}<small>/{run.length}</small></b>
          </Ring>
          <div>
            <h1>實戰遙測完成！</h1>
            <p>{message}</p>
            <div className="te-command-meta" style={{ marginTop: 6 }}>
              <span className={`te-badge ${safetyDelta >= 0 ? "good" : "warn"}`}>
                安全邊際：{safetyDelta >= 0 ? `+${safetyDelta}%` : `${safetyDelta}%`}（目標 {engine.examTargetScore}%）
              </span>
              {weakestSub && weakestSub[1].correct < weakestSub[1].total && (
                <span className="te-badge warn">
                  速率決定瓶頸：{subjectById(weakestSub[0])?.name}
                </span>
              )}
            </div>
            <small>本測驗屬於學習遙測與遷移檢查，不作正式學力認證。</small>
          </div>
        </div>
        <section className="isl-card" aria-labelledby="by-subject">
          <h2 id="by-subject">各科答對情況（Roger Craig 熱度）</h2>
          <ul className="isl-bars">
            {Object.entries(bySubject).map(([id, s]) => {
              const sub = subjectById(id);
              return (
                <li key={id} style={subjectVars(sub)}>
                  <span>{sub.name}</span>
                  <i><b style={{ width: `${(s.correct / s.total) * 100}%` }} /></i>
                  <small>{s.correct}/{s.total}</small>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="isl-card" aria-labelledby="by-type">
          <h2 id="by-type">題型掌握度分析</h2>
          <ul className="isl-bars">
            {Object.entries(byType).map(([tid, t]) => (
              <li key={tid}>
                <span>{typeLabels[tid] || tid}</span>
                <i><b style={{ width: `${(t.correct / t.total) * 100}%` }} /></i>
                <small>{t.correct}/{t.total}</small>
              </li>
            ))}
          </ul>
        </section>
        {wrong.length > 0 ? (
          <section className="isl-card" aria-labelledby="fix-title">
            <div className="isl-card-head">
              <h2 id="fix-title">📡 遙測故障碼與待補瓶頸</h2>
              <button type="button" className={`te-mini-btn ${bulkSaved ? "on" : ""}`} onClick={saveAllWrongToBook}>
                <BookmarkPlus size={14} aria-hidden="true" />
                {bulkSaved ? "已全部收入問題筆記本" : "全部收入問題筆記本"}
              </button>
            </div>
            <ul className="isl-fix">
              {wrong.map(({ q, lesson, faultCode }) => {
                const fc = FAULT_CODES[faultCode] || FAULT_CODES["ERR-C"];
                return (
                  <li key={q.key} style={subjectVars(subjectById(lesson.subject))}>
                    <div className="te-fb-telemetry-row">
                      <span className="te-fault-tag" style={{ background: fc.soft, color: fc.color }}>
                        <Radio size={13} aria-hidden="true" /> {fc.code} · {fc.short}
                      </span>
                    </div>
                    <b><Rich>{q.question}</Rich></b>
                    <p>正確答案：<Rich>{q.type === "mcq" ? q.options[q.answerIndex] : q.options[0]}</Rich></p>
                    <p><Rich>{q.explanation}</Rich></p>
                    <Link to={`/explore/${lesson.id}`}>前置知識連鎖回補：{lesson.title} <ArrowRight size={15} aria-hidden="true" /></Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <p className="isl-perfect"><CheckCircle2 size={20} aria-hidden="true" /> 全部答對！隔幾天再做一次跨科交錯模擬，確認真正進入長期記憶。</p>
        )}

        {/* White-Hat Return Ritual (especially after Overkill / Black-Hat pressure) */}
        <section className="te-whitehat-return" aria-label="白帽回歸收穫記錄">
          <b>🌿 白帽回歸：把這次實戰數據轉化為長期掌控感</b>
          <p>別停留在答對幾題的焦慮裡——寫下一句「今天最值得記住的底層發現」，存入你的費曼資產庫：</p>
          <div className="te-input-row">
            <input
              type="text"
              className="te-input"
              style={{ flex: "1 1 200px" }}
              value={takeaway}
              onChange={(e) => { setTakeaway(e.target.value); setTakeawaySaved(false); }}
              placeholder="例如：以後看題先圈出單位與否定詞，因為……"
              aria-label="本次實戰核心收穫"
            />
            <button
              type="button"
              className="te-mini-btn on"
              disabled={!takeaway.trim()}
              onClick={() => {
                saveFeynman({
                  topic: `實戰小考白帽復盤（${pct}%）`,
                  text: takeaway.trim(),
                  score: 80,
                  verdict: "實戰元反饋復盤完成",
                });
                setTakeawaySaved(true);
                setTakeaway("");
              }}
            >
              {takeawaySaved ? "✓ 已存入費曼資產庫" : "存入復盤資產"}
            </button>
          </div>
        </section>
        <div className="isl-result-actions">
          <button type="button" className="isl-btn" onClick={() => setRun(null)}><RotateCcw size={16} aria-hidden="true" /> 再測一次</button>
          <Link to="/engine/drill" className="isl-btn-soft">🔬 進入瓶頸鑽研實驗室</Link>
          <Link to="/map" className="isl-btn-soft">回學習地圖</Link>
        </div>
      </div>
    );
  }

  const history = [...island.checks].reverse().slice(0, 5);
  return (
    <div className="isl-check-setup">
      <h1>小考檢查 · 飛行模擬遙測</h1>
      <p className="isl-lead">脫離課堂提示的「直接實戰（Directness）」：做完產出各科熱度、題型瓶頸與故障碼分析，直接銜接單點鑽研。</p>
      <div className="isl-card isl-form">
        <h2>年級</h2>
        <div className="isl-map-grades" role="group" aria-label="選擇年級">
          {gradeNames.map((name, i) => (
            <button type="button" key={name} className={grade === i + 1 ? "on" : ""} aria-pressed={grade === i + 1} onClick={() => { setGrade(i + 1); setSubject("all"); }}>
              {name}<small>年級</small>
            </button>
          ))}
        </div>
        <h2>範圍（建議跨科交錯提升遷移力）</h2>
        <div className="isl-chips" role="group" aria-label="選擇科目">
          <button type="button" className={subject === "all" ? "on" : ""} aria-pressed={subject === "all"} onClick={() => setSubject("all")}>全部科目（交錯）</button>
          {subjects.map((s) => (
            <button type="button" key={s.id} className={subject === s.id ? "on" : ""} style={subjectVars(s)} aria-pressed={subject === s.id} onClick={() => setSubject(s.id)}>
              <SubjectIcon subject={s} size={16} />{s.name}
            </button>
          ))}
        </div>
        <h2>題型焦點</h2>
        <div className="isl-chips" role="group" aria-label="選擇題型焦點">
          {QUESTION_TYPES.map((t) => (
            <button
              type="button"
              key={t.id}
              className={typeFilter === t.id ? "on" : ""}
              aria-pressed={typeFilter === t.id}
              onClick={() => setTypeFilter(t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
        <h2>題數與實戰強度</h2>
        <div className="isl-chips" role="group" aria-label="選擇題數">
          {LENGTHS.map((n) => (
            <button type="button" key={n} className={length === n ? "on" : ""} aria-pressed={length === n} onClick={() => setLength(n)}>{n} 題</button>
          ))}
          <button
            type="button"
            className={overkill ? "on" : ""}
            aria-pressed={overkill}
            onClick={() => setOverkill((v) => !v)}
          >
            <ShieldAlert size={15} aria-hidden="true" /> Overkill 限時壓力
          </button>
        </div>
        <button type="button" className="isl-btn isl-btn-wide" onClick={start}>啟動飛行模擬小考 <ArrowRight size={18} aria-hidden="true" /></button>
      </div>
      {history.length > 0 && (
        <section className="isl-card" aria-labelledby="history-title">
          <h2 id="history-title">最近的實戰遙測紀錄</h2>
          <ul className="isl-history">
            {history.map((c) => (
              <li key={c.time}>
                <span>{gradeNames[c.grade - 1]}年級 · {c.subject === "all" ? "全部科目" : subjectById(c.subject)?.name}</span>
                <b>{c.correct}/{c.total}</b>
              </li>
            ))}
          </ul>
        </section>
      )}
      {streakOf(island) === 0 && !history.length && <p className="isl-check-note">還沒學過也能直接考（前向測試）：答錯的題目會自動幫你定位起點與瓶頸。</p>}
      {Object.keys(progress.records).length > 0 && <p className="isl-check-note">小考作答會自動同步至 SRS 抗遺忘排程與瓶頸遙測中心。</p>}
    </div>
  );
}
