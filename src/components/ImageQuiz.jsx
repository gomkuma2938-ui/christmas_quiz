// src/components/ImageQuiz.jsx
import React, { useState, useEffect } from 'react';
import QuizShell, { QuizIntro } from './QuizShell';
import { IMAGE_QUIZZES } from '../data/quizData';

export default function ImageQuiz({ index, setIndex }) {
  const [imgError, setImgError] = useState(false);
  const current = IMAGE_QUIZZES[index];

  useEffect(() => {
    setImgError(false);
  }, [index]);

  if (!current) {
    return (
      <QuizShell index={index} setIndex={setIndex} total={IMAGE_QUIZZES.length} answer="">
        <QuizIntro title="이미지 퀴즈" description="그림을 보고 정답을 맞혀보세요" />
      </QuizShell>
    );
  }

  return (
    <QuizShell index={index} setIndex={setIndex} total={IMAGE_QUIZZES.length} answer={current.a}>
      <div className="w-full max-w-[1500px] bg-white/95 backdrop-blur-md rounded-3xl px-8 py-6 md:px-10 shadow-2xl border border-[#fdc879] flex flex-col justify-center items-center text-center overflow-hidden">
        {imgError ? (
          <p className="text-4xl md:text-5xl font-black text-[#cb000b] break-keep" style={{ lineHeight: 1.35 }}>
            이미지를 찾을 수 없어요
            <span className="block mt-4 text-2xl md:text-3xl text-gray-500">public/images 폴더에 이미지를 넣어주세요</span>
          </p>
        ) : (
          <img
            key={current.image}
            src={current.image}
            alt={`이미지 퀴즈 ${current.id}`}
            className="w-full h-full object-contain"
            onError={() => setImgError(true)}
          />
        )}
      </div>
    </QuizShell>
  );
}
