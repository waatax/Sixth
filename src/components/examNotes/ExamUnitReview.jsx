import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import MathText from '../common/MathText';
import { getReviewStudy, reviewAnswerFields } from '../../data/examNotes/reviewStudy';
import { curriculumSource } from '../../data/examNotes/reviewCurriculum';
import './ExamUnitReview.css';

function Text({ children }) {
  return <MathText text={String(children ?? '').replace(/\*\*/g, '')} />;
}

function AudioPrompt({ text, lang }) {
  const [message, setMessage] = useState('');
  const play = () => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setMessage('可請同伴念一次，逐字稿在詳解裡。');
      return;
    }
    const reading = new window.SpeechSynthesisUtterance(text);
    reading.lang = lang;
    reading.rate = 0.85;
    reading.onstart = () => setMessage('播放中');
    reading.onend = () => setMessage('');
    reading.onerror = event => setMessage(event.error === 'interrupted' || event.error === 'canceled' ? '' : '可請同伴念一次，逐字稿在詳解裡。');
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(reading);
  };
  return (
    <div className="exam-drill-audio">
      <button type="button" onClick={play}>播放聽力題</button>
      <span role="status">{message}</span>
    </div>
  );
}

function ReviewQuestion({ question, unitId }) {
  const q = question;
  return (
    <li className="exam-drill-question">
      <h4>第 {q.number} 題 · {q.type}</h4>
      <p><Text>{q.stem}</Text></p>
      {q.audio && <AudioPrompt text={q.audio} lang={unitId.startsWith('eng-') ? 'en-US' : 'zh-TW'} />}
      {q.opts?.length > 0 && (
        <ol type="A" className="exam-drill-options">
          {q.opts.map((option, i) => <li key={i}><Text>{option}</Text></li>)}
        </ol>
      )}
      {q.hint && <details className="exam-drill-reveal"><summary>看審題提示</summary><p><Text>{q.hint}</Text></p></details>}
      <details className="exam-drill-reveal">
        <summary>看答案與解題步驟</summary>
        {q.audio && <p><strong>逐字稿</strong>　{q.audio}</p>}
        <p><strong>{['實作', '口說', '寫作'].includes(q.k) ? '參考作答' : '答案'}</strong>　<Text>{q.a}</Text></p>
        <ol>{q.steps.map((step, i) => <li key={i}><Text>{step}</Text></li>)}</ol>
        {reviewAnswerFields.map(([field, label]) => q[field] && (
          <p key={field}><strong>{label}</strong>　<Text>{q[field]}</Text></p>
        ))}
      </details>
    </li>
  );
}

export default function ExamUnitReview({ unitId, handoutRoute, lessonRoute, focus = 'all' }) {
  const study = useMemo(() => getReviewStudy(unitId), [unitId]);
  if (!study) return null;

  return (
    <section className="exam-drill" aria-label="段考知識點與題型練習">
      <div className="exam-drill-header">
        {lessonRoute ? <h3>段考知識點與題型練習</h3> : <h2>段考知識點與題型練習</h2>}
        {handoutRoute && <Link to={handoutRoute}>開啟本次講義與 PDF</Link>}
        {lessonRoute && <Link to={lessonRoute}>回教學頁看完整例題</Link>}
      </div>
      {focus !== 'practice' && (
        <>
          {study.curriculum.length > 0 ? (
            <div className="exam-drill-curriculum">
              <strong>六年級課綱對照</strong>
              <ul>{study.curriculum.map(([code, title]) => <li key={code}><b>{code}</b> {title}</li>)}</ul>
              <a href={curriculumSource} target="_blank" rel="noreferrer">國教院正式課綱</a>
            </div>
          ) : <p>第三學習階段的複習目標　{study.scopeGoal}</p>}
          <div className="exam-drill-points">
            {study.points.map(p => (
              <details key={p.id}>
                <summary>{p.title}</summary>
                <p><Text>{p.definition}</Text></p>
                <p><strong>例子</strong>　<Text>{p.example}</Text></p>
                <p><strong>解題規則</strong>　<Text>{p.formulaOrRule}</Text></p>
                <p><strong>易錯處</strong>　<Text>{p.trapAlert.replace(/^【[^】]+】/, '')}</Text></p>
              </details>
            ))}
          </div>
        </>
      )}
      {focus !== 'knowledge' && (
        <>
          <p className="exam-drill-instructions">{study.groups.length} 種題型、{study.questionCount} 題。先寫在紙上或口頭作答，再展開詳解訂正。</p>
          {study.groups.map(g => (
            <details className="exam-drill-group" key={g.type}>
              <summary>{g.type}<span>{g.questions.length} 題</span></summary>
              <div className="exam-drill-method">
                <strong>作答方法</strong>
                <ol>{g.steps.map(step => <li key={step}>{step}</li>)}</ol>
                <p><strong>易錯處</strong>　{g.trap}</p>
              </div>
              <ul className="exam-drill-questions">
                {g.questions.map(q => <ReviewQuestion key={q.number} question={q} unitId={unitId} />)}
              </ul>
            </details>
          ))}
        </>
      )}
    </section>
  );
}
