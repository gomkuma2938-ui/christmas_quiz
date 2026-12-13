// src/App.jsx
import React, { useState, useEffect, useRef } from 'react';
import Peer from 'peerjs';
import { Image as ImageIcon, Type, Gift, Maximize, Minimize, RotateCcw, Smartphone, X, Eye } from 'lucide-react';
import BgmPlayer from './components/BgmPlayer';
import SentenceQuiz from './components/SentenceQuiz';
import ImageQuiz from './components/ImageQuiz';
import PrizeBoard from './components/PrizeBoard';
import MobileRemote from './components/MobileRemote';
import { SENTENCE_QUIZZES, IMAGE_QUIZZES } from './data/quizData';

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const isRemoteParam = params.get('remote') === 'true' || params.has('remote');
  const isScreenParam = params.get('screen') === 'true';

  const isRealMobileDevice = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const shouldShowRemote = !isScreenParam && (isRemoteParam || (isRealMobileDevice && window.innerWidth < 768));

  if (shouldShowRemote) {
    return <MobileRemote />;
  }

  const [activeTab, setActiveTab] = useState('sentence');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(40);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [prizeResetKey, setPrizeResetKey] = useState(0);

  // 배경 그림(1920x1080)에서 배너 아래쪽은 155px 지점입니다.
  // 화면 크기에 따라 그림이 늘어나는 비율을 계산해 카드 위쪽 위치를 맞춥니다.
  const calcCardTop = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const scale = Math.max(vw / 1920, vh / 1080);
    const offsetY = (vh - 1080 * scale) / 2;
    return Math.round(offsetY + 155 * scale + 24);
  };
  const [cardTop, setCardTop] = useState(calcCardTop);
  useEffect(() => {
    const onResize = () => setCardTop(calcCardTop());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const [sentenceIndex, setSentenceIndex] = useState(-1);
  const [imageIndex, setImageIndex] = useState(-1);

  const [openedCards, setOpenedCards] = useState(() => {
    try {
      const saved = localStorage.getItem('christmas_gift_board_state');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [roomPin] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [showRemoteModal, setShowRemoteModal] = useState(true);
  const [isRemoteConnected, setIsRemoteConnected] = useState(false);
  
  const connsRef = useRef([]);
  const peerRef = useRef(null);

  // BGM 상태까지 모바일 리모컨으로 실시간 동기화
  const currentStateRef = useRef({ 
    activeTab, sentenceIndex, imageIndex, openedCards,
    isMuted, volume, isBgmPlaying 
  });

  useEffect(() => {
    currentStateRef.current = { 
      activeTab, sentenceIndex, imageIndex, openedCards,
      isMuted, volume, isBgmPlaying 
    };
    connsRef.current.forEach((conn) => {
      if (conn.open) {
        conn.send({ type: 'SYNC', payload: currentStateRef.current });
      }
    });
  }, [activeTab, sentenceIndex, imageIndex, openedCards, isMuted, volume, isBgmPlaying]);

  useEffect(() => {
    const handlePrizeUpdate = (e) => setOpenedCards(e.detail);
    const handleBgmState = (e) => setIsBgmPlaying(e.detail.isPlaying);

    window.addEventListener('prize-board-updated', handlePrizeUpdate);
    window.addEventListener('bgm-state-changed', handleBgmState);

    return () => {
      window.removeEventListener('prize-board-updated', handlePrizeUpdate);
      window.removeEventListener('bgm-state-changed', handleBgmState);
    };
  }, []);

  // 이미지 퀴즈 그림 15장을 미리 불러와 둡니다.
  useEffect(() => {
    IMAGE_QUIZZES.forEach((q) => { const img = new Image(); img.src = q.image; });
  }, []);

  const bgImageUrl = `${import.meta.env.BASE_URL}images/bg.jpg`;

  useEffect(() => {
    const peer = new Peer(`church-quiz-${roomPin}`, {
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'turn:0.peerjs.com:3478', username: 'peerjs', credential: 'peerjsp' },
          { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
          { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
        ],
      },
    });
    peerRef.current = peer;

    peer.on('connection', (conn) => {
      connsRef.current.push(conn);
      setIsRemoteConnected(true);
      setShowRemoteModal(false);

      conn.on('open', () => {
        conn.send({
          type: 'SYNC',
          payload: currentStateRef.current,
        });
      });

      conn.on('data', (data) => {
        const { action, payload } = data;

        if (action === 'SET_TAB') changeTab(payload);
        if (action === 'SET_INDEX') {
          setActiveTab((tab) => {
            if (tab === 'sentence') setSentenceIndex(payload);
            if (tab === 'image') setImageIndex(payload);
            return tab;
          });
        }
        if (action === 'CLICK_PRIZE') {
          setActiveTab('prizes');
          window.dispatchEvent(new CustomEvent('remote-prize-click', { detail: payload }));
        }
        if (action === 'TOGGLE_ANSWER') window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
        if (action === 'CLOSE_MODAL') window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        if (action === 'RESET_PRIZES') handleResetPrizeBoard();

        // 🎵 리모컨 BGM 조작 신호 수신
        if (action === 'TOGGLE_BGM') window.dispatchEvent(new CustomEvent('remote-bgm-toggle'));
        if (action === 'NEXT_BGM') window.dispatchEvent(new CustomEvent('remote-bgm-next'));
        if (action === 'SET_BGM_VOLUME') setVolume(payload);
        if (action === 'TOGGLE_BGM_MUTE') setIsMuted((prev) => !prev);
      });

      conn.on('close', () => {
        connsRef.current = connsRef.current.filter((c) => c !== conn);
        if (connsRef.current.length === 0) setIsRemoteConnected(false);
      });
    });

    return () => peer.destroy();
  }, [roomPin]);

  // 탭을 옮기면 무조건 0번(퀴즈 이름) 화면부터 보여줍니다.
  const changeTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'sentence') setSentenceIndex(-1);
    if (tab === 'image') setImageIndex(-1);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  const handleResetPrizeBoard = () => {
    try {
      localStorage.removeItem('christmas_gift_board_state');
    } catch (e) {}
    
    setOpenedCards({});
    setPrizeResetKey((prev) => prev + 1);
    window.dispatchEvent(new CustomEvent('prize-board-updated', { detail: {} }));

    connsRef.current.forEach((conn) => {
      if (conn.open) {
        conn.send({
          type: 'SYNC',
          payload: {
            ...currentStateRef.current,
            openedCards: {},
          },
        });
      }
    });
  };

  const remoteUrl = `${window.location.origin}${window.location.pathname}?remote=true`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(remoteUrl)}`;

  return (
    <div
      className="h-dvh overflow-hidden text-gray-800 flex flex-col font-sans bg-cover bg-center bg-no-repeat relative selection:bg-[#cb000b] selection:text-white"
      style={{ backgroundColor: '#FFFFFF', backgroundImage: `url(${bgImageUrl})` }}
    >
      {/* 
        🔥 [버그 해결]: header의 z-30을 제거하여, 
        본문에서 팝업이 뜰 때 상단 바까지 완벽하게 어두운 오버레이 아래로 가려지도록 수정
      */}
      <header className="absolute top-0 left-0 right-0 z-20 w-full px-8 py-4 flex justify-between items-start select-none">
        <div className="flex flex-col items-start gap-2.5">
          <nav className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-sm border border-[#fdc879]">
            <button
              onClick={() => changeTab('sentence')}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === 'sentence' ? 'bg-[#cb000b] text-white shadow-sm' : 'text-gray-600 hover:text-[#cb000b]'
              }`}
            >
              <Type className="w-4 h-4" /> 문장 완성
            </button>
            <button
              onClick={() => changeTab('image')}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === 'image' ? 'bg-[#cb000b] text-white shadow-sm' : 'text-gray-600 hover:text-[#cb000b]'
              }`}
            >
              <ImageIcon className="w-4 h-4" /> 이미지 퀴즈
            </button>
            <button
              onClick={() => changeTab('prizes')}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === 'prizes' ? 'bg-[#076327] text-white shadow-sm' : 'text-gray-600 hover:text-[#076327]'
              }`}
            >
              <Gift className="w-4 h-4" /> 선물 뽑기판
            </button>
          </nav>

          <div className="pl-1 flex items-center gap-2">
            {activeTab === 'sentence' && (
              <span className="bg-[#076327] text-white font-black px-5 py-1.5 rounded-xl text-base shadow-sm inline-block">
                문제 {sentenceIndex + 1} / {SENTENCE_QUIZZES.length}
              </span>
            )}
            {activeTab === 'image' && (
              <span className="bg-[#076327] text-white font-black px-5 py-1.5 rounded-xl text-base shadow-sm inline-block">
                문제 {imageIndex + 1} / {IMAGE_QUIZZES.length}
              </span>
            )}
          {activeTab !== 'prizes' && (activeTab === 'sentence' ? sentenceIndex >= 0 : imageIndex >= 0) && (
            <button
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))}
              className="px-4 py-2 rounded-2xl text-sm font-black shadow-sm border bg-white hover:bg-[#feefde] text-[#cb000b] border-[#fdab23] transition-all flex items-center gap-1.5"
              title="정답 공개 (단축키: A)"
            >
              <Eye className="w-4 h-4" /> 정답
            </button>
          )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRemoteModal(true)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black shadow-sm border transition-all flex items-center gap-1.5 ${
              isRemoteConnected 
                ? 'bg-[#076327] text-white border-[#239b48]' 
                : 'bg-white hover:bg-[#feefde] text-[#cb000b] border-[#fdc879]'
            }`}
            title="스마트폰 무선 리모컨 연결"
          >
            <Smartphone className="w-4 h-4" />
            {isRemoteConnected ? '리모컨 연결됨 🟢' : '📱 모바일 리모컨'}
          </button>

          {activeTab === 'prizes' && (
            <button
              onClick={handleResetPrizeBoard}
              className="p-2.5 bg-white hover:bg-[#feefde] text-[#cb000b] rounded-2xl shadow-sm border border-red-200 transition-all flex items-center justify-center"
              title="뽑기판 초기화"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={toggleFullscreen}
            className="p-2.5 bg-white hover:bg-[#feefde] text-gray-700 rounded-2xl shadow-sm border border-[#fdc879] transition-all flex items-center justify-center"
            title="전체화면"
          >
            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>

          <BgmPlayer 
            isMuted={isMuted} 
            setIsMuted={setIsMuted} 
            volume={volume} 
            setVolume={setVolume}
          />
        </div>
      </header>

      {/* 중앙 메인 송출 뷰 (z-10 제거하여 팝업이 전체 화면을 덮도록 설정) */}
      <main className="relative w-full max-w-[1720px] mx-auto px-6 pb-6 flex-1 min-h-0 flex flex-col items-center" style={{ paddingTop: cardTop }}>
        {activeTab === 'sentence' && <SentenceQuiz index={sentenceIndex} setIndex={setSentenceIndex} />}
        {activeTab === 'image' && <ImageQuiz index={imageIndex} setIndex={setImageIndex} />}
        {activeTab === 'prizes' && <PrizeBoard key={prizeResetKey} />}
      </main>

      {/* PC 리모컨 QR 모달 */}
      {showRemoteModal && (
        <div 
          onClick={() => setShowRemoteModal(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative border-2 border-[#fdab23]"
          >
            <button 
              onClick={() => setShowRemoteModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-2 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-black text-[#cb000b] mb-1">사회자 스마트폰 연결</h3>
            <p className="text-xs text-gray-500 mb-4">폰 카메라로 QR을 찍고 아래 PIN을 입력하세요</p>

            <div className="bg-white p-3 rounded-2xl border border-gray-200 inline-block shadow-sm mb-4">
              <img src={qrCodeUrl} alt="리모컨 QR 코드" className="w-44 h-44 mx-auto" />
            </div>

            <div className="bg-[#fdf4e8] p-3 rounded-xl border border-[#fdc879] mb-3">
              <span className="text-xs text-gray-500 font-bold block mb-1">접속 PIN 번호</span>
              <span className="text-3xl font-black text-[#cb000b] tracking-widest">{roomPin}</span>
            </div>

            <p className="text-[11px] text-[#076327] font-bold">
              {isRemoteConnected ? '🟢 사회자 폰이 연결되었습니다!' : '대기 중... (LTE 데이터로도 접속 가능)'}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
