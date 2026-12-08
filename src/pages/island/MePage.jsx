import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, Flame, RotateCcw, Sparkles, Star } from "lucide-react";
import { gardenLessons, gardenSubjects, subjectsForGrade } from "../../data/elementaryGarden.js";
import { BARTLE_TYPES } from "../../data/threeEngineData.js";
import { lessonState, taipeiDay } from "../../utils/gardenEngine.js";
import { levelOf, STICKERS, streakOf } from "../../utils/islandGame.js";
import { useIsland } from "./IslandContext.jsx";
import { gradeNames, IslandScene, subjectById, subjectVars } from "./parts.jsx";
import { OctalysisRadar, StageSwitcherBar } from "./ThreeEngineWidgets.jsx";

const DAY = 86400000;

function ActivityChart({ island, nowTs }) {
  const [active, setActive] = useState(null);
  const days = Array.from({ length: 14 }, (_, i) => {
    const key = taipeiDay(nowTs - (13 - i) * DAY);
    return { key, xp: island.days[key]?.xp || 0, answers: island.days[key]?.answers || 0 };
  });
  const max = Math.max(...days.map((d) => d.xp), 30);
  const W = 340;
  const H = 150;
  const base = 118;
  const bw = 15;
  const step = (W - 40) / 14;
  const shown = active === null ? null : days[active];
  return (
    <figure className="isl-chart">
      <figcaption>
        <b>最近 14 天的真實學習進展</b>
        <span>{shown ? `${shown.key.slice(5)}：${shown.xp} 點，作答 ${shown.answers} 次` : `共 ${days.reduce((n, d) => n + d.xp, 0)} 點`}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`最近 14 天每日經驗：${days.map((d) => `${d.key.slice(5)} ${d.xp} 點`).join("、")}`} onPointerLeave={() => setActive(null)}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <path d={`M30 ${base - t * 100}H${W}`} stroke="#e1e6ee" strokeDasharray={t ? "3 4" : ""} />
            <text x="25" y={base - t * 100 + 4} fontSize="11" textAnchor="end" fill="#5c6a80">{Math.round(max * t)}</text>
          </g>
        ))}
        {days.map((d, i) => {
          const h = (d.xp / max) * 100;
          const x = 34 + i * step;
          return (
            <g key={d.key} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}>
              <rect x={x - 3} y="10" width={step} height={base} fill="transparent" />
              {d.xp > 0 && <path d={`M${x} ${base}V${base - h + 4}q0 -4 4 -4H${x + bw - 4}q4 0 4 4V${base}z`} fill={active === i ? "#f4694f" : "#0c7c8a"} />}
              {i % 3 === 1 && <text x={x + bw / 2} y={base + 18} fontSize="11" textAnchor="middle" fill="#5c6a80">{d.key.slice(5).replace("-", "/")}</text>}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export default function MePage() {
  const { island, progress, engine, nowTs, stage, octalysis, journey, stats, setPref, setBartle, updateEngine } = useIsland();
  const grade = island.grade || 3;
  const level = levelOf(island.xp);
  const streak = streakOf(island);
  useEffect(() => {
    document.title = "我的手札與八角動機儀表｜小小學習島";
  }, []);
  const states = useMemo(() => gardenLessons.map((l) => ({ lesson: l, state: lessonState(l, progress) })), [progress]);
  const due = states.filter((s) => s.state.due);
  const mistakes = states.filter((s) => s.state.mistakes && !s.state.due);
  const favoriteLessons = useMemo(
    () => gardenLessons.filter((l) => island.best?.[`like:${l.id}`] > 0),
    [island.best],
  );

  // Urgent Optimism Peer-Centered Benchmark (ONLY shown for Junior High+ per Guardrail #2!)
  const peerBand = useMemo(() => {
    const myScore = stats.complete * 15 + stats.mastered * 25 + engine.feynmanEntries.length * 20;
    return [
      { rank: "前 2 名", name: "同級夥伴 A", score: myScore + 35, me: false },
      { rank: "前 1 名", name: "同級夥伴 B", score: myScore + 15, me: false },
      { rank: "你的位置", name: "你（持續穩健推進）", score: myScore, me: true },
      { rank: "後 1 名", name: "同級夥伴 C", score: Math.max(0, myScore - 15), me: false },
    ];
  }, [stats.complete, stats.mastered, engine.feynmanEntries.length]);

  function downloadReport() {
    const lines = [
      ["年級", "領域", "課綱代碼", "主題", "練習狀態", "累積試答", "累積答對", "最早複習日期"],
      ...gardenLessons.map((l) => {
        const rs = l.questions.map((q) => progress.records[q.key]).filter(Boolean);
        return [`${l.grade}年級`, subjectById(l.subject).name, l.codes.join(" "), l.title, lessonState(l, progress).label, rs.reduce((n, r) => n + r.attempts, 0), rs.reduce((n, r) => n + r.correct, 0), rs.length ? taipeiDay(Math.min(...rs.map((r) => r.due))) : "尚未練習"];
      }),
    ];
    const csv = "\uFEFF" + lines.map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `學習島紀錄-${taipeiDay()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="isl-me">
      <section className="isl-me-hero">
        <IslandScene level={level.level} />
        <div>
          <h1>我的手札 · 三引擎資產庫</h1>
          <p className="isl-level-name">Lv.{level.level} {level.name} · {journey.current.name}（{journey.current.en}）</p>
          <div className="isl-xp" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="升級進度"><span style={{ width: `${level.progress * 100}%` }} /></div>
          <small>{level.next ? `再 ${level.toNext} 點真實能力進展解鎖「${level.next.unlock}」` : "所有建築都解鎖了！"}</small>
        </div>
      </section>

      <div className="isl-tiles">
        <div><Sparkles size={20} aria-hidden="true" /><b>{island.xp}</b><small>真實進展</small></div>
        <div><Flame size={20} aria-hidden="true" /><b>{streak}</b><small>連續天數</small></div>
        <div><RotateCcw size={20} aria-hidden="true" /><b>{stats.complete}</b><small>完成課數</small></div>
        <div><Star size={20} aria-hidden="true" /><b>{stats.mastered}</b><small>跨日複習</small></div>
      </div>

      {/* Octalysis 8-Core-Drives Live Radar & White/Black Hat Health */}
      <section className="isl-card" aria-labelledby="octa-title">
        <div className="isl-card-head">
          <h2 id="octa-title">🧭 八角框架即時動機雷達（Octalysis）</h2>
          <span>白帽 {octalysis.whiteRatio}%</span>
        </div>
        <div className="te-octa-wrap">
          <OctalysisRadar octalysis={octalysis} />
          <div style={{ display: "grid", gap: 8 }}>
            <p className="te-axiom-line" style={{ borderLeftColor: octalysis.guardrailOk ? "#1c7a45" : "#b45309" }}>
              <b>動機健康診斷：</b>{octalysis.healthMessage}
            </p>
            <div className="te-drive-list">
              {octalysis.drives.map((d) => (
                <div key={d.id} className="te-drive-item">
                  <span>{d.emoji} {d.code} {d.short}</span>
                  <span className="te-drive-bar">
                    <i
                      style={{
                        width: `${d.score}%`,
                        background: d.hat === "white" ? "#0c7c8a" : d.hat === "black" ? "#b45309" : "#6d28d9",
                      }}
                    />
                  </span>
                  <b>{d.score}</b>
                </div>
              ))}
            </div>
            <p style={{ fontSize: ".8em", color: "var(--muted)" }}>
              左腦外在均值 {octalysis.leftAvg} · 右腦內在均值 {octalysis.rightAvg} · 下一旅程目標：{journey.nextMilestone}
            </p>
          </div>
        </div>
      </section>

      {/* Strategy Dashboard (5 Elements from Yu-kai Chou Octalysis) */}
      {stage.strategyDashboard && (
        <section className="isl-card" aria-labelledby="strat-title">
          <div className="isl-card-head">
            <h2 id="strat-title">📋 八角策略資訊板（{stage.label}五要素）</h2>
            <span>Strategy Dashboard</span>
          </div>
          <dl className="te-strategy-grid">
            <div><dt>1. 可量化學習指標</dt><dd>{stage.strategyDashboard.metrics}</dd></div>
            <div><dt>2. 目標學習者畫像</dt><dd>{stage.strategyDashboard.persona}</dd></div>
            <div><dt>3. 核心期望行動</dt><dd>{stage.strategyDashboard.desiredActions}</dd></div>
            <div><dt>4. 意義回饋機制</dt><dd>{stage.strategyDashboard.feedback}</dd></div>
            <div><dt>5. 誘因與健康獎勵</dt><dd>{stage.strategyDashboard.incentives}</dd></div>
          </dl>
        </section>
      )}

      {/* CD4 IKEA Effect Ownership Assets */}
      <section className="isl-card" aria-labelledby="assets-title">
        <div className="isl-card-head">
          <h2 id="assets-title">🏛️ 我的個人學習資產（CD4 所有權）</h2>
          <Link to="/engine">前往三引擎室 <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
        <div className="te-kpi-row">
          <Link to="/engine/telemetry" className="te-kpi">
            <b>{engine.questionBook.length}</b>
            <small>問題筆記本卡片</small>
          </Link>
          <Link to="/engine/feynman" className="te-kpi">
            <b>{engine.feynmanEntries.length}</b>
            <small>費曼白話驗收</small>
          </Link>
          <Link to="/engine/pruning" className="te-kpi">
            <b>{engine.prunedIds.length}</b>
            <small>已裁剪降噪項目</small>
          </Link>
          <Link to="/engine/feynman" className="te-kpi">
            <b>{engine.abExperiments.length}</b>
            <small>A/B 學習實驗</small>
          </Link>
        </div>
      </section>

      {/* Urgent Optimism Peer Benchmark: Strictly Hidden in Elementary Mode (Guardrail #2) */}
      {stage.publicRankAllowed && (
        <section className="isl-card" aria-labelledby="peer-title">
          <div className="isl-card-head">
            <h2 id="peer-title">⚔️ 急迫的樂觀 · 同級動態基準</h2>
            <span>僅顯示前後 2 名（非天文榜單）</span>
          </div>
          <ul className="isl-history">
            {peerBand.map((row) => (
              <li
                key={row.rank}
                style={row.me ? { background: "var(--sea-soft)", fontWeight: 800, color: "var(--sea-dark)" } : undefined}
              >
                <span>{row.rank} · {row.name}</span>
                <b>{row.score} 能力分</b>
              </li>
            ))}
          </ul>
          <small className="isl-set-note" style={{ marginTop: 6 }}>
            僅顯示鄰近同級區間，避免頂端天文數字扼殺行動意願（國小模式全面隱藏排行榜以保護內在熱情）。
          </small>
        </section>
      )}

      {(due.length > 0 || mistakes.length > 0) && (
        <section className="isl-card" aria-labelledby="todo-title">
          <h2 id="todo-title">要回去提取複習的課</h2>
          <ul className="isl-todo">
            {[...due, ...mistakes].slice(0, 8).map(({ lesson, state }) => (
              <li key={lesson.id} style={subjectVars(subjectById(lesson.subject))}>
                <Link to={`/explore/${lesson.id}`}>
                  <span>{gradeNames[lesson.grade - 1]}年級 · {subjectById(lesson.subject).name}</span>
                  <b>{lesson.title}</b>
                  <em>{state.label}</em>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="isl-me-cols">
        <section className="isl-card"><ActivityChart island={island} nowTs={nowTs} /></section>
        <section className="isl-card" aria-labelledby="grade-prog">
          <h2 id="grade-prog">{gradeNames[grade - 1]}年級各科進度</h2>
          <ul className="isl-bars">
            {subjectsForGrade(grade).map((s) => {
              const list = states.filter((x) => x.lesson.grade === grade && x.lesson.subject === s.id);
              const done = list.filter((x) => x.state.complete).length;
              return (
                <li key={s.id} style={subjectVars(s)}>
                  <span>{s.name}</span>
                  <i><b style={{ width: `${(done / list.length) * 100}%` }} /></i>
                  <small>{done}/{list.length}</small>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Alfred Effect: Stage, Mission Goal & Bartle 4-Player-Type Preferences */}
      <section className="isl-card" aria-labelledby="alfred-title">
        <h2 id="alfred-title">🧬 個人化記憶偏好（艾佛烈效應）</h2>
        <StageSwitcherBar compact />
        <p className="isl-set-row" style={{ marginTop: 12 }}>我的核心學習動機（CD1 超越分數的意義感）</p>
        <input
          type="text"
          className="te-input"
          value={engine.missionGoal}
          onChange={(e) => updateEngine({ missionGoal: e.target.value })}
          placeholder="例如：把數學原理真正想透，能教會同學／30 天安全上榜證照"
          aria-label="我的核心學習動機"
        />
        <p className="isl-set-row" style={{ marginTop: 12 }}>巴托四型玩家互動偏好（系統將自動調整推薦路徑）</p>
        <div className="te-bartle-grid" role="group" aria-label="選擇學習互動風格">
          {BARTLE_TYPES.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`te-bartle-card ${engine.bartle === b.id ? "on" : ""}`}
              aria-pressed={engine.bartle === b.id}
              onClick={() => setBartle(b.id)}
            >
              <b>{b.emoji} {b.name}（{b.drive}）</b>
              <small>{b.focus}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="isl-card" aria-labelledby="fav-title">
        <div className="isl-card-head">
          <h2 id="fav-title">💖 我喜歡的主題</h2>
          <span>已收藏 {favoriteLessons.length} 課</span>
        </div>
        {favoriteLessons.length > 0 ? (
          <ul className="isl-todo">
            {favoriteLessons.slice(0, 8).map((lesson) => (
              <li key={lesson.id} style={subjectVars(subjectById(lesson.subject))}>
                <Link to={`/explore/${lesson.id}`}>
                  <span>{gradeNames[lesson.grade - 1]}年級 · {subjectById(lesson.subject).name}</span>
                  <b>{lesson.title}</b>
                  <em>再回去探索</em>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="isl-fav-empty">
            在微課頁面點擊「❤️ 我喜歡這課」，就能把喜愛的主題收藏在手札，還能收集「愛上探索」專屬貼紙！
          </p>
        )}
      </section>

      <section className="isl-card" aria-labelledby="sticker-title">
        <div className="isl-card-head">
          <h2 id="sticker-title">真實里程碑貼紙</h2>
          <span>{Object.keys(island.stickers).length} / {STICKERS.length}</span>
        </div>
        <ul className="isl-stickers">
          {STICKERS.map((s) => {
            const got = island.stickers[s.id];
            return (
              <li key={s.id} className={got ? "got" : ""}>
                <span aria-hidden="true">{got ? s.emoji : "🔒"}</span>
                <b>{s.name}</b>
                <small>{s.how}</small>
                <span className="sr-only">{got ? "已獲得" : "尚未獲得"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="isl-card" aria-labelledby="set-title">
        <h2 id="set-title">國小年級與資料匯出</h2>
        <p className="isl-set-row">我的國小年級</p>
        <div className="isl-map-grades" role="group" aria-label="選擇年級">
          {gradeNames.map((name, i) => (
            <button type="button" key={name} className={grade === i + 1 ? "on" : ""} aria-pressed={grade === i + 1} onClick={() => setPref("grade", i + 1)}>
              {name}<small>年級</small>
            </button>
          ))}
        </div>
        <div className="isl-me-actions">
          <button type="button" className="isl-btn-soft" onClick={downloadReport}><Download size={16} aria-hidden="true" /> 下載學習紀錄 CSV</button>
          <Link to="/guide" className="isl-btn-soft">架構藍圖與給家長／老師</Link>
        </div>
        <small className="isl-set-note">
          紀錄只存在這個瀏覽器，共 {gardenLessons.length} 課、{gardenSubjects.length} 個領域。清除瀏覽資料會重設。完成＝題目都試答過，「已跨日複習」才表示隔日後再次答對。
        </small>
      </section>
    </div>
  );
}
