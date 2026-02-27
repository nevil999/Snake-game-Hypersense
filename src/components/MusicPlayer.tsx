import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music, Disc, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
  color: string;
}

const TRACKS: Track[] = [
  {
    id: 1,
    title: "NEURAL_DRIFT",
    artist: "CORE_DUMP",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/400/400",
    color: "glitch-cyan"
  },
  {
    id: 2,
    title: "DATA_BLEED",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/400/400",
    color: "glitch-magenta"
  },
  {
    id: 3,
    title: "STATIC_VOID",
    artist: "STACK_OVERFLOW",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/400/400",
    color: "glitch-green"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(err => console.error("Audio play failed:", err));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration;
      setProgress((current / total) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full bg-black border-2 border-glitch-magenta p-6 shadow-[6px_6px_0px_rgba(255,0,255,0.2)] relative overflow-hidden">
      <div className="absolute top-0 right-0 p-2">
        <Activity className="w-4 h-4 text-glitch-magenta/40 animate-pulse" />
      </div>
      
      <div className="flex flex-col gap-8">
        {/* Album Art & Info */}
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 border-2 border-glitch-cyan bg-zinc-900 overflow-hidden relative">
              <img
                src={currentTrack.cover}
                alt={currentTrack.title}
                className="w-full h-full object-cover grayscale contrast-150 opacity-60"
                referrerPolicy="no-referrer"
              />
              {isPlaying && (
                <motion.div 
                  animate={{ top: ["0%", "100%", "0%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 w-full h-0.5 bg-glitch-cyan shadow-[0_0_10px_#00ffff] z-10"
                />
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-glitch-magenta" />
          </div>

          <div className="flex flex-col justify-center overflow-hidden">
            <motion.h3 
              key={currentTrack.title}
              className="text-lg font-pixel text-glitch-cyan truncate uppercase tracking-tighter glitch-text"
              data-text={currentTrack.title}
            >
              {currentTrack.title}
            </motion.h3>
            <p className="text-glitch-magenta/60 font-mono text-[10px] uppercase tracking-[0.2em] truncate mt-1">{currentTrack.artist}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex flex-col gap-3">
          <div className="h-4 w-full bg-zinc-900 border border-glitch-cyan/30 relative overflow-hidden">
            <motion.div
              className="h-full bg-glitch-cyan"
              style={{ width: `${progress}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-[8px] font-mono text-white mix-blend-difference uppercase tracking-widest">
                STREAMING_DATA... {Math.round(progress)}%
              </span>
            </div>
          </div>
          <div className="flex justify-between text-[10px] font-mono text-glitch-cyan/40 uppercase tracking-widest">
            <span>T_MINUS: {formatTime(audioRef.current?.currentTime || 0)}</span>
            <span>TOTAL_LEN: {formatTime(duration || 0)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between px-4">
          <button onClick={prevTrack} className="text-glitch-cyan hover:text-glitch-magenta transition-colors">
            <SkipBack className="w-5 h-5" />
          </button>
          
          <button
            onClick={togglePlay}
            className="w-16 h-10 bg-glitch-cyan text-black flex items-center justify-center border-2 border-black shadow-[4px_4px_0px_var(--color-glitch-magenta)] hover:bg-white transition-all active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black" />}
          </button>

          <button onClick={nextTrack} className="text-glitch-cyan hover:text-glitch-magenta transition-colors">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Visualizer Mock */}
        <div className="flex items-end justify-center gap-1 h-10 border-t border-glitch-cyan/10 pt-4">
          {[...Array(16)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                height: isPlaying ? [2, Math.random() * 20 + 2, 2] : 2,
                backgroundColor: isPlaying ? (Math.random() > 0.8 ? "#ff00ff" : "#00ffff") : "#18181b"
              }}
              transition={{
                duration: 0.3 + Math.random() * 0.3,
                repeat: Infinity,
                ease: "steps(4)",
              }}
              className="w-1.5 bg-zinc-900"
            />
          ))}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={nextTrack}
      />
    </div>
  );
}
