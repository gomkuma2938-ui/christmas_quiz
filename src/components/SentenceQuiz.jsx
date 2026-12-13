// src/components/SentenceQuiz.jsx
import React from 'react';
import QuizShell, { QuizIntro } from './QuizShell';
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

function LineCard({ lines, fontSize, badge }) {
  return (
    <div className="relative flex-1 bg-white/95 backdrop-blur-md rounded-3xl px-6 py-6 shadow-2xl border border-[#fdc879] flex flex-col justify-center items-center text-center overflow-hidden">
      <span className="absolute top-6 left-7 w-20 h-20 rounded-full bg-[#cb000b] text-white text-5xl font-black flex items-center justify-center shadow-md">{badge}</span>
      <div className="font-black text-gray-800 break-keep" style={{ fontSize, lineHeight: 1.45 }}>
        {lines.map((line, i) => (
          <div key={i}>{renderLine(line)}</div>
        ))}
      </div>
    </div>
  );
}

export default function SentenceQuiz({ index, setIndex }) {
  const current = SENTENCE_QUIZZES[index];

  if (!current) {
    return (
      <QuizShell index={index} setIndex={setIndex} total={SENTENCE_QUIZZES.length} answer="">
        <QuizIntro title="문장 완성 퀴즈" description="○에 들어갈 음절을 모아 문장을 완성하세요" />
      </QuizShell>
    );
  }

  // 분리 기준은 문제마다 다릅니다. split이 없으면 절반으로 나눕니다.
  const splitAt = current.split ?? Math.ceil(current.lines.length / 2);
  const leftLines = current.lines.slice(0, splitAt);
  const rightLines = current.lines.slice(splitAt);
  const maxRows = Math.max(leftLines.length, rightLines.length);
  const maxLineLength = Math.max(...current.lines.map((line) => line.length));
  const fontSize = maxRows >= 5
    ? `clamp(36px, min(calc((100dvh - 340px) / ${maxRows * 1.45}), ${38 / maxLineLength}vw), 140px)`
    : `clamp(36px, min(${34 / maxRows}vh, ${37 / maxLineLength}vw), 96px)`;

  return (
    <QuizShell index={index} setIndex={setIndex} total={SENTENCE_QUIZZES.length} answer={current.a}>
      <LineCard lines={leftLines} fontSize={fontSize} badge={1} />
      {rightLines.length > 0 && <LineCard lines={rightLines} fontSize={fontSize} badge={2} />}
    </QuizShell>
  );
}
