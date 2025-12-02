import React, { useEffect, useState, useRef } from "react";
import QUESTIONS from "./questions.json";

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizApp() {
  const DEFAULT_N = 30;
  const OPTIONS = [10, 20, DEFAULT_N, 50, "All"];

  const [numQuestionsSetting, setNumQuestionsSetting] = useState(DEFAULT_N);
  const [numQuestions, setNumQuestions] = useState(DEFAULT_N);
  const [questionPool, setQuestionPool] = useState([]);
  const [originalPool, setOriginalPool] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const timerRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [countdownEnabled, setCountdownEnabled] = useState(true);
  const COUNTDOWN_SECONDS = 30 * 60; // 30 minutes

  useEffect(() => {
    setOriginalPool(QUESTIONS);
    setQuestionPool(QUESTIONS);
  }, []);

  useEffect(() => {
    if (started && !finished) {
      timerRef.current = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timerRef.current);
    }
    return undefined;
  }, [started, finished]);

  useEffect(() => {
    if (finished) clearInterval(timerRef.current);
  }, [finished]);

  useEffect(() => {
    if (countdownEnabled && started && elapsed >= COUNTDOWN_SECONDS) {
      setFinished(true);
      setEndTime(Date.now());
      setStarted(false);
    }
  }, [elapsed, countdownEnabled, started]);

  function startQuiz() {
    const total = numQuestionsSetting === "All" ? originalPool.length : Number(numQuestionsSetting);
    const indices = Array.from({ length: originalPool.length }, (_, i) => i);
    const shuffledIndices = shuffleArray(indices).slice(0, total);
    const shuffledQuestions = shuffledIndices.map(i => originalPool[i]);
    setQuestionPool(shuffledQuestions);
    setNumQuestions(total);
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setStarted(true);
    setFinished(false);
    setStartTime(Date.now());
    setEndTime(null);
    setElapsed(0);
  }

  function selectOption(i) {
    setSelected(i);
  }

  function nextQuestion() {
    if (selected === null) return;
    const current = questionPool[qIndex];
    if (selected === current.answer) setScore(s => s + 1);
    setSelected(null);
    if (qIndex + 1 < numQuestions) {
      setQIndex(qIndex + 1);
    } else {
      setFinished(true);
      setEndTime(Date.now());
      setStarted(false);
    }
  }

  function restart() {
    setStarted(false);
    setFinished(false);
    setSelected(null);
    setScore(0);
    setQIndex(0);
    setElapsed(0);
    setStartTime(null);
    setEndTime(null);
    setQuestionPool(originalPool);
  }

  const timeTaken = endTime && startTime ? Math.round((endTime - startTime) / 1000) : elapsed;
  const remaining = Math.max(0, COUNTDOWN_SECONDS - elapsed);

  return (
    <div style={{padding:20, maxWidth:900, margin:'0 auto', fontFamily:'Arial, sans-serif'}}>
      <h1 style={{textAlign:'center'}}>MCQ Competition Quiz</h1>

      {!started && !finished && (
        <div style={{marginTop:20}}>
          <div style={{display:'flex', alignItems:'center', gap:16, justifyContent:'center'}}>
            <label style={{fontWeight:600}}>Number of questions:</label>
            <select
              value={numQuestionsSetting}
              onChange={(e) => setNumQuestionsSetting(e.target.value === "All" ? "All" : Number(e.target.value))}
            >
              {OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>

            <label style={{display:'flex', alignItems:'center', gap:8}}>
              <input type="checkbox" checked={countdownEnabled} onChange={() => setCountdownEnabled(v => !v)} />
              <span style={{fontSize:12}}>Enable 30-minute countdown</span>
            </label>
          </div>

          <div style={{textAlign:'center', marginTop:16}}>
            <p style={{fontSize:12, color:'#555'}}>Each attempt picks random questions from the full bank. Options keep their original order.</p>
            <button onClick={startQuiz} disabled={originalPool.length === 0} style={{marginTop:12, padding:'10px 24px', background:'#000', color:'#fff', border:'none', borderRadius:8}}>Start Quiz</button>
          </div>
        </div>
      )}

      {started && !finished && questionPool.length > 0 && (
        <div style={{marginTop:20}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>Question {qIndex + 1} of {numQuestions}</div>
            <div style={{fontWeight:600}}>Score: {score}</div>
            <div style={{fontFamily:'monospace'}}>Time: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</div>
          </div>

          <div style={{border:'1px solid #ddd', padding:16, borderRadius:8, marginTop:12}}>
            <div style={{fontSize:18, fontWeight:600, marginBottom:12}}>{questionPool[qIndex].q}</div>
            <div style={{display:'grid', gap:8}}>
              {questionPool[qIndex].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => selectOption(i)}
                  style={{textAlign:'left', padding:10, borderRadius:8, border:'1px solid #ccc', background: selected === i ? '#dbeafe' : '#fff'}}
                >
                  <strong style={{marginRight:8}}>{String.fromCharCode(97 + i)})</strong>{opt}
                </button>
              ))}
            </div>

            <div style={{display:'flex', gap:8, marginTop:12}}>
              <button onClick={restart} style={{padding:'8px 12px', borderRadius:6}}>Quit</button>
              <button onClick={nextQuestion} disabled={selected === null} style={{marginLeft:'auto', padding:'8px 12px', background:'#000', color:'#fff', border:'none', borderRadius:6}}>Next</button>
            </div>
          </div>
        </div>
      )}

      {finished && (
        <div style={{textAlign:'center', marginTop:20}}>
          <h2>Quiz Finished!</h2>
          <p>Correct Answers: {score}/{numQuestions}</p>
          <p>Time Taken: {timeTaken} seconds</p>

          <div style={{display:'flex', justifyContent:'center', gap:8, marginTop:12}}>
            <button onClick={() => { restart(); }} style={{padding:'8px 12px', background:'#000', color:'#fff', border:'none', borderRadius:6}}>Restart</button>
            <button onClick={() => { setStarted(false); setFinished(false); setQuestionPool(originalPool); }} style={{padding:'8px 12px', borderRadius:6}}>Back</button>
          </div>
        </div>
      )}

      <div style={{marginTop:16, fontSize:12, color:'#666'}}>Total question bank: {originalPool.length} questions.</div>
    </div>
  );
}