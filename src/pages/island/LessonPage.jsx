import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Heart, Lightbulb, RotateCcw, Sparkles, Target } from "lucide-react";
import ConceptPicture from "../../components/garden/ConceptPicture";
import { gardenLessons } from "../../data/elementaryGarden.js";
import { lessonState, taipeiDay } from "../../utils/gardenEngine.js";
import { analyzeLessonMetalearning, evaluateFeynmanExplanation } from "../../utils/threeEngine.js";
import { useIsland } from "./IslandContext.jsx";
import { fireConfetti, gradeNames, QuestionCard, ReadAloud, Rich, subjectById, SubjectIcon, subjectVars } from "./parts.jsx";

export default function LessonPage({ lessonId }) {
  const lesson = gardenLessons.find((l) => l.id === lessonId);
  const { progress, island, stage, answer, markRead, finishLesson, toggleLike, addQuestionCard, saveFeynman } = useIsland();
  const liked = Boolean(lesson && island?.best?.[`like:${lesson.id}`]);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState([]);
  const [earned, setEarned] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [forwardGuess, setForwardGuess] = useState("");
  const [feynmanText, setFeynmanText] = useState("");
  const [feynmanReport, setFeynmanReport] = useState(null);
  const [feynmanSaved, setFeynmanSaved] = useState(false);
  const heading = useRef(null);
  const wasComplete = useRef(lesson ? lessonState(lesson, progress).complete : false);
  const wasDue = useRef(lesson ? lessonState(lesson, progress).due : false);

  const meta = useMemo(() => analyzeLessonMetalearning(lesson), [lesson]);

  useEffect(() => {
    if (lesson) document.title = `${lesson.title}｜小小學習島`;
  }, [lesson]);
  useEffect(() => {
    if (step === 0 || (lesson && step === lesson.questions.length + 1)) heading.current?.focus();
  }, [step, lesson]);

  if (!lesson)
    return (
      <div className="isl-empty isl-missing">
        <h1>還沒有這個主題</h1>
        <p>回到地圖，選一個新的發現吧。</p>
        <Link to="/map" className="isl-btn">回學習地圖</Link>
      </div>
    );

  const subject = subjectById(lesson.subject);
  const total = lesson.questions.length;
  const isResult = step === total + 1;
  const siblings = gardenLessons.filter((l) => l.grade === lesson.grade && l.subject === lesson.subject);
  const nextLesson = siblings[siblings.findIndex((l) => l.id === lesson.id) + 1];
  const q = lesson.questions[step - 1];
  const dueAt = Math.min(...lesson.questions.map((x) => progress.records[x.key]?.due || Infinity));

  function begin() {
    markRead(lesson.id);
    setStep(1);
  }
  function onAnswered(correct, telemetryMeta = {}) {
    const { xp } = answer(q, correct, { ...telemetryMeta, subject: lesson.subject });
    setEarned((n) => n + xp);
    setResults((r) => [...r, correct]);
  }
  function onNext() {
    if (step === total) {
      finishLesson(!wasComplete.current, wasDue.current);
      if (!wasComplete.current) setEarned((n) => n + 10);
      wasComplete.current = true;
      wasDue.current = false;
      if (results.filter(Boolean).length >= Math.ceil(total / 2)) fireConfetti();
    }
    setStep(step + 1);
  }
  function retry() {
    setResults([]);
    setEarned(0);
    setAttempt((n) => n + 1);
    setStep(1);
  }
  function handleFeynmanCheck() {
    if (!feynmanText.trim()) return;
    const report = evaluateFeynmanExplanation(feynmanText, lesson.title, meta?.axiom || lesson.goal);
    setFeynmanReport(report);
    if (!feynmanSaved) {
      saveFeynman({
        topic: `${subject.name} · ${lesson.title}`,
        lessonId: lesson.id,
        text: feynmanText.trim(),
        score: report.score,
        verdict: report.verdict,
      });
      setFeynmanSaved(true);
    }
  }

  return (
    <div className="isl-lesson" style={subjectVars(subject)}>
      <div className="isl-lesson-bar">
        <Link to={`/map?grade=${lesson.grade}&subject=${lesson.subject}`} className="isl-back" aria-label="回學習地圖">
          <ArrowLeft size={18} aria-hidden="true" />
          <span>地圖</span>
        </Link>
        <ol className="isl-steps" aria-label={`學習進度：第 ${step + 1} 步，共 ${total + 2} 步`}>
          {Array.from({ length: total + 2 }, (_, i) => (
            <li key={i} className={i < step ? "done" : i === step ? "now" : ""} />
          ))}
        </ol>
        {earned > 0 && <span className="isl-earned"><Sparkles size={14} aria-hidden="true" />+{earned}</span>}
      </div>

      {step === 0 && (
        <article className="isl-learn">
          <div className="isl-learn-text">
            <p className="isl-eyebrow">
              <SubjectIcon subject={subject} size={16} /> {gradeNames[lesson.grade - 1]}年級 {subject.name}
              {lesson.codes.length > 0 && <span className="isl-code"> · 課綱 {lesson.codes.join("、")}</span>}
              {meta && <span className="isl-code"> · {meta.primaryPillar.badge}</span>}
            </p>
            <h1 ref={heading} tabIndex={-1}>{lesson.title}</h1>
            <p className="isl-goal"><Target size={18} aria-hidden="true" /> <span><Rich>{lesson.goal}</Rich></span></p>
            <ReadAloud id={`lesson-${lesson.id}`} text={`${lesson.title}。${lesson.goal}。${lesson.explanation}。提醒：${lesson.trap}。生活中的奇妙發現：${lesson.funFact || ""}`} label="聽這一課" />

            {/* Pre-learning Forward-Testing (Module 5: Activate Encoding before reading) */}
            {meta && (
              <details className="te-forward-box">
                <summary>
                  <span>🧪 課前前向預測（先猜再看，大腦編碼更牢）</span>
                  <small>展開</small>
                </summary>
                <p style={{ fontSize: ".88em" }}>{meta.forwardPrompt}</p>
                <textarea
                  value={forwardGuess}
                  onChange={(e) => setForwardGuess(e.target.value)}
                  placeholder="寫下你的第一直覺猜測（猜錯完全沒關係，反而記得更深！）"
                  aria-label="課前前向預測想法"
                />
              </details>
            )}

            <p className="isl-explain"><Rich>{lesson.explanation}</Rich></p>
          </div>
          <div className="isl-learn-visual">
            <ConceptPicture lesson={lesson} />
          </div>
          <div className="isl-learn-notes">
            {/* Module 1: First-Principles & 3-Column Metalearning Map */}
            {meta && (
              <div className="te-meta-card">
                <div className="te-meta-head">
                  <h2>⚡ 第一性原理與知識三欄地圖</h2>
                  <span className="te-badge accent">{meta.idiotIndex.roiLabel}</span>
                </div>
                <p className="te-axiom-line">
                  <b>底層公理：</b>
                  <Rich>{meta.axiom}</Rich>
                </p>
                <div className="te-3col">
                  <div>
                    <b>💡 概念（理解為什麼）</b>
                    <p><Rich>{meta.columns.concept}</Rich></p>
                  </div>
                  <div>
                    <b>📌 事實（提取與留存）</b>
                    <p><Rich>{meta.columns.fact}</Rich></p>
                  </div>
                  <div>
                    <b>⚙️ 程序（直接實戰步驟）</b>
                    <p><Rich>{meta.columns.procedure}</Rich></p>
                  </div>
                </div>
                <div className="te-meta-foot">
                  <span>🎯 真實遷移場景：{meta.transferScene}</span>
                </div>
              </div>
            )}

            <table className="isl-summary">
              <caption>三個重點</caption>
              <tbody>
                {lesson.panels.map((p) => (
                  <tr key={p.label}>
                    <th scope="row">{p.label}</th>
                    <td><Rich>{p.value}</Rich></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="isl-trap">
              <Lightbulb size={22} aria-hidden="true" />
              <div>
                <h2>小心這裡（速率決定瓶頸）</h2>
                <p><Rich>{lesson.trap}</Rich></p>
              </div>
            </div>
            {lesson.funFact && (
              <div className="isl-wonder">
                <div className="isl-wonder-head">
                  <h2>🌟 生活中的奇妙發現</h2>
                  <button
                    type="button"
                    className={`isl-like-btn${liked ? " liked" : ""}`}
                    aria-pressed={liked}
                    onClick={() => toggleLike(lesson.id)}
                  >
                    <Heart size={16} aria-hidden="true" />
                    <span>{liked ? "已喜歡這課" : "我喜歡這課"}</span>
                  </button>
                </div>
                <p><Rich>{lesson.funFact}</Rich></p>
              </div>
            )}
            {lesson.typeGuide?.length > 0 && (
              <div className="isl-type-guide">
                <h2>🎯 相關可能題型與破題祕笈</h2>
                <ul className="isl-type-list">
                  {lesson.typeGuide.map((item) => (
                    <li key={item.type}>
                      <b>{item.icon} {item.badge}</b>
                      <p><Rich>{item.tip}</Rich></p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="isl-learn-cta">
            <button type="button" className="isl-btn isl-btn-wide" onClick={begin}>
              我懂了，來挑戰 {total} 題 <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </article>
      )}

      {q && (
        <section className="isl-q-wrap" aria-label={`挑戰第 ${step} 題，共 ${total} 題`}>
          <QuestionCard
            key={`${q.key}-${attempt}`}
            question={q}
            stageId={stage.id}
            axiomHint={meta?.axiom || ""}
            onSaveQuestionBook={(card) => addQuestionCard({ ...card, subject: subject.name })}
            onAnswered={onAnswered}
            onNext={onNext}
            nextLabel={step === total ? "看看收穫" : "下一題"}
            onBack={() => setStep(0)}
          />
        </section>
      )}

      {isResult && (
        <section className="isl-result">
          <div className="isl-result-burst" aria-hidden="true">{results.every(Boolean) ? "🌟" : results.some(Boolean) ? "🌱" : "💪"}</div>
          <h1 ref={heading} tabIndex={-1}>{results.every(Boolean) ? "全部答對，太棒了！" : results.some(Boolean) ? "又前進了一步！" : "勇敢試過就是進步！"}</h1>
          <p className="isl-result-score">答對 {results.filter(Boolean).length} / {total} 題 · 獲得 {earned} 點真實進展</p>
          <ul className="isl-result-list">
            {lesson.questions.map((item, i) => (
              <li key={item.key} className={results[i] ? "good" : "again"}>
                {results[i] ? <Check size={18} aria-label="答對" /> : <RotateCcw size={18} aria-label="再想想" />}
                <div>
                  <b><Rich>{item.question}</Rich></b>
                  {!results[i] && <p><Rich>{item.explanation}</Rich></p>}
                </div>
              </li>
            ))}
          </ul>

          {/* Module 6: Inline Feynman Intuition Check (break Illusion of Explanatory Depth) */}
          <div className="te-quick-feynman">
            <h2>💡 費曼直覺驗收（用一句白話講給朋友聽）</h2>
            <p style={{ fontSize: ".86em", color: "var(--muted)" }}>
              閉上課本，舉一個生活例子並說出「為什麼成立」，破除看懂詳解就以為會了的錯覺：
            </p>
            <textarea
              value={feynmanText}
              onChange={(e) => setFeynmanText(e.target.value)}
              placeholder={`例如：「${lesson.title}」就像生活中……因為……所以……`}
              aria-label="用自己的話解釋這一課"
            />
            <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
              <button type="button" className="te-mini-btn on" onClick={handleFeynmanCheck} disabled={!feynmanText.trim()}>
                {feynmanSaved ? "再次檢驗直覺深度" : "檢驗直覺並存入知識庫"}
              </button>
              <Link to="/engine/feynman" className="te-mini-btn">開啟完整費曼實驗室</Link>
            </div>
            {feynmanReport && (
              <div className="te-fb-telemetry">
                <div className="te-fb-telemetry-row">
                  <b>直覺深度：{feynmanReport.score} 分</b>
                  <span className={`te-badge ${feynmanReport.score >= 75 ? "good" : "warn"}`}>{feynmanReport.verdict}</span>
                </div>
                <small>蘇格拉底追問：{feynmanReport.probes[0]}</small>
              </div>
            )}
          </div>

          {Number.isFinite(dueAt) && (
            <p className="isl-due"><RotateCcw size={16} aria-hidden="true" /> 遺忘是記憶的預設狀態，{taipeiDay(dueAt)} 回來閉卷提取複習可大幅強化長期留存。</p>
          )}
          <div className="isl-result-actions">
            {nextLesson ? (
              <Link to={`/explore/${nextLesson.id}`} className="isl-btn">下一課：{nextLesson.title} <ArrowRight size={18} aria-hidden="true" /></Link>
            ) : (
              <Link to={`/map?grade=${lesson.grade}&subject=${lesson.subject}`} className="isl-btn">回學習地圖</Link>
            )}
            {results.some((r) => !r) && (
              <Link to="/engine/drill" className="isl-btn-soft">🔬 針對錯題啟動瓶頸鑽研</Link>
            )}
            <button type="button" className="isl-btn-soft" onClick={retry}><RotateCcw size={16} aria-hidden="true" /> 再練一次</button>
            <button type="button" className="isl-btn-soft" onClick={() => setStep(0)}>再看一次圖解</button>
          </div>
        </section>
      )}
    </div>
  );
}
