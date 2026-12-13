// src/components/SentenceQuiz.jsx
import React from 'react';
import QuizShell from './QuizShell';
import { SENTENCE_QUIZZES } from '../data/quizData';

// ○ 부분만 색으로 강조해서 보여줍니다.
function renderLine(line) {
  return line.split('○').map((part, i, arr) => (
    <React.Fragment key={i}>
      {part}
      {i < arr.length - 1 && <span className="text-[#cb000b]">○</span>}
    </React.Fragment>
  ));
}

export default function SentenceQuiz({ index, setIndex }) {
  const current = SENTENCE_QUIZZES[index];


  return (
    <QuizShell index={index} setIndex={setIndex} total={SENTENCE_QUIZZES.length} answer={current.a}>
      <div
        className="font-black text-gray-800 break-keep"
        style={{ fontSize: 'clamp(40px, 6.4vh, 70px)', lineHeight: 1.38 }}
      >
        {current.lines.map((line, i) => (
          <div key={i}>{renderLine(line)}</div>
        ))}
      </div>

    </QuizShell>
  );
}
