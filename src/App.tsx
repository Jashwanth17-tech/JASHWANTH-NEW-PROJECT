import React, { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 60;

const TRACKS = [
  { id: 1, title: "SYS.REQ.01", artist: "UNKNOWN_ENTITY", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", color: "text-[#00FFFF]", border: "border-[#00FFFF]", bg: "bg-[#00FFFF]" },
  { id: 2, title: "MEM.LEAK.02", artist: "CORRUPT_SECTOR", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", color: "text-[#FF00FF]", border: "border-[#FF00FF]", bg: "bg-[#FF00FF]" },
  { id: 3, title: "VOID.NULL", artist: "0x000000", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", color: "text-white", border: "border-white", bg: "bg-white" }
];

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlayingMusic) {
        audioRef.current.play().catch(e => console.error("ERR_AUDIO:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlayingMusic, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  const togglePlayMusic = () => setIsPlayingMusic(!isPlayingMusic);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  const toggleMute = () => setIsMuted(!isMuted);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameStarted || gameOver) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': if (direction.y !== 1) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': case 's': case 'S': if (direction.y !== -1) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': case 'a': case 'A': if (direction.x !== 1) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': case 'd': case 'D': if (direction.x !== -1) setDirection({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameStarted, gameOver]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true); return prevSnake;
        }
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true); return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 1;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    };
    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [direction, food, gameStarted, gameOver, generateFood, highScore]);

  return (
    <div className="min-h-screen bg-black text-[#00FFFF] font-tech flex flex-col items-center justify-center p-4 relative selection:bg-[#FF00FF] selection:text-black">
      <div className="scanlines" />
      <div className="static-noise" />
      
      <header className="mb-8 text-center z-10 screen-tear">
        <h1 className="text-4xl md:text-6xl font-pixel tracking-tighter uppercase flex items-center justify-center gap-4">
          <span className="text-[#00FFFF] drop-shadow-[4px_4px_0_#FF00FF]" data-text="NEON">NEON</span>
          <span className="text-[#FF00FF] drop-shadow-[-4px_-4px_0_#00FFFF]" data-text="SNAKE">SNAKE</span>
        </h1>
        <p className="text-white mt-4 font-tech text-sm tracking-[0.3em] uppercase border-y border-white py-1">TERMINAL_ACTIVE // V.1.0.4</p>
      </header>

      <div className="flex flex-col xl:flex-row gap-12 items-center xl:items-start z-10 w-full max-w-6xl justify-center">
        
        {/* Game Container */}
        <div className="flex flex-col items-center">
          {/* Score Board */}
          <div className="flex gap-12 mb-6 w-full justify-between border-b-2 border-[#00FFFF] pb-2">
            <div className="flex flex-col">
              <span className="text-[#FF00FF] text-xs uppercase tracking-widest mb-1 font-tech">DATA_YIELD</span>
              <span data-text={score.toString().padStart(4, '0')} className={`text-5xl font-digital glitch-text ${currentTrack.color}`}>
                {score.toString().padStart(4, '0')}
              </span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[#FF00FF] text-xs uppercase tracking-widest mb-1 font-tech">MAX_YIELD</span>
              <span data-text={highScore.toString().padStart(4, '0')} className="text-5xl font-digital glitch-text text-white">
                {highScore.toString().padStart(4, '0')}
              </span>
            </div>
          </div>

          {/* Game Board */}
          <div className={`relative bg-black border-4 ${currentTrack.border} p-1 shadow-[0_0_20px_currentColor] screen-tear`}>
            <div 
              className="relative bg-black overflow-hidden"
              style={{ 
                width: GRID_SIZE * CELL_SIZE, 
                height: GRID_SIZE * CELL_SIZE,
                backgroundImage: 'linear-gradient(rgba(0,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`
              }}
            >
              {!gameStarted && !gameOver && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
                  <button 
                    onClick={resetGame}
                    className={`px-4 py-2 font-pixel uppercase text-xs border-2 ${currentTrack.border} ${currentTrack.color} hover:bg-[#00FFFF] hover:text-black transition-none`}
                  >
                    [ EXECUTE_SEQUENCE ]
                  </button>
                </div>
              )}

              {gameOver && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20">
                  <h2 className="text-2xl font-pixel text-[#FF00FF] mb-4 glitch-text" data-text="CRITICAL_ERROR">CRITICAL_ERROR</h2>
                  <p className="text-white font-tech mb-8 text-lg">DATA_LOST: {score}</p>
                  <button 
                    onClick={resetGame}
                    className={`px-4 py-2 font-pixel uppercase text-xs border-2 ${currentTrack.border} ${currentTrack.color} hover:bg-[#FF00FF] hover:text-black transition-none`}
                  >
                    [ REBOOT_SYSTEM ]
                  </button>
                </div>
              )}

              {/* Snake */}
              {snake.map((segment, index) => {
                const isHead = index === 0;
                return (
                  <div
                    key={`${segment.x}-${segment.y}-${index}`}
                    className={`absolute transition-none ${isHead ? 'bg-[#FF00FF]' : 'bg-[#00FFFF]'} ${isHead ? 'z-10' : 'z-0'}`}
                    style={{
                      left: segment.x * CELL_SIZE,
                      top: segment.y * CELL_SIZE,
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      border: '1px solid black'
                    }}
                  />
                );
              })}

              {/* Food */}
              <div
                className="absolute bg-white animate-pulse"
                style={{
                  left: food.x * CELL_SIZE,
                  top: food.y * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  border: '1px solid #FF00FF'
                }}
              />
            </div>
          </div>
          
          <div className="mt-4 text-[#FF00FF] font-tech text-xs tracking-widest uppercase">
            INPUT_REQUIRED: [W][A][S][D]
          </div>
        </div>

        {/* Music Player */}
        <div className={`w-full max-w-sm bg-black border-4 ${currentTrack.border} p-6 relative overflow-hidden screen-tear`}>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6 border-b-2 border-[#00FFFF] pb-2">
              <div className="flex items-center gap-2 text-white font-tech text-xs uppercase tracking-widest">
                <span className={isPlayingMusic ? 'animate-pulse text-[#FF00FF]' : ''}>&gt;_</span>
                <span>AUDIO_STREAM</span>
              </div>
              <div className={`text-xs font-tech px-2 py-1 border ${currentTrack.border} ${currentTrack.color} bg-black`}>
                SEC_0{currentTrackIndex + 1}
              </div>
            </div>

            {/* Visualizer Mock */}
            <div className="h-20 w-full bg-black mb-6 border-2 border-[#FF00FF] flex items-end justify-center gap-1 p-1 overflow-hidden">
              {Array.from({ length: 16 }).map((_, i) => {
                const height = isPlayingMusic ? 10 + Math.random() * 90 : 5;
                return (
                  <div 
                    key={i} 
                    className={`w-full transition-none ${currentTrack.bg}`}
                    style={{ 
                      height: `${height}%`,
                      opacity: isPlayingMusic ? 1 : 0.3
                    }}
                  />
                )
              })}
            </div>

            <div className="text-left mb-8 border-l-4 border-[#FF00FF] pl-4">
              <h3 className={`text-xl font-pixel mb-2 truncate ${currentTrack.color} glitch-text`} data-text={currentTrack.title}>
                {currentTrack.title}
              </h3>
              <p className="text-white text-sm font-tech truncate tracking-widest">
                SRC: {currentTrack.artist}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 font-pixel text-sm">
              <button onClick={prevTrack} className="text-[#00FFFF] hover:text-[#FF00FF] hover:bg-[#00FFFF] p-2 border-2 border-transparent hover:border-[#FF00FF]">
                [ &lt;&lt; ]
              </button>
              
              <button onClick={togglePlayMusic} className={`p-4 border-4 ${currentTrack.border} ${currentTrack.color} hover:bg-[#FF00FF] hover:text-black hover:border-white`}>
                {isPlayingMusic ? '[ || ]' : '[ &gt; ]'}
              </button>
              
              <button onClick={nextTrack} className="text-[#00FFFF] hover:text-[#FF00FF] hover:bg-[#00FFFF] p-2 border-2 border-transparent hover:border-[#FF00FF]">
                [ &gt;&gt; ]
              </button>
            </div>

            <div className="mt-8 flex items-center justify-between border-t-2 border-[#00FFFF] pt-4">
              <button onClick={toggleMute} className="text-[#FF00FF] hover:text-white font-tech text-xs uppercase tracking-widest">
                {isMuted ? 'ERR: MUTED' : 'VOL: ACTIVE'}
              </button>
              
              <div className="flex gap-2">
                {TRACKS.map((_, idx) => (
                  <div key={idx} className={`w-3 h-3 border border-white ${idx === currentTrackIndex ? currentTrack.bg : 'bg-black'}`} />
                ))}
              </div>
            </div>
          </div>
          
          <audio ref={audioRef} src={currentTrack.url} onEnded={nextTrack} loop={false} />
        </div>

      </div>
    </div>
  );
}
