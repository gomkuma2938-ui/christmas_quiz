// src/components/ImageQuiz.jsx
import React, { useState, useEffect } from 'react';
import QuizShell from './QuizShell';
import { IMAGE_QUIZZES } from '../data/quizData';

export default function ImageQuiz({ index, setIndex }) {
  const [imgError, setImgError] = useState(false);
  const current = IMAGE_QUIZZES[index];

  useEffect(() => {
    setImgError(false);
  }, [index]);

  return (
    <QuizShell index={index} setIndex={setIndex} total={IMAGE_QUIZZES.length} answer={current.a}>
      {imgError ? (
        <div className="flex-1 w-full flex items-center justify-center px-8">
          <p className="text-4xl md:text-5xl font-black text-[#cb000b] break-keep" style={{ lineHeight: 1.35 }}>
            이미지를 찾을 수 없어요
            <span className="block mt-4 text-2xl md:text-3xl text-gray-500">public/images 폴더에 quiz_01.jpg를 넣어주세요</span>
          </p>
        </div>
      ) : (
        <img
          key={current.image}
          src={current.image}
          alt={`이미지 퀴즈 ${current.id}`}
          className="w-full h-full object-contain"
          onError={() => setImgError(true)}
        />
      )}
    </QuizShell>
  );
}
