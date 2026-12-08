import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import { curriculumSources, gardenLessons, gardenSubjects, subjectsForGrade } from "../../data/elementaryGarden.js";
import { mathOfficial } from "../../data/garden/mathOfficial.js";
import { ARCHITECTURAL_GUARDRAILS, EDUCATION_STAGES, ENGINE_PILLARS, SIX_MODULES } from "../../data/threeEngineData.js";
import { gradeNames } from "./parts.jsx";

const questionCount = gardenLessons.reduce((n, l) => n + l.questions.length, 0);

export default function GuidePage() {
  useEffect(() => {
    document.title = "三引擎架構藍圖與給家長／老師｜小小學習島";
  }, []);
  const byCode = useMemo(() => {
    const map = {};
    for (const lesson of gardenLessons) for (const code of lesson.codes) (map[code] ||= []).push(lesson);
    return map;
  }, []);
  const mathRows = Object.values(mathOfficial).flat();
  const mathCovered = mathRows.filter(([code]) => byCode[code]).length;
  const scienceCodes = [...new Set(gardenLessons.filter((l) => l.subject === "science").flatMap((l) => l.codes))];

  return (
    <div className="isl-guide">
      <h1>三引擎學習架構與給家長／老師指南</h1>
      <p className="isl-lead">
        本站徹底脫離「看影片＋貼點數徽章」的功能堆砌，融合《Ultralearning 超速學習》、《馬斯克原理》第一性工程減法，以及周郁凱《遊戲化實戰全書》八角框架，支援國小至資格考五大階段。
      </p>

      {/* Three-Engine Philosophy */}
      <section className="isl-card">
        <h2>三大底層驅動引擎</h2>
        <div className="te-3col">
          {ENGINE_PILLARS.map((p) => (
            <div key={p.id}>
              <b>{p.emoji} {p.name}（{p.source}）</b>
              <p>{p.solves}</p>
            </div>
          ))}
        </div>
        <div className="isl-table-wrap">
          <table className="isl-table">
            <caption className="sr-only">傳統學習網站與三引擎融合架構對比</caption>
            <thead>
              <tr>
                <th scope="col">診斷維度</th>
                <th scope="col">傳統功能取向網站</th>
                <th scope="col">三引擎融合架構（本站）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">知識組織</th>
                <td>類比推理，照搬課綱章節線性堆疊</td>
                <td>第一性原理＋三欄拆解＋五步減法降噪</td>
              </tr>
              <tr>
                <th scope="row">練習遷移</th>
                <td>被動看影片劃重點，導致遷移失敗</td>
                <td>直接實戰（Directness）× 五大瓶頸鑽研（Drill）</td>
              </tr>
              <tr>
                <th scope="row">動機留存</th>
                <td>表淺 PBL 點數引發過度辯證或焦慮</td>
                <td>八角框架四階段動態調度（白帽→黑帽促動→白帽回歸）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Five Education Stages Adaptation Matrix */}
      <section className="isl-card">
        <h2>五大教育階段差異化適配規格</h2>
        <div className="isl-table-wrap">
          <table className="isl-table">
            <caption className="sr-only">五大教育階段適配對照表</caption>
            <thead>
              <tr>
                <th scope="col">教育階段</th>
                <th scope="col">遊戲化形式與白黑帽</th>
                <th scope="col">後設與減法策略</th>
                <th scope="col">實戰與容錯設計</th>
              </tr>
            </thead>
            <tbody>
              {EDUCATION_STAGES.map((s) => (
                <tr key={s.id}>
                  <th scope="row">{s.emoji} {s.label}</th>
                  <td>{s.gamificationMode}（白帽 {s.hatBalance.white}%）</td>
                  <td>{s.pruningStrategy}</td>
                  <td>{s.practiceStrategy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="te-btn-row" style={{ justifyContent: "flex-start" }}>
          <Link to="/engine" className="te-mini-btn on">體驗六大核心引擎模組</Link>
          <Link to="/engine/prompts" className="te-mini-btn">查看 AI System Prompt 工程中樞</Link>
        </div>
      </section>

      {/* Six Modules Overview */}
      <section className="isl-card">
        <h2>六大核心功能模組</h2>
        <ul className="isl-guide-list">
          {SIX_MODULES.map((m) => (
            <li key={m.id}>
              <b><Link to={`/engine/${m.id}`}>{m.num} {m.name}</Link>：</b>{m.summary}
            </li>
          ))}
        </ul>
      </section>

      {/* Four Non-Negotiable Architectural Guardrails */}
      <section className="isl-card">
        <h2>四大不可妥協的系統防錯紅線</h2>
        <div className="te-guard-list">
          {ARCHITECTURAL_GUARDRAILS.map((g) => (
            <div key={g.id} className="te-guard-item">
              <b>🛡️ {g.num}：{g.title}</b>
              <p>{g.rule}</p>
              <small>✓ 本站落實：{g.enforcement}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="isl-card">
        <h2>怎麼對應康軒、南一、翰林等版本？</h2>
        <p>
          國小各審定版本教科書都依同一份 108 課綱編寫，只是單元順序與名稱不同。本站用<b>課綱學習內容</b>與<b>底層公理觀念</b>當骨架，而不複製任何出版社的課文、插圖或習作。
        </p>
        <ol className="isl-guide-steps">
          <li><b>看課本單元名稱或裡面的觀念</b>，例如「分數的加減」。</li>
          <li><b>到<Link to="/map">學習地圖</Link>搜尋</b>，輸入觀念或課綱代碼（例如 N-4-5），並可用三欄分類與減法模式聚焦核心。</li>
          <li><b>學完微課做直接實戰與費曼驗收</b>，再回到課本與學校作業驗證遷移。</li>
        </ol>
        <p className="isl-note">
          本站<b>尚未逐冊核對各版本的課名、頁碼與進度</b>，年級安排只是建議起點；每學年審定與學校選用版本會不同，請以學校課本與下方官方查詢為準。
        </p>
      </section>

      <section className="isl-card">
        <h2>國小 108 課綱目前涵蓋範圍（共 {gardenLessons.length} 課、{questionCount} 題）</h2>
        <div className="isl-table-wrap">
          <table className="isl-table">
            <caption className="sr-only">各年級各科微課數量</caption>
            <thead>
              <tr>
                <th scope="col">領域</th>
                {gradeNames.map((g) => <th key={g} scope="col">{g}</th>)}
                <th scope="col">合計</th>
              </tr>
            </thead>
            <tbody>
              {gardenSubjects.map((s) => {
                const counts = gradeNames.map((_, i) => (subjectsForGrade(i + 1).some((x) => x.id === s.id) ? gardenLessons.filter((l) => l.grade === i + 1 && l.subject === s.id).length : null));
                return (
                  <tr key={s.id}>
                    <th scope="row">{s.name}</th>
                    {counts.map((c, i) => <td key={i}>{c === null ? "–" : c}</td>)}
                    <td><b>{counts.reduce((a, b) => a + (b || 0), 0)}</b></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ul className="isl-guide-list">
          <li><b>數學：</b>領綱國小 {mathRows.length} 條學習內容，{mathCovered} 條都有對應微課（部分條目在領綱中重複編碼）。</li>
          <li><b>自然：</b>{scienceCodes.length} 條學習內容有對應微課，是代表性主題，<b>不是全部條目</b>。</li>
          <li><b>國語、英語、社會、藝術、健體、綜合、生活：</b>依學習階段挑選的代表性主題，<b>未逐條對應課綱，也不是完整課程</b>。</li>
          <li><b>國中／高中／大學／資格考：</b>提供第一性原理核心公理裁剪包、全六大引擎互動工具與專屬 AI Prompt 產生器。</li>
          <li><b>小六深入教材：</b>另有<Link to="/top-standard">統測頂標專區</Link>、<Link to="/practice">八科 64 單元練習室</Link>、<Link to="/exam-notes">段考講義 PDF</Link>。</li>
        </ul>
      </section>

      <section className="isl-card">
        <h2>數學課綱條目對照</h2>
        <p>點開年級，可以看到每個條目對應的微課。</p>
        {Object.entries(mathOfficial).map(([grade, rows]) => (
          <details key={grade} className="isl-details">
            <summary>{gradeNames[grade - 1]}年級（{rows.length} 條）</summary>
            <ul className="isl-code-list">
              {rows.map(([code, title]) => (
                <li key={code}>
                  <code>{code}</code>
                  <span>{title}</span>
                  {byCode[code]?.map((l) => <Link key={l.id} to={`/explore/${l.id}`}>{l.title}</Link>)}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>

      <section className="isl-card">
        <h2>官方資料與隱私聲明</h2>
        <ul className="isl-sources">
          {curriculumSources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">{s.title} <ExternalLink size={14} aria-hidden="true" /></a>
              <span>{s.note}</span>
            </li>
          ))}
          <li>
            <a href="https://adl.edu.tw/" target="_blank" rel="noreferrer">教育部因材網 <ExternalLink size={14} aria-hidden="true" /></a>
            <span>更多學習重點與數位資源</span>
          </li>
        </ul>
        <p className="isl-note">
          免登入、無廣告，不蒐集學生個資，紀錄只留在這個瀏覽器，可隨時匯出 CSV。本站內容不作正式學力認證。
        </p>
        <small className="isl-set-note">課綱條目查核日：2026-11-03 · 三引擎架構升級版 v4.0。</small>
      </section>

      <Link to="/" className="isl-btn">回學習島 <ArrowRight size={18} aria-hidden="true" /></Link>
    </div>
  );
}
