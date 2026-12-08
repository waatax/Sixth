import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SIX_MODULES } from "../../data/threeEngineData.js";
import { useIsland } from "./IslandContext.jsx";
import { StageSwitcherBar } from "./ThreeEngineWidgets.jsx";
import { DirectArenaPanel, PruningHubPanel, SprintWorkbenchPanel } from "./engine/ModulesCore.jsx";
import { BottleneckDrillPanel, FeynmanStudioPanel, PromptEngineeringPanel, TelemetrySrsPanel } from "./engine/ModulesDeep.jsx";

const TABS = [
  ...SIX_MODULES.map((m) => ({ id: m.id, label: `${m.emoji} ${m.num} ${m.shortName}`, full: m.name })),
  { id: "prompts", label: "🤖 AI Prompt 中樞", full: "AI 開發與 Prompt 工程中樞" },
];

export default function ThreeEnginePage({ moduleId }) {
  const { stage } = useIsland();
  const navigate = useNavigate();
  const activeId = TABS.some((t) => t.id === moduleId) ? moduleId : "pruning";
  const activeTab = TABS.find((t) => t.id === activeId) || TABS[0];

  useEffect(() => {
    document.title = `${activeTab.full}｜三引擎學習系統`;
  }, [activeTab.full]);

  return (
    <div className="te-page">
      <div className="te-page-head">
        <h1>三引擎核心學習實驗室</h1>
        <p className="isl-lead" style={{ margin: 0 }}>
          目前適配：<b>{stage.fullName}</b>（{stage.gamificationMode} · {stage.hatSummary}）
        </p>
      </div>

      <StageSwitcherBar compact />

      <nav className="te-tabs" aria-label="三引擎六大模組與 AI Prompt 切換">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`te-tab-btn ${activeId === t.id ? "on" : ""}`}
            aria-current={activeId === t.id ? "page" : undefined}
            onClick={() => navigate(`/engine/${t.id}`)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {activeId === "pruning" && <PruningHubPanel />}
      {activeId === "sprint" && <SprintWorkbenchPanel />}
      {activeId === "arena" && <DirectArenaPanel />}
      {activeId === "drill" && <BottleneckDrillPanel />}
      {activeId === "telemetry" && <TelemetrySrsPanel />}
      {activeId === "feynman" && <FeynmanStudioPanel />}
      {activeId === "prompts" && <PromptEngineeringPanel />}
    </div>
  );
}
