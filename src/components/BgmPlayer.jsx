// src/components/BgmPlayer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music, SkipForward } from 'lucide-react';

export default function BgmPlayer({ isMuted, setIsMuted, volume, setVolume }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const audioRef = useRef(null);
  

  const playlist = [
    'audio/bgm1.mp3',
    'audio/bgm2.mp3',
    'audio/bgm3.mp3',
    'audio/bgm4.mp3',
    'audio/bgm5.mp3',
    'audio/bgm6.mp3',
  ];

  // 오디오 인스턴스 초기화
  useEffect(() => {
    if (!playlist[currentTrackIndex]) return;
    
    const audio = new Audio(playlist[currentTrackIndex]);
    audio.volume = isMuted ? 0 : volume / 100;
    audioRef.current = audio;

    const handleEnded = () => {
      setCurrentTrackIndex((prevIndex) => (prevIndex + 1) % playlist.length);
    };

    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('ended', handleEnded);
      audioRef.current = null;
    };
  }, [currentTrackIndex]);

  // 다음 곡 미리 불러오기 (곡 사이 끊김 방지)
  useEffect(() => {
    const next = new Audio();
    next.preload = 'auto';
    next.src = playlist[(currentTrackIndex + 1) % playlist.length];
  }, [currentTrackIndex]);

  // 트랙 변경 시 자동 재생
  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
      audioRef.current.play().catch(() => {});
    }
  }, [currentTrackIndex]);

  // 볼륨 실시간 변경
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  // BGM 재생/정지 상태 변경 시 전체 앱으로 상태 알림
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('bgm-state-changed', { detail: { isPlaying } }));
  }, [isPlaying]);

  // 📡 사회자 폰 리모컨에서 원격으로 BGM 켜고 끄기 / 다음 곡 넘기기 수신
  useEffect(() => {
    const handleRemoteToggle = () => toggleBgm();
    const handleRemoteNext = () => handleNextTrack();

    window.addEventListener('remote-bgm-toggle', handleRemoteToggle);
    window.addEventListener('remote-bgm-next', handleRemoteNext);

    return () => {
      window.removeEventListener('remote-bgm-toggle', handleRemoteToggle);
      window.removeEventListener('remote-bgm-next', handleRemoteNext);
    };
  }, [isPlaying, currentTrackIndex, isMuted, volume]);

  const toggleBgm = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn("재생 실패", err);
      });
    }
  };

  const handleNextTrack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setCurrentTrackIndex((prevIndex) => (prevIndex + 1) % playlist.length);
  };


  return (
    <div className="flex items-center gap-2.5 bg-white/95 border border-[#fdc879] px-4 py-2 rounded-2xl shadow-sm text-gray-800">
      <button 
        onClick={toggleBgm}
        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
          isPlaying ? 'bg-[#076327] text-white animate-pulse' : 'bg-[#cb000b] hover:bg-[#fa4134] text-white'
        }`}
      >
        <Music className="w-4 h-4" />
        {isPlaying ? `BGM (${currentTrackIndex + 1}/6)` : 'BGM 재생 ▶'}
      </button>

      <button 
        onClick={handleNextTrack}
        className="p-1.5 hover:bg-[#feefde] rounded-lg text-[#076327] transition-colors"
        title="다음 BGM으로 넘기기"
      >
        <SkipForward className="w-4 h-4" />
      </button>

      <button 
        onClick={() => setIsMuted(!isMuted)}
        className="p-1 hover:bg-[#feefde] rounded-lg text-[#cb000b] transition-colors"
      >
        {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-[#cb000b]" />}
      </button>

      <input 
        type="range" 
        min="0" 
        max="100" 
        value={isMuted ? 0 : volume}
        onChange={(e) => {
          setVolume(Number(e.target.value));
          if (isMuted) setIsMuted(false);
        }}
        className="w-20 md:w-24 accent-[#cb000b] h-2 bg-red-100 rounded-lg cursor-pointer"
      />
      <span className="text-xs font-bold w-7 text-[#cb000b]">{isMuted ? '0%' : `${volume}%`}</span>
    </div>
  );
}
