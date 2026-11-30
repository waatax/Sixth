import { getKnowledgePointsByUnit } from '../knowledgePoints.js';
import { allExamNotes } from './index.js';
import { gradeThreeReviewGoals, mathReviewCurriculum } from './reviewCurriculum.js';
import { reviewQuestions } from './reviewQuestions.js';
import { reviewTasks } from './reviewTasks.js';

const extraGuides = {
  題組: { steps: ['先看各小題要找的資訊。', '回到共同的表格或資料，逐一圈出條件。', '檢查每個小題是否都有回答並附依據。'], trap: '答第二小題時，把第一小題的條件直接套過來。' },
  聽力: { steps: ['先讀問題，確認要聽人、時間、地點、原因或動作。', '第一遍聽大意，第二遍記下支持答案的字詞。', '作答後展開逐字稿，定位線索。'], trap: '聽到一個熟悉的詞就填，容易寫到另一件事的資訊。' },
  聽講: { steps: ['先聽事件與變動。', '記錄和問題有關的時間、地點與人物。', '用完整句子重述，保留重要訊息。'], trap: '聽見舊安排時先保留，等到說完再確認最新安排。' },
  口說: { steps: ['抓住要傳達的訊息，先想好開頭。', '用短句說清楚，留時間給對方回應。', '請同伴重述，檢查資訊有沒有傳到。'], trap: '只說幾個單字，對方可能不知道你在問什麼。' },
  實作: { steps: ['先看任務、材料和安全條件。', '依序操作，留下觀察或作品。', '用評量重點檢查成果，說出一項可改進的做法。'], trap: '做完就交，漏掉說明過程或觀察依據。' },
};

export const reviewAnswerFields = [
  ['why', '為什麼這樣解'],
  ['verify', '怎麼檢查'],
  ['trap', '易錯處'],
  ['more', '延伸練習'],
];

export function getReviewStudy(unitId) {
  const note = allExamNotes[unitId];
  if (!note) return null;
  const scopeGoal = gradeThreeReviewGoals[unitId];
  const curriculum = Object.entries(mathReviewCurriculum[unitId] || {});
  const points = getKnowledgePointsByUnit(unitId);
  const questions = [...reviewQuestions[unitId], ...(reviewTasks[unitId] || [])];
  const guides = new Map(note.questionTypeGuide.map(g => [g.type, g]));
  for (const [type, guide] of Object.entries(extraGuides)) {
    if (!guides.has(type)) guides.set(type, guide);
  }
  let number = 0;
  const groups = [];
  for (const [type, guide] of guides) {
    const items = questions.filter(q => q.k === type);
    if (items.length) groups.push({ ...guide, type, questions: items.map(q => ({ ...q, number: ++number })) });
  }
  return { curriculum, scopeGoal, points, groups, questionCount: questions.length };
}
