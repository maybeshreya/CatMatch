import React, { useState } from 'react';
import { useResultStore } from '../store/resultStore';
import { useUserStore } from '../store/userStore';
import { useRoomStore } from '../store/roomStore';
import { Heart, RefreshCw, Loader2, Moon, Compass, Star } from 'lucide-react';
import { MOCK_RESULTS } from '../utils/mockData';

export const ResultsPage: React.FC = () => {
  const { currentResult, isLoading, error } = useResultStore();
  const { setView } = useUserStore();
  const { leaveRoom } = useRoomStore();

  const [activeTab, setActiveTab] = useState<'chemistry' | 'horoscope'>('chemistry');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neo-cream flex flex-col items-center justify-center font-bold gap-4 select-none">
        <Loader2 className="animate-spin text-neo-orange stroke-[3px]" size={48} />
        <div className="bg-neo-yellow px-4 py-2 border-3 border-neo-dark neo-shadow-sm font-black text-xl rotate-[-2deg]">
          COMPUTING CHEMISTRY...
        </div>
        <p className="text-sm font-bold text-stone-500 max-w-xs text-center leading-relaxed">
          Gemini is analyzing swipe patterns, agreement ratios, and response latencies to map your compatibility chart!
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neo-cream flex flex-col items-center justify-center font-bold gap-4 select-none">
        <div className="bg-neo-pink text-white px-4 py-2 border-3 border-neo-dark neo-shadow-sm font-black text-xl rotate-[2deg]">
          ERROR: CALCULATIONS FAILED
        </div>
        <p className="text-sm font-bold text-stone-500 max-w-xs text-center leading-relaxed mb-4">
          {error}
        </p>
        <button 
          onClick={() => leaveRoom()}
          className="px-6 py-2 bg-neo-yellow border-3 border-neo-dark neo-shadow-sm font-black hover:translate-y-[-2px] active:translate-y-[2px] transition-all cursor-pointer"
        >
          RETURN TO LOBBY
        </button>
      </div>
    );
  }

  const result = currentResult || MOCK_RESULTS.result_default;

  const handleReScan = () => {
    leaveRoom(); // Return to lobby
  };

  return (
    <div className="min-h-screen bg-neo-cream flex flex-col md:flex-row">
      {/* Sidebar: Cat Navigator with Score Header */}
      <aside className="w-full md:w-64 bg-white border-b-4 md:border-b-0 md:border-r-4 border-neo-dark flex flex-col justify-between p-6">
        <div className="flex flex-col gap-6">
          {/* Big Score Header */}
          <div className="bg-neo-yellow neo-border p-4 text-center neo-shadow-sm font-black rotate-[-1deg]">
            <div className="text-3xl text-neo-dark">{result.compatibilityScore}% Match</div>
            <div className="text-[10px] uppercase tracking-widest opacity-80 mt-0.5">AI SYNCED</div>
          </div>

          <div className="text-left">
            <h2 className="font-extrabold text-sm text-stone-500 uppercase tracking-wide">Navigator</h2>
          </div>

          <nav className="flex flex-col gap-3 font-bold text-neo-dark">
            <button 
              onClick={() => setView('lobby')}
              className="w-full text-left py-2 px-3 hover:bg-stone-100 neo-border-sm-transparent transition-all flex items-center gap-2 cursor-pointer"
            >
              🐾 Find Matches
            </button>
            <button 
              onClick={() => setView('results')}
              className="w-full text-left py-2 px-3 bg-neo-yellow neo-border-sm neo-shadow-sm font-black flex items-center gap-2 cursor-pointer"
            >
              📊 Results
            </button>
            <button 
              onClick={() => setView('leaderboard')}
              className="w-full text-left py-2 px-3 hover:bg-stone-100 neo-border-sm-transparent transition-all flex items-center gap-2 cursor-pointer"
            >
              🏆 Leaderboard
            </button>
          </nav>
        </div>

        {/* Re-Scan (Return home) button */}
        <button 
          onClick={handleReScan}
          className="mt-8 py-3 px-4 bg-neo-orange text-white font-black text-sm neo-border neo-shadow-sm neo-btn-hover flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw size={16} /> RE-SCAN
        </button>
      </aside>

      {/* Main Results Grid Playground */}
      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full flex flex-col gap-6 select-none">
        
        {/* Top Header bar */}
        <div className="w-full flex items-center justify-between border-b-4 border-neo-dark pb-4">
          <div className="font-black text-2xl tracking-wider text-neo-dark flex items-center gap-2">
            CATMATCH <span className="text-xs bg-neo-pink text-white px-2 py-0.5 neo-border-sm rotate-[2deg]">RESULTS</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full neo-border bg-neo-pink flex items-center justify-center font-bold text-base shadow-sm">
              👩‍💻
            </div>
            <div className="w-8 h-8 rounded-full neo-border bg-neo-yellow flex items-center justify-center font-bold text-base shadow-sm">
              🐱
            </div>
          </div>
        </div>

        {/* Tab switch buttons */}
        <div className="flex items-center gap-4 bg-white border-4 border-neo-dark p-2 w-max neo-shadow-sm select-none">
          <button
            onClick={() => setActiveTab('chemistry')}
            className={`px-6 py-2 font-black text-sm transition-all neo-border-sm cursor-pointer ${
              activeTab === 'chemistry'
                ? 'bg-neo-yellow text-neo-dark neo-shadow-sm'
                : 'bg-white text-stone-500 hover:bg-stone-50 border-transparent shadow-none'
            }`}
          >
            🐾 DUO CHEMISTRY
          </button>
          <button
            onClick={() => setActiveTab('horoscope')}
            className={`px-6 py-2 font-black text-sm transition-all neo-border-sm cursor-pointer ${
              activeTab === 'horoscope'
                ? 'bg-neo-pink text-white neo-shadow-sm'
                : 'bg-white text-stone-500 hover:bg-stone-50 border-transparent shadow-none'
            }`}
          >
            ✨ CAT HOROSCOPE
          </button>
        </div>

        {activeTab === 'chemistry' ? (
          /* TAB 1: DUO CHEMISTRY REPORT VIEW */
          <div className="flex flex-col gap-6 animate-[fadeIn_0.2s_ease-out]">
            {/* Top Row: Verdict Card and AI Portrait card */}
            <div className="grid md:grid-cols-12 gap-6 items-stretch">
              {/* Big Orange Compatibility Verdict */}
              <div className="md:col-span-7 bg-neo-orange text-white p-8 neo-border-lg neo-shadow flex flex-col justify-between relative overflow-hidden text-left min-h-[280px]">
                <div>
                  <span className="bg-neo-dark text-white text-[10px] font-black tracking-widest px-3 py-1 uppercase neo-border-sm inline-block mb-4">
                    VERDICT: SOULMATES
                  </span>
                  <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4 text-white">
                    {result.compatibilityScore}% <br />
                    COMPATIBLE
                  </h2>
                  <p className="text-base md:text-lg font-bold leading-relaxed max-w-md text-white/90">
                    {result.horoscope}
                  </p>
                </div>

                <div className="absolute bottom-6 right-6 w-14 h-14 bg-neo-yellow rounded-full neo-border flex items-center justify-center shadow-md rotate-[6deg]">
                  <Heart className="fill-neo-dark text-neo-dark" size={24} />
                </div>
              </div>

              {/* AI Portrait / Personality Duo Card */}
              <div className="md:col-span-5 bg-white p-6 neo-border-lg neo-shadow flex flex-col text-left justify-between">
                <div>
                  <h3 className="font-extrabold text-xl text-neo-dark leading-tight mb-4">
                    {result.personality}
                  </h3>
                  
                  {/* Image Frame */}
                  <div className="w-full aspect-[16/10] bg-neo-gray neo-border overflow-hidden mb-4 relative shadow-sm">
                    <img 
                      src={result.memeImageUrl || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&auto=format&fit=crop&q=80"} 
                      alt="Duo portrait" 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <p className="text-xs font-bold text-stone-600 leading-relaxed">
                    {result.memeCaption}
                  </p>
                </div>

                {result.catAdvice && (
                  <div className="mt-4 pt-3 border-t border-stone-200 text-[11px] font-bold text-stone-500 italic">
                    💡 {result.catAdvice}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Row Layout: Traits, Disagreements, Vibe Chart */}
            <div className="grid md:grid-cols-12 gap-6 items-stretch">
              {/* Shared Traits (Pink card) */}
              <div className="md:col-span-4 bg-neo-pink/15 neo-border-lg p-6 neo-shadow flex flex-col text-left">
                <h4 className="font-black text-sm uppercase tracking-wider text-neo-pink mb-4 flex items-center gap-1.5">
                  ⚡ Shared Traits
                </h4>
                <div className="flex flex-col gap-2.5 items-start">
                  <span className="bg-white neo-border-sm px-3 py-1 font-bold text-xs shadow-sm rotate-[-1deg] text-neo-dark">
                    3AM Zoomies
                  </span>
                  <span className="bg-neo-yellow neo-border-sm px-3 py-1 font-bold text-xs shadow-sm rotate-[1.5deg] text-neo-dark">
                    Aggressive Napping
                  </span>
                  <span className="bg-neo-orange text-white neo-border-sm px-3 py-1 font-extrabold text-xs shadow-sm rotate-[-2deg]">
                    High-Speed Judgement
                  </span>
                  <span className="bg-white neo-border-sm px-3 py-1 font-bold text-xs shadow-sm rotate-[1deg] text-neo-dark">
                    Tuna Enthusiasts
                  </span>
                  <span className="bg-neo-pink text-white neo-border-sm px-3 py-1 font-extrabold text-xs shadow-sm rotate-[-0.5deg]">
                    Cardboard Box Lovers
                  </span>
                </div>
              </div>

              {/* Biggest Disagreements */}
              <div className="md:col-span-4 bg-white neo-border-lg p-6 neo-shadow flex flex-col text-left">
                <h4 className="font-black text-sm uppercase tracking-wider text-neo-orange mb-4 flex items-center gap-1.5">
                  ⚠️ Biggest Disagreements
                </h4>
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-neo-pink neo-border-sm flex items-center justify-center text-white font-extrabold text-[10px] mt-0.5 shrink-0 shadow-sm">
                      !
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-neo-dark leading-none mb-1">The Hairless Cat Incident of '23</h5>
                      <p className="text-[10px] font-bold text-stone-400">One wanted to adopt, other fled the state.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-neo-pink neo-border-sm flex items-center justify-center text-white font-extrabold text-[10px] mt-0.5 shrink-0 shadow-sm">
                      !
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-neo-dark leading-none mb-1">Optimal Nap Temperature</h5>
                      <p className="text-[10px] font-bold text-stone-400">72°F cozy blanket vs 78°F solar heat beam.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-neo-pink neo-border-sm flex items-center justify-center text-white font-extrabold text-[10px] mt-0.5 shrink-0 shadow-sm">
                      !
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-neo-dark leading-none mb-1">Dry Food vs Wet Food Supremacy</h5>
                      <p className="text-[10px] font-bold text-stone-400">Deep debate on broth consistency.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compatibility Vibe-Check Chart */}
              <div className="md:col-span-4 bg-neo-dark text-white neo-border-lg p-6 neo-shadow flex flex-col justify-between">
                <h4 className="font-black text-xs uppercase tracking-widest text-white/80 mb-6 flex items-center gap-1.5 justify-center">
                  Compatibility Vibe-Check
                </h4>
                
                {/* Chart Area */}
                <div className="flex items-end justify-between h-32 px-2 pb-1.5 border-b border-white/20">
                  <div className="flex flex-col items-center gap-2 w-10">
                    <div className="w-4 bg-neo-orange neo-border-sm h-20 shadow-sm" style={{ borderColor: '#fff' }} />
                    <span className="text-[8px] font-bold text-white/70 uppercase">CHAOS</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 w-10">
                    <div className="w-4 bg-neo-yellow neo-border-sm h-12 shadow-sm" style={{ borderColor: '#fff' }} />
                    <span className="text-[8px] font-bold text-white/70 uppercase">BRAIN</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 w-10">
                    <div className="w-4 bg-neo-pink neo-border-sm h-28 shadow-sm" style={{ borderColor: '#fff' }} />
                    <span className="text-[8px] font-bold text-white/70 uppercase">NAP</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 w-10">
                    <div className="w-4 bg-white neo-border-sm h-24 shadow-sm" style={{ borderColor: '#fff' }} />
                    <span className="text-[8px] font-bold text-white/70 uppercase">MEME</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 w-10">
                    <div className="w-4 bg-neo-pink neo-border-sm h-6 shadow-sm" style={{ borderColor: '#fff', backgroundColor: '#ef4444' }} />
                    <span className="text-[8px] font-bold text-white/70 uppercase">CHILL</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: CELESTIAL CAT HOROSCOPE VIEW */
          <div className="bg-[#0b0813] text-white p-6 md:p-10 border-4 border-neo-dark neo-shadow-lg rounded-none grid md:grid-cols-12 gap-8 items-center text-left relative overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            {/* Celestial stars background effect */}
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />
            
            {/* SVG Cat Constellation column */}
            <div className="md:col-span-5 flex flex-col items-center justify-center gap-4 bg-[#141022] p-6 border-2 border-pink-500/50 rounded-none shadow-[0_0_15px_rgba(236,72,153,0.15)] relative">
              <span className="absolute top-2 left-2 text-[10px] font-black uppercase text-pink-400 tracking-wider flex items-center gap-1">
                <Star size={10} className="fill-pink-400" /> Constellation View
              </span>
              
              {/* Star Constellation Drawing */}
              <svg viewBox="0 0 200 150" className="w-full max-w-[240px] h-auto drop-shadow-[0_0_12px_rgba(236,72,153,0.5)]">
                {/* Connective lines */}
                <line x1="40" y1="40" x2="100" y2="70" stroke="#f472b6" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="160" y1="40" x2="100" y2="70" stroke="#f472b6" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="40" y1="40" x2="60" y2="100" stroke="#f472b6" strokeWidth="2" />
                <line x1="160" y1="40" x2="140" y2="100" stroke="#f472b6" strokeWidth="2" />
                <line x1="60" y1="100" x2="100" y2="120" stroke="#eab308" strokeWidth="2" />
                <line x1="140" y1="100" x2="100" y2="120" stroke="#eab308" strokeWidth="2" />
                <line x1="100" y1="70" x2="100" y2="120" stroke="#f97316" strokeWidth="1.5" strokeDasharray="1,2" />

                {/* Stars (dots) */}
                <circle cx="40" cy="40" r="5" fill="#f472b6" className="animate-pulse" />
                <circle cx="160" cy="40" r="5" fill="#f472b6" className="animate-pulse" />
                <circle cx="100" cy="70" r="6" fill="#eab308" />
                <circle cx="60" cy="100" r="5" fill="#22c55e" />
                <circle cx="140" cy="100" r="5" fill="#22c55e" />
                <circle cx="100" cy="120" r="5" fill="#3b82f6" />
              </svg>
              
              <div className="text-center">
                <span className="text-[10px] font-black uppercase text-pink-300/80 tracking-widest">Zodiac Constellation</span>
                <h4 className="font-extrabold text-base text-white mt-0.5">LUPUS CATUS (FELINE WOLF)</h4>
              </div>
            </div>

            {/* Horoscope Reading details column */}
            <div className="md:col-span-7 flex flex-col gap-6 items-start">
              
              <div className="bg-pink-500/20 border border-pink-500 px-3 py-1 font-bold text-xs uppercase tracking-wider text-pink-400 rounded-sm flex items-center gap-1">
                <Moon size={12} className="fill-pink-400" /> Purr-stellar Alignment
              </div>
              
              <h2 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-orange-400 to-yellow-300 leading-none">
                YOUR COSMIC FELINE ALIGNMENT
              </h2>

              {/* Signs indicators */}
              <div className="grid grid-cols-2 gap-4 w-full">
                {/* Zodiac sign */}
                <div className="bg-[#141022] border border-pink-500/30 p-4 rounded-none shadow-sm flex flex-col text-left gap-0.5">
                  <span className="text-[9px] font-black text-pink-400 uppercase tracking-widest flex items-center gap-1">
                    <Star size={10} className="fill-pink-400" /> ZODIAC SIGN
                  </span>
                  <span className="font-black text-base text-white uppercase">{result.zodiacSign || 'The Leaping Ginger Ascendant'}</span>
                </div>
                {/* Ruling house */}
                <div className="bg-[#141022] border border-yellow-500/30 p-4 rounded-none shadow-sm flex flex-col text-left gap-0.5">
                  <span className="text-[9px] font-black text-yellow-400 uppercase tracking-widest flex items-center gap-1">
                    <Compass size={10} className="fill-yellow-400" /> RULING HOUSE
                  </span>
                  <span className="font-black text-base text-white uppercase">{result.rulingHouse || 'House of the 3AM Corridor'}</span>
                </div>
              </div>

              {/* AI Horoscope reading */}
              <div className="w-full bg-[#141022] border-l-4 border-pink-500 p-5 rounded-none shadow-sm text-left">
                <h5 className="font-black text-xs uppercase tracking-wider text-white/50 mb-2 flex items-center gap-1">
                  ✨ Astrological Forecast
                </h5>
                <p className="text-sm font-bold text-stone-200 leading-relaxed italic">
                  "{result.horoscope}"
                </p>
              </div>

              {/* Cosmic Advice */}
              {result.catAdvice && (
                <div className="w-full bg-yellow-500/10 border-l-4 border-yellow-500 p-4 rounded-none text-left">
                  <span className="text-[10px] font-black text-yellow-400 uppercase tracking-widest block mb-1">
                    🐈 What Your Cats Say About You
                  </span>
                  <p className="text-xs font-bold text-stone-300">
                    {result.catAdvice}
                  </p>
                </div>
              )}

            </div>
          </div>
        )}

      </main>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};
