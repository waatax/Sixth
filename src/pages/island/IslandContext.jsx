import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { gardenLessons } from "../../data/elementaryGarden.js";
import { lessonState, readGarden, recordGardenAnswer, saveGarden } from "../../utils/gardenEngine.js";
import { addActivity, answerXp, checkStickers, levelOf, readIsland, saveIsland } from "../../utils/islandGame.js";
import {
  addAbExperiment,
  addCustomTopic,
  addParallelTask,
  addProjectMilestone,
  addQuestionBookItem,
  classifyFaultCode,
  computeJourneyPhase,
  computeOctalysisProfile,
  diagnoseTelemetry,
  logTelemetryEvent,
  readEngine,
  recordSprint,
  removeCustomTopic,
  removeParallelTask,
  removeQuestionBookItem,
  reviewQuestionBookItem,
  saveEngine,
  saveFeynmanEntry,
  stageById,
  toggleEmphasizeItem,
  toggleParallelTask,
  togglePilotStep,
  toggleProjectMilestone,
  togglePruneItem,
} from "../../utils/threeEngine.js";
import { playSound } from "../../utils/soundEffects.js";

const IslandContext = createContext(null);
export const useIsland = () => useContext(IslandContext);

const GAME_XP_DAILY_CAP = 80;
const LESSON_SUBJECT_MAP = new Map(gardenLessons.map((l) => [l.id, l.subject]));

function statsOf(progress) {
  let complete = 0;
  let mastered = 0;
  const subjects = new Set();
  for (const lesson of gardenLessons) {
    const state = lessonState(lesson, progress);
    if (state.complete) {
      complete++;
      subjects.add(lesson.subject);
    }
    if (state.mastered) mastered++;
  }
  return { complete, mastered, subjects: subjects.size, reads: Object.keys(progress.reads).length };
}

export function IslandProvider({ children }) {
  const [progress, setProgress] = useState(readGarden);
  const [island, setIsland] = useState(readIsland);
  const [engine, setEngine] = useState(readEngine);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [toasts, setToasts] = useState([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const refs = useRef({ progress, island, engine });

  useEffect(() => {
    refs.current = { progress, island, engine };
  }, [progress, island, engine]);

  const stats = useMemo(() => statsOf(progress), [progress]);
  const stage = useMemo(() => stageById(engine.stage), [engine.stage]);
  const octalysis = useMemo(() => computeOctalysisProfile(engine, island, stats), [engine, island, stats]);
  const journey = useMemo(() => computeJourneyPhase(engine, island, stats), [engine, island, stats]);
  const telemetry = useMemo(() => diagnoseTelemetry(progress, engine, gardenLessons, nowTs), [progress, engine, nowTs]);

  const commit = useCallback((nextProgress, nextIsland, nextEngine = refs.current.engine) => {
    const before = levelOf(refs.current.island.xp).level;
    const { island: withStickers, earned } = checkStickers(nextIsland, statsOf(nextProgress));
    refs.current = { progress: nextProgress, island: withStickers, engine: nextEngine };
    setProgress(nextProgress);
    setIsland(withStickers);
    setEngine(nextEngine);
    setNowTs(Date.now());
    const saved = saveGarden(nextProgress) && saveIsland(withStickers) && saveEngine(nextEngine);
    setSaveFailed(!saved);
    const after = levelOf(withStickers.xp);
    const fresh = earned.map((id) => ({ kind: "sticker", id, key: `${id}-${Date.now()}` }));
    if (after.level > before) fresh.push({ kind: "level", id: after.level, key: `level-${after.level}` });
    if (fresh.length) setToasts((t) => [...t, ...fresh].slice(-3));
  }, []);

  const updateEngine = useCallback(
    (updater) => {
      const { progress: p, island: i, engine: e } = refs.current;
      const nextEngine = typeof updater === "function" ? updater(e) : { ...e, ...updater };
      commit(p, i, nextEngine);
    },
    [commit],
  );

  const answer = useCallback(
    (question, correct, { silent, latencyMs = 6500, usedHint = false, subject } = {}) => {
      const { progress: p, island: i, engine: e } = refs.current;
      const old = p.records[question.key];
      const isReview = Boolean(old) && Date.now() >= old.due;
      const xp = old && !isReview ? (correct ? 2 : 1) : answerXp(correct, isReview);
      const nextProgress = recordGardenAnswer(p, question, correct);
      const faultCode = correct ? null : classifyFaultCode(question, latencyMs, usedHint);
      const nextEngine = logTelemetryEvent(e, {
        lessonId: question.unitId || "",
        subject: subject || LESSON_SUBJECT_MAP.get(question.unitId) || "math",
        qType: question.tf ? "tf" : question.type || "mcq",
        correct,
        latencyMs,
        usedHint,
        faultCode,
      });
      commit(nextProgress, addActivity(i, { xp, answers: 1, correct: correct ? 1 : 0 }), nextEngine);
      if (!silent && i.sound) playSound(correct ? "correct" : "wrong");
      return { xp, isReview, faultCode };
    },
    [commit],
  );

  const markRead = useCallback(
    (lessonId) => {
      const { progress: p, island: i } = refs.current;
      if (p.reads[lessonId]) return;
      commit({ ...p, reads: { ...p.reads, [lessonId]: Date.now() } }, addActivity(i, { xp: 2 }));
    },
    [commit],
  );

  const finishLesson = useCallback(
    (first, review) => {
      const { progress: p, island: i } = refs.current;
      commit(p, addActivity(i, { xp: first ? 10 : 0, lessons: first || review ? 1 : 0 }));
    },
    [commit],
  );

  const gameDone = useCallback(
    (game, score, xp) => {
      const { progress: p, island: i } = refs.current;
      const today = Object.entries(i.days).at(-1);
      const gamesToday = today ? today[1].games : 0;
      const capped = gamesToday * 15 >= GAME_XP_DAILY_CAP ? 0 : xp;
      const next = addActivity(i, { xp: capped, games: 1, answers: 1 });
      commit(p, { ...next, best: { ...next.best, [game]: Math.max(next.best[game] || 0, score) } });
      return capped;
    },
    [commit],
  );

  const checkDone = useCallback(
    (entry) => {
      const { progress: p, island: i } = refs.current;
      commit(p, { ...addActivity(i, { xp: 10 }), checks: [...i.checks, entry].slice(-20) });
    },
    [commit],
  );

  const setPref = useCallback(
    (key, value) => {
      const { progress: p, island: i } = refs.current;
      commit(p, { ...i, [key]: value });
    },
    [commit],
  );

  const setStage = useCallback(
    (stageId) => {
      const { progress: p, island: i, engine: e } = refs.current;
      const nextStage = stageById(stageId).id;
      const nextIsland = nextStage !== "elementary" && i.grade === 0 ? { ...i, grade: 6 } : i;
      commit(p, nextIsland, { ...e, stage: nextStage });
    },
    [commit],
  );

  const setBartle = useCallback((bartleId) => updateEngine((e) => ({ ...e, bartle: bartleId })), [updateEngine]);
  const togglePrune = useCallback((itemId) => updateEngine((e) => togglePruneItem(e, itemId)), [updateEngine]);
  const toggleEmphasize = useCallback((itemId) => updateEngine((e) => toggleEmphasizeItem(e, itemId)), [updateEngine]);
  const addCustomSyllabus = useCallback((topic) => updateEngine((e) => addCustomTopic(e, topic)), [updateEngine]);
  const deleteCustomSyllabus = useCallback((id) => updateEngine((e) => removeCustomTopic(e, id)), [updateEngine]);
  const togglePilot = useCallback((id) => updateEngine((e) => togglePilotStep(e, id)), [updateEngine]);
  const addQuestionCard = useCallback((item) => updateEngine((e) => addQuestionBookItem(e, item)), [updateEngine]);
  const reviewQuestionCard = useCallback((id, recalled) => updateEngine((e) => reviewQuestionBookItem(e, id, recalled)), [updateEngine]);
  const removeQuestionCard = useCallback((id) => updateEngine((e) => removeQuestionBookItem(e, id)), [updateEngine]);
  const completeSprint = useCallback(
    (sprint) => {
      const { progress: p, island: i, engine: e } = refs.current;
      commit(p, addActivity(i, { xp: 8 }), recordSprint(e, sprint));
    },
    [commit],
  );
  const saveFeynman = useCallback(
    (entry) => {
      const { progress: p, island: i, engine: e } = refs.current;
      const bonusXp = entry.score >= 75 ? 12 : 5;
      commit(p, addActivity(i, { xp: bonusXp }), saveFeynmanEntry(e, entry));
    },
    [commit],
  );
  const addExperiment = useCallback((exp) => updateEngine((e) => addAbExperiment(e, exp)), [updateEngine]);
  const addTask = useCallback((task) => updateEngine((e) => addParallelTask(e, task)), [updateEngine]);
  const toggleTask = useCallback((id) => updateEngine((e) => toggleParallelTask(e, id)), [updateEngine]);
  const removeTask = useCallback((id) => updateEngine((e) => removeParallelTask(e, id)), [updateEngine]);
  const addMilestone = useCallback((title) => updateEngine((e) => addProjectMilestone(e, title)), [updateEngine]);
  const toggleMilestone = useCallback((id) => updateEngine((e) => toggleProjectMilestone(e, id)), [updateEngine]);

  const toggleLike = useCallback(
    (lessonId) => {
      const { progress: p, island: i } = refs.current;
      const likeKey = `like:${lessonId}`;
      const wasLiked = Boolean(i.best[likeKey]);
      const nextBest = { ...i.best, [likeKey]: wasLiked ? 0 : 1 };
      const likesCount = Object.entries(nextBest).filter(([k, v]) => k.startsWith("like:") && v > 0).length;
      nextBest.likes = likesCount;
      const rewardedKey = `liked-xp:${lessonId}`;
      const giveXp = !wasLiked && !i.best[rewardedKey] ? 3 : 0;
      if (giveXp) nextBest[rewardedKey] = 1;
      const nextIsland = giveXp ? addActivity(i, { xp: giveXp }) : i;
      if (!wasLiked && i.sound) playSound("correct");
      commit(p, { ...nextIsland, best: nextBest });
    },
    [commit],
  );

  const dismissToast = useCallback((key) => setToasts((t) => t.filter((x) => x.key !== key)), []);

  useEffect(() => {
    const sync = () => {
      setProgress(readGarden());
      setIsland(readIsland());
      setEngine(readEngine());
      setNowTs(Date.now());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const value = useMemo(
    () => ({
      progress,
      island,
      engine,
      nowTs,
      stage,
      octalysis,
      journey,
      telemetry,
      stats,
      toasts,
      saveFailed,
      answer,
      markRead,
      finishLesson,
      gameDone,
      checkDone,
      setPref,
      setStage,
      setBartle,
      updateEngine,
      togglePrune,
      toggleEmphasize,
      addCustomSyllabus,
      deleteCustomSyllabus,
      togglePilot,
      addQuestionCard,
      reviewQuestionCard,
      removeQuestionCard,
      completeSprint,
      saveFeynman,
      addExperiment,
      addTask,
      toggleTask,
      removeTask,
      addMilestone,
      toggleMilestone,
      toggleLike,
      dismissToast,
    }),
    [
      progress,
      island,
      engine,
      nowTs,
      stage,
      octalysis,
      journey,
      telemetry,
      stats,
      toasts,
      saveFailed,
      answer,
      markRead,
      finishLesson,
      gameDone,
      checkDone,
      setPref,
      setStage,
      setBartle,
      updateEngine,
      togglePrune,
      toggleEmphasize,
      addCustomSyllabus,
      deleteCustomSyllabus,
      togglePilot,
      addQuestionCard,
      reviewQuestionCard,
      removeQuestionCard,
      completeSprint,
      saveFeynman,
      addExperiment,
      addTask,
      toggleTask,
      removeTask,
      addMilestone,
      toggleMilestone,
      toggleLike,
      dismissToast,
    ],
  );
  return <IslandContext.Provider value={value}>{children}</IslandContext.Provider>;
}
