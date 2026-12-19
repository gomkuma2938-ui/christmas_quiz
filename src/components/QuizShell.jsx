// src/components/QuizShell.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';

// 퀴즈 공통 껍데기: 양옆 화살표, 정답 모달, 키보드 단축키
// index가 -1이면 0번(퀴즈 이름) 화면입니다. 힌트는 없습니다.
export default function QuizShell({ index, setIndex, total, answer, inlineAnswer = false, children }) {
  const [showAnswer, setShowAnswer] = useState(false);
  const isIntro = index < 0;

  const handleNext = useCallback(() => {
    setShowAnswer(false);
    setIndex((prev) => (prev + 1 >= total ? -1 : prev + 1));
  }, [setIndex, total]);

  const handlePrev = useCallback(() => {
    setShowAnswer(false);
    setIndex((prev) => (prev - 1 < -1 ? total - 1 : prev - 1));
  }, [setIndex, total]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowAnswer(false);
      if ((e.key === 'a' || e.key === 'A') && !isIntro) setShowAnswer((prev) => !prev);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') handlePrev();
      if (e.key === 'ArrowRight' || e.key === 'PageDown') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, isIntro]);

  return (
    <div className="w-full h-full flex items-center justify-center gap-5 select-none">
      <button
        onClick={handlePrev}
        className="w-16 h-16 md:w-20 md:h-20 bg-white hover:bg-[#feefde] text-[#cb000b] rounded-full flex items-center justify-center shadow-xl transition-all transform hover:scale-105 active:scale-95 flex-shrink-0 border border-[#fdc879]"
        title="이전 문제 (← 또는 PageUp)"
      >
        <ChevronLeft className="w-10 h-10 md:w-12 md:h-12 stroke-[3]" />
      </button>

      <div key={index} className="quiz-slide relative w-full max-w-[1600px] h-full flex items-stretch justify-center gap-6">
        {typeof children === 'function' ? children(showAnswer) : children}
      </div>
      <style>{`@keyframes quiz-slide { from { opacity: 0; transform: translateX(48px); } to { opacity: 1; transform: translateX(0); } } .quiz-slide { animation: quiz-slide 0.35s ease-out; }`}</style>

      <button
        onClick={handleNext}
        className="w-16 h-16 md:w-20 md:h-20 bg-white hover:bg-[#feefde] text-[#cb000b] rounded-full flex items-center justify-center shadow-xl transition-all transform hover:scale-105 active:scale-95 flex-shrink-0 border border-[#fdc879]"
        title="다음 문제 (→ 또는 PageDown)"
      >
        <ChevronRight className="w-10 h-10 md:w-12 md:h-12 stroke-[3]" />
      </button>

      {showAnswer && !isIntro && !inlineAnswer && (
        <div
          onClick={() => setShowAnswer(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-10 md:p-14 max-w-4xl w-full text-center shadow-2xl relative cursor-default border-2 border-[#cb000b]"
          >
            <button
              onClick={() => setShowAnswer(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-700 p-2 rounded-full transition-all"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="mx-auto mb-4 bg-[#cb000b] rounded-2xl w-16 h-16 flex items-center justify-center text-[#fdc879] shadow-md">
              <Sparkles className="w-10 h-10 stroke-[2.2]" />
            </div>

            <span className="text-sm font-black tracking-widest text-[#cb000b] uppercase bg-[#feefde] px-5 py-1.5 rounded-full border border-[#cb000b]/20">
              CORRECT ANSWER
            </span>

            <div className="mt-6 bg-[#fdf4e8] rounded-3xl p-8 md:p-12 border-2 border-[#fdc879] shadow-inner">
              <p className="text-6xl md:text-8xl lg:text-[110px] font-black text-[#cb000b] drop-shadow-sm break-keep whitespace-pre-line" style={{ lineHeight: 1.35 }}>
                {answer}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 0번 화면: 퀴즈 이름 카드
export function QuizIntro({ title, description }) {
  return (
    <div className="w-full max-w-[1500px] bg-white/95 backdrop-blur-md rounded-3xl px-8 py-6 md:px-10 shadow-2xl border border-[#fdc879] flex flex-col justify-center items-center text-center overflow-hidden">
      <h2 className="font-black text-[#cb000b] break-keep" style={{ fontSize: 'clamp(40px, min(11vh, 6.5vw), 120px)', lineHeight: 1.25 }}>
        {title}
      </h2>
      {description && (
        <p className="mt-6 font-bold text-gray-600 break-keep" style={{ fontSize: 'clamp(20px, min(4vh, 2.3vw), 42px)', lineHeight: 1.4 }}>
          {description}
        </p>
      )}
    </div>
  );
}
