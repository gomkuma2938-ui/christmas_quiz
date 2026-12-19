// src/components/SentenceQuiz.jsx
import React from 'react';
import QuizShell, { QuizIntro } from './QuizShell';
import { SENTENCE_QUIZZES } from '../data/quizData';

// ○ 부분만 색으로 강조하고, 정답 공개 시 ○ 자리에 정답 음절을 빨간 글자로 보여줍니다.
function renderLine(line, answerChars, showAnswer) {
  return line.split('○').map((part, i, arr) => (
    <React.Fragment key={i}>
      {part}
      {i < arr.length - 1 && (
        <span key={showAnswer ? 'answer' : 'circle'} className="text-[#cb000b]">
          {showAnswer ? answerChars[i] : '○'}
        </span>
      )}
    </React.Fragment>
  ));
}

function LineCard({ lines, lineAnswers, showAnswer, fontSize, badge }) {
  return (
    <div className="relative flex-1 bg-white/95 backdrop-blur-md rounded-3xl px-6 py-6 border border-[#fdc879] flex flex-col justify-center items-center text-center overflow-hidden">
      <span className="absolute top-6 left-7 w-14 h-14 text-3xl lg:w-20 lg:h-20 lg:text-5xl rounded-full bg-[#cb000b] text-white font-black flex items-center justify-center shadow-md">{badge}</span>
      <div className="font-black text-gray-800 break-keep" style={{ fontSize, lineHeight: showAnswer ? 1.28 : 1.45 }}>
        {lines.map((line, i) => (
          <div key={i} className="whitespace-nowrap">{renderLine(line, lineAnswers[i], showAnswer)}</div>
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
  const fontSize = `clamp(28px, min(8.5vh, calc((100dvh - 340px) / 7.25), calc((100vw - 340px) / 18)), 96px)`;

  // 정답 문장의 음절을 ○ 순서대로 각 줄에 나눠 둡니다.
  const syllables = current.a.replace(/\s/g, '').split('');
  let syllableIndex = 0;
  const lineAnswers = current.lines.map((line) => {
    const count = line.split('○').length - 1;
    const chars = syllables.slice(syllableIndex, syllableIndex + count);
    syllableIndex += count;
    return chars;
  });

  return (
    <QuizShell index={index} setIndex={setIndex} total={SENTENCE_QUIZZES.length} answer={current.a} inlineAnswer>
      {(showAnswer) => (
        <div className="flex h-full w-full flex-col gap-6">
          {showAnswer && (
            <div className="answer-card h-[150px] w-full shrink-0 rounded-3xl border-2 border-[#cb000b] bg-white p-4 text-center">
              <div className="flex h-full w-full items-center justify-center rounded-2xl border-2 border-[#fdc879] bg-[#fdf4e8] px-10 shadow-inner">
                <span className="block translate-y-[0.04em] whitespace-nowrap font-black text-[#cb000b]" style={{ fontSize: 'clamp(52px, min(9vh, 6vw), 110px)', lineHeight: 1 }}>
                  {current.a}
                </span>
              </div>
            </div>
          )}
          <div className="flex min-h-0 w-full flex-1 items-stretch justify-center gap-6">
            <LineCard lines={leftLines} lineAnswers={lineAnswers.slice(0, splitAt)} showAnswer={showAnswer} fontSize={fontSize} badge={1} />
            {rightLines.length > 0 && (
              <LineCard lines={rightLines} lineAnswers={lineAnswers.slice(splitAt)} showAnswer={showAnswer} fontSize={fontSize} badge={2} />
            )}
          </div>
          <style>{`@keyframes answer-card-in { from { opacity: 0; transform: translateY(28px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } } .answer-card { animation: answer-card-in 0.35s ease-out; }`}</style>
        </div>
      )}
    </QuizShell>
  );
}
