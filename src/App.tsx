import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Music, Gamepad2, Zap, Github, Twitter, Terminal, Cpu, Activity } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [gameScore, setGameScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-glitch-cyan flex flex-col selection:bg-glitch-magenta selection:text-black crt-flicker">
      {/* Glitch Overlays */}
      <div className="fixed inset-0 pointer-events-none z-[100]">
        <div className="absolute inset-0 static-noise" />
        <div className="scanline" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b-2 border-glitch-cyan/30 bg-black/80">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-glitch-magenta flex items-center justify-center border-2 border-glitch-cyan shadow-[4px_4px_0px_var(--color-glitch-cyan)]">
              <Cpu className="w-7 h-7 text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter uppercase glitch-text" data-text="SYSTEM_RHYTHM">
                SYSTEM_RHYTHM
              </h1>
              <div className="flex items-center gap-2 text-[10px] font-mono text-glitch-magenta uppercase tracking-[0.2em]">
                <Activity className="w-3 h-3" />
                <span>KERNEL_VERSION: 0.9.4-BETA</span>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-10 text-xs font-pixel uppercase tracking-widest text-glitch-cyan/60">
            <a href="#" className="hover:text-glitch-magenta hover:line-through transition-all">/ARCADE</a>
            <a href="#" className="hover:text-glitch-magenta hover:line-through transition-all">/DATA_STREAM</a>
            <a href="#" className="hover:text-glitch-magenta hover:line-through transition-all">/LOGS</a>
          </nav>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-mono text-glitch-magenta uppercase">USER_AUTH</p>
              <p className="text-xs font-mono text-glitch-cyan">NMALANA@CMU.EDU</p>
            </div>
            <Terminal className="w-6 h-6 text-glitch-magenta animate-pulse" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
        
        {/* Left Column: Music Player & Stats */}
        <div className="lg:col-span-4 flex flex-col gap-12 order-2 lg:order-1">
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 text-glitch-magenta border-b border-glitch-magenta/30 pb-2">
              <Music className="w-5 h-5" />
              <span className="text-sm font-pixel uppercase tracking-tighter">AUDIO_PROCESSOR</span>
            </div>
            <MusicPlayer />
          </section>

          <section className="bg-black border-2 border-glitch-cyan/50 p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-glitch-cyan/20 animate-pulse" />
            <h3 className="text-xs font-pixel uppercase tracking-widest text-glitch-magenta mb-6">RUNTIME_METRICS</h3>
            <div className="flex flex-col gap-6">
              <div className="border-l-4 border-glitch-cyan pl-4 py-2 bg-glitch-cyan/5">
                <span className="block text-[10px] text-glitch-cyan/60 uppercase font-mono mb-1">SCORE_BUFFER</span>
                <span className="text-4xl font-mono font-black text-glitch-cyan tracking-tighter">{gameScore.toString().padStart(6, '0')}</span>
              </div>
              <div className="border-l-4 border-glitch-magenta pl-4 py-2 bg-glitch-magenta/5">
                <span className="block text-[10px] text-glitch-magenta/60 uppercase font-mono mb-1">GLOBAL_RANKING</span>
                <span className="text-4xl font-mono font-black text-glitch-magenta tracking-tighter">#000012</span>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-glitch-cyan/20">
              <p className="text-[10px] font-mono text-glitch-cyan/40 leading-relaxed">
                STATUS: OPTIMIZING_NEURAL_PATHWAYS...<br />
                LATENCY: 14ms<br />
                PACKET_LOSS: 0.00%
              </p>
            </div>
          </section>
        </div>

        {/* Center Column: Snake Game */}
        <div className="lg:col-span-8 flex flex-col gap-6 order-1 lg:order-2">
          <section className="flex flex-col gap-6">
            <div className="flex items-center justify-between border-b-2 border-glitch-cyan/30 pb-4">
              <div className="flex items-center gap-3 text-glitch-cyan">
                <Gamepad2 className="w-6 h-6" />
                <span className="text-sm font-pixel uppercase tracking-tighter">NEURAL_INTERFACE_V1</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-mono text-glitch-green uppercase">UPLINK_STABLE</span>
                  <div className="w-24 h-1 bg-zinc-900 rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ width: ["20%", "90%", "40%", "100%", "70%"] }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="h-full bg-glitch-green shadow-[0_0_10px_#00ff00]" 
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 border border-glitch-magenta/20 pointer-events-none" />
              <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-glitch-cyan" />
              <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-glitch-cyan" />
              <SnakeGame onScoreChange={setGameScore} />
            </div>
          </section>
        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t-2 border-glitch-magenta/30 py-10 bg-black">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-mono text-glitch-cyan/40 uppercase tracking-[0.3em]">
              &copy; 2024 MACHINE_LOGIC_CORP // NO_RIGHTS_RESERVED
            </p>
            <p className="text-[10px] font-mono text-glitch-magenta/40 uppercase">
              CONNECTION_ENCRYPTED_VIA_RSA_4096
            </p>
          </div>
          <div className="flex gap-12 text-xs font-pixel uppercase tracking-widest text-glitch-cyan/60">
            <a href="#" className="hover:text-glitch-magenta transition-colors">/PRIVACY</a>
            <a href="#" className="hover:text-glitch-magenta transition-colors">/TERMS</a>
            <a href="#" className="hover:text-glitch-magenta transition-colors">/SUPPORT</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
