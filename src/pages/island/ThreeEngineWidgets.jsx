import { EDUCATION_STAGES } from "../../data/threeEngineData.js";
import { useIsland } from "./IslandContext.jsx";

export function StageSwitcherBar({ compact = false }) {
  const { stage, journey, octalysis, setStage } = useIsland();
  return (
    <section className="te-stage-bar" aria-label="跨階段與動機生命週期控制台">
      <div className="te-stage-top">
        <span className="te-stage-eyebrow">
          <span>{stage.emoji}</span>
          <span>{stage.fullName}</span>
          <span>· {stage.gamificationMode}</span>
        </span>
        <span className="te-hat-pill" title="八角框架白帽與黑帽配比">
          白帽 {octalysis.whiteRatio}% · {journey.current.name}
        </span>
      </div>

      <div className="te-stage-pills" role="group" aria-label="切換五大教育階段">
        {EDUCATION_STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`te-stage-pill ${stage.id === s.id ? "on" : ""}`}
            aria-pressed={stage.id === s.id}
            onClick={() => setStage(s.id)}
          >
            <span aria-hidden="true">{s.emoji}</span>
            <span>{s.label}</span>
            <small>{s.shortTag}</small>
          </button>
        ))}
      </div>

      {!compact && (
        <ol className="te-journey-strip" aria-label="八角框架四階段動態動機旅程">
          {journey.phases.map((p) => (
            <li key={p.id} className={`te-journey-step ${p.status}`}>
              <i aria-hidden="true">{p.status === "done" ? "✓" : p.step}</i>
              <span>{p.name}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// SVG Octalysis 8-Core-Drives Radar (White Hat top 1-3, Black Hat bottom 6-8)
export function OctalysisRadar({ octalysis }) {
  const drives = octalysis?.drives || [];
  const cx = 150;
  const cy = 140;
  const maxR = 88;
  // Arrange clockwise from top: CD1 (top), CD2 (top-left), CD4 (left), CD6 (bottom-left), CD8 (bottom), CD7 (bottom-right), CD5 (right), CD3 (top-right Golden Corner)
  const order = [1, 3, 5, 7, 8, 6, 4, 2];
  const ordered = order.map((id) => drives.find((d) => d.id === id)).filter(Boolean);
  const pt = (i, ratio) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 8;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };
  const poly = (ratio) => ordered.map((_, i) => pt(i, ratio).map((n) => n.toFixed(1)).join(",")).join(" ");
  const dataPoly = ordered
    .map((d, i) => pt(i, Math.max(0.15, (d.score || 20) / 100)).map((n) => n.toFixed(1)).join(","))
    .join(" ");

  return (
    <svg
      viewBox="0 0 300 280"
      className="te-octa-svg"
      role="img"
      aria-label={`八角框架動機雷達圖：白帽比例 ${octalysis.whiteRatio}%，${ordered.map((d) => `${d.short}${d.score}分`).join("、")}`}
    >
      <polygon points={poly(1)} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
      <polygon points={poly(0.66)} fill="none" stroke="#e2e8f0" strokeDasharray="3 3" />
      <polygon points={poly(0.33)} fill="none" stroke="#e2e8f0" strokeDasharray="3 3" />
      {ordered.map((d, i) => {
        const [x2, y2] = pt(i, 1);
        const [lx, ly] = pt(i, 1.24);
        const [vx, vy] = pt(i, Math.max(0.15, d.score / 100));
        const dotColor = d.hat === "white" ? "#0c7c8a" : d.hat === "black" ? "#b45309" : "#6d28d9";
        return (
          <g key={d.id}>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#e2e8f0" strokeWidth="1" />
            <circle cx={vx} cy={vy} r="4.5" fill={dotColor} />
            <text x={lx} y={ly + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#22304a">
              {d.short}
            </text>
          </g>
        );
      })}
      <polygon points={dataPoly} fill="rgba(12, 124, 138, 0.22)" stroke="#0c7c8a" strokeWidth="2.5" />
      <text x={cx} y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0c7c8a">
        ▲ 白帽掌控（長期續航）
      </text>
      <text x={cx} y="272" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">
        ▼ 黑帽促動（短期起動後回歸白帽）
      </text>
    </svg>
  );
}
