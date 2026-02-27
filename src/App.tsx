import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Music, Gamepad2, Zap, Github, Twitter, Terminal, Cpu, Activity, ShieldCheck } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [gameScore, setGameScore] = useState(0);
  const [musicSignal, setMusicSignal] = useState(0);

  return (
    <div className="min-h-screen bg-[#00050a] text-tron-blue flex flex-col selection:bg-tron-blue selection:text-black">
      {/* Tron Grid Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 grid-background opacity-20" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 perspective-grid">
          <div className="absolute inset-0 grid-floor opacity-40" />
        </div>
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-tron-blue/20 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="absolute -inset-2 bg-tron-blue/20 blur-md rounded-full animate-pulse" />
              <div className="w-14 h-14 bg-black border border-tron-blue flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.3)]">
                <Cpu className="w-8 h-8 text-tron-blue" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-[0.4em] text-tron-blue tron-text-glow">
                GRID_RUNNER
              </h1>
              <div className="flex items-center gap-3 text-[10px] font-mono text-tron-blue/40 uppercase tracking-[0.2em]">
                <ShieldCheck className="w-3 h-3" />
                <span>ENCOM_OS_v2.1.0</span>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-12 text-xs font-bold uppercase tracking-[0.3em] text-tron-blue/60">
            <a href="#" className="hover:text-tron-blue hover:tron-text-glow transition-all">/PROGRAMS</a>
            <a href="#" className="hover:text-tron-blue hover:tron-text-glow transition-all">/IO_STREAM</a>
            <a href="#" className="hover:text-tron-blue hover:tron-text-glow transition-all">/SECURITY</a>
          </nav>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-mono text-tron-blue/30 uppercase tracking-widest">USER_ID</p>
              <p className="text-xs font-mono text-tron-blue">FLYNN_K</p>
            </div>
            <div className="w-10 h-10 rounded-full border border-tron-blue/30 flex items-center justify-center">
              <Terminal className="w-5 h-5 text-tron-blue/60" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
        
        {/* Left Column: Music Player & Stats */}
        <div className="lg:col-span-4 flex flex-col gap-12 order-2 lg:order-1">
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 text-tron-blue/60 border-l-2 border-tron-blue pl-4">
              <Music className="w-5 h-5" />
              <span className="text-sm font-bold uppercase tracking-[0.2em]">SONIC_SYNTHESIZER</span>
            </div>
            <MusicPlayer forcePlay={musicSignal} />
          </section>

          <section className="bg-black/60 border border-tron-blue/20 p-8 relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-24 h-24 bg-tron-blue/5 -rotate-45 translate-x-12 -translate-y-12" />
            <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-tron-blue/40 mb-8">GRID_METRICS</h3>
            <div className="flex flex-col gap-8">
              <div className="relative">
                <span className="block text-[10px] text-tron-blue/30 uppercase font-mono mb-2 tracking-widest">CURRENT_YIELD</span>
                <span className="text-5xl font-mono font-bold text-tron-blue tracking-tighter tron-text-glow">{gameScore.toString().padStart(6, '0')}</span>
                <div className="absolute -left-4 top-0 bottom-0 w-1 bg-tron-blue shadow-[0_0_10px_#00e5ff]" />
              </div>
              <div className="relative">
                <span className="block text-[10px] text-tron-orange/30 uppercase font-mono mb-2 tracking-widest">GRID_POSITION</span>
                <span className="text-5xl font-mono font-bold text-tron-orange tracking-tighter">#000012</span>
                <div className="absolute -left-4 top-0 bottom-0 w-1 bg-tron-orange shadow-[0_0_10px_#ff8c00]" />
              </div>
            </div>
            <div className="mt-10 pt-8 border-t border-tron-blue/10">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="w-4 h-4 text-tron-blue/40" />
                <span className="text-[10px] font-mono text-tron-blue/40 uppercase tracking-widest">SYSTEM_LOAD: 12.4%</span>
              </div>
              <div className="w-full h-1 bg-tron-blue/5 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="w-1/3 h-full bg-tron-blue/40" 
                />
              </div>
            </div>
          </section>
        </div>

        {/* Center Column: Snake Game */}
        <div className="lg:col-span-8 flex flex-col gap-8 order-1 lg:order-2">
          <section className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-tron-blue">
                <Gamepad2 className="w-6 h-6" />
                <span className="text-sm font-bold uppercase tracking-[0.3em]">LIGHT_CYCLE_SIMULATOR</span>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-mono text-tron-blue/40 uppercase tracking-widest">GRID_STABILITY</span>
                  <div className="flex gap-1 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className={`w-3 h-1 ${i < 4 ? 'bg-tron-blue' : 'bg-tron-blue/20'}`} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-4 border border-tron-blue/10 pointer-events-none group-hover:border-tron-blue/30 transition-colors" />
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-tron-blue/40" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-tron-blue/40" />
              <SnakeGame onScoreChange={setGameScore} onGameStart={() => setMusicSignal(Date.now())} />
            </div>
          </section>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-tron-blue/10 py-12 bg-black/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-mono text-tron-blue/30 uppercase tracking-[0.4em]">
              &copy; 1982 ENCOM_CORPORATION // MASTER_CONTROL_PROGRAM
            </p>
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-tron-blue animate-pulse" />
              <span className="text-[10px] font-mono text-tron-blue/20 uppercase tracking-widest">SECURE_LINE_ESTABLISHED</span>
            </div>
          </div>
          <div className="flex gap-12 text-xs font-bold uppercase tracking-[0.3em] text-tron-blue/40">
            <a href="#" className="hover:text-tron-blue transition-colors">/PROTOCOL</a>
            <a href="#" className="hover:text-tron-blue transition-colors">/ARCHIVE</a>
            <a href="#" className="hover:text-tron-blue transition-colors">/CONTACT</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
