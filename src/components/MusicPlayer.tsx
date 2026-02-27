import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music, Disc, Activity, Radio } from 'lucide-react';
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
    title: "THE_GRID",
    artist: "DAFT_PUNK",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/tron1/400/400",
    color: "tron-blue"
  },
  {
    id: 2,
    title: "LIGHT_CYCLE",
    artist: "MORODER_BOT",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/tron2/400/400",
    color: "tron-orange"
  },
  {
    id: 3,
    title: "RECOGNIZER",
    artist: "WENDY_SYNTH",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/tron3/400/400",
    color: "tron-red"
  }
];

interface MusicPlayerProps {
  forcePlay?: number;
}

export default function MusicPlayer({ forcePlay }: MusicPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (forcePlay && forcePlay > 0) {
      setIsPlaying(true);
    }
  }, [forcePlay]);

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
    <div className="w-full bg-black/40 border border-tron-blue/30 p-8 backdrop-blur-xl relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-tron-blue" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-tron-blue" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-tron-blue" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-tron-blue" />
      
      <div className="flex flex-col gap-8">
        {/* Album Art & Info */}
        <div className="flex items-center gap-8">
          <div className="relative">
            <div className="w-24 h-24 border border-tron-blue/50 bg-black overflow-hidden relative group-hover:border-tron-blue transition-colors">
              <img
                src={currentTrack.cover}
                alt={currentTrack.title}
                className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity"
                referrerPolicy="no-referrer"
              />
              {isPlaying && (
                <motion.div 
                  animate={{ opacity: [0.2, 0.5, 0.2] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="absolute inset-0 bg-tron-blue/10"
                />
              )}
            </div>
            <div className="absolute -top-1 -left-1 w-3 h-3 bg-tron-blue shadow-[0_0_10px_#00e5ff]" />
          </div>

          <div className="flex flex-col justify-center overflow-hidden">
            <motion.h3 
              key={currentTrack.title}
              className="text-xl font-bold text-tron-blue truncate uppercase tracking-[0.2em] tron-text-glow"
            >
              {currentTrack.title}
            </motion.h3>
            <div className="flex items-center gap-2 mt-2">
              <Radio className="w-3 h-3 text-tron-blue/40" />
              <p className="text-tron-blue/40 font-mono text-[10px] uppercase tracking-[0.3em] truncate">{currentTrack.artist}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex flex-col gap-4">
          <div className="h-2 w-full bg-tron-blue/5 border border-tron-blue/20 relative">
            <motion.div
              className="h-full bg-tron-blue shadow-[0_0_15px_#00e5ff]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-tron-blue/30 uppercase tracking-[0.3em]">
            <span>ELAPSED: {formatTime(audioRef.current?.currentTime || 0)}</span>
            <span>REMAINING: {formatTime(duration - (audioRef.current?.currentTime || 0))}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-12">
          <button onClick={prevTrack} className="text-tron-blue/40 hover:text-tron-blue transition-all hover:scale-110 active:scale-90">
            <SkipBack className="w-6 h-6" />
          </button>
          
          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full border-2 border-tron-blue flex items-center justify-center text-tron-blue hover:bg-tron-blue hover:text-black transition-all shadow-[0_0_20px_rgba(0,229,255,0.2)] hover:shadow-[0_0_30px_rgba(0,229,255,0.4)]"
          >
            {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
          </button>

          <button onClick={nextTrack} className="text-tron-blue/40 hover:text-tron-blue transition-all hover:scale-110 active:scale-90">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>

        {/* Visualizer Mock */}
        <div className="flex items-end justify-center gap-2 h-12 border-t border-tron-blue/10 pt-6">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                height: isPlaying ? [4, Math.random() * 24 + 4, 4] : 4,
                opacity: isPlaying ? [0.3, 0.8, 0.3] : 0.2
              }}
              transition={{
                duration: 0.4 + Math.random() * 0.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="w-2 bg-tron-blue"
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
