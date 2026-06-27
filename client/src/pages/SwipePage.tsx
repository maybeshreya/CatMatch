import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { useSwipeStore } from '../store/swipeStore';
import { useRoomStore } from '../store/roomStore';
import { Heart, Star, X, Loader2, Sparkles } from 'lucide-react';

export const SwipePage: React.FC = () => {
  const { 
    catQueue, 
    currentCatIndex, 
    castSwipe, 
    liveActivity, 
    partnerLastSwipeDirection, 
    partnerIsSwiping 
  } = useSwipeStore();
  const { currentRoom } = useRoomStore();

  const [partnerFeedback, setPartnerFeedback] = useState<string | null>(null);

  // Framer Motion values for drag
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Transform drag distance to rotation and opacity values
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5]);
  const cardControls = useAnimation();

  // Overlay badge opacities
  const likeOpacity = useTransform(x, [0, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, 0], [1, 0]);
  const superOpacity = useTransform(y, [-100, 0], [1, 0]);

  // Active cat
  const activeCat = catQueue[currentCatIndex];

  // Monitor simulated partner swipe responses to show masked indicators
  useEffect(() => {
    if (partnerIsSwiping && partnerLastSwipeDirection && activeCat) {
      let emoji = '🐱';
      if (partnerLastSwipeDirection === 'right') emoji = '😻';
      else if (partnerLastSwipeDirection === 'left') emoji = '😿';
      else if (partnerLastSwipeDirection === 'super') emoji = '🤩';

      setPartnerFeedback(`MeowMatrix swiped... ${emoji}`);
      
      const timer = setTimeout(() => {
        setPartnerFeedback(null);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [partnerIsSwiping, partnerLastSwipeDirection, currentCatIndex]);

  // Bind Keyboard listeners: A -> Nope, S -> Super, D -> Yes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === 'a') {
        triggerButtonSwipe('left');
      } else if (key === 'd') {
        triggerButtonSwipe('right');
      } else if (key === 's') {
        triggerButtonSwipe('super');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCatIndex]);

  const handleDragEnd = async (_event: any, info: any) => {
    const swipeThreshold = 140;
    const verticalThreshold = -100; // Swipe up for super like

    if (info.offset.x > swipeThreshold) {
      // Swipe Right
      await cardControls.start({ x: 400, opacity: 0, transition: { duration: 0.2 } });
      castSwipe('right');
      resetCard();
    } else if (info.offset.x < -swipeThreshold) {
      // Swipe Left
      await cardControls.start({ x: -400, opacity: 0, transition: { duration: 0.2 } });
      castSwipe('left');
      resetCard();
    } else if (info.offset.y < verticalThreshold) {
      // Swipe Up
      await cardControls.start({ y: -400, opacity: 0, transition: { duration: 0.2 } });
      castSwipe('super');
      resetCard();
    } else {
      // Snap back
      cardControls.start({ x: 0, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } });
    }
  };

  const triggerButtonSwipe = async (direction: 'left' | 'right' | 'super') => {
    if (direction === 'right') {
      await cardControls.start({ x: 400, opacity: 0, transition: { duration: 0.25 } });
      castSwipe('right');
    } else if (direction === 'left') {
      await cardControls.start({ x: -400, opacity: 0, transition: { duration: 0.25 } });
      castSwipe('left');
    } else {
      await cardControls.start({ y: -400, opacity: 0, transition: { duration: 0.25 } });
      castSwipe('super');
    }
    resetCard();
  };

  const resetCard = () => {
    x.set(0);
    y.set(0);
    cardControls.set({ x: 0, y: 0, opacity: 1 });
  };

  if (!activeCat || !currentRoom) {
    return (
      <div className="min-h-screen bg-neo-cream flex flex-col items-center justify-center font-bold gap-3">
        <Loader2 className="animate-spin text-neo-pink" size={32} />
        <span>Calculating match parameters...</span>
      </div>
    );
  }

  const progressPercent = ((currentCatIndex) / catQueue.length) * 100;

  return (
    <div className="min-h-screen bg-neo-cream flex flex-col">
      {/* Top Header bar */}
      <header className="border-b-4 border-neo-dark bg-white px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-xl tracking-wider text-neo-dark">CATMATCH</span>
        </div>
        
        {/* Cat Progress Bar */}
        <div className="flex-1 max-w-md mx-6 flex flex-col items-center gap-1">
          <div className="w-full h-4 bg-neo-gray border-2 border-neo-dark rounded-none overflow-hidden relative shadow-sm">
            <div 
              className="h-full bg-neo-orange transition-all duration-300 border-r-2 border-neo-dark" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider text-stone-500">
            CAT {currentCatIndex + 1} OF {catQueue.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-xs bg-neo-cream border border-neo-dark px-2.5 py-1 rounded-sm shadow-sm">
            👥 2 Active
          </div>
          <div className="w-8 h-8 rounded-full neo-border-sm bg-neo-yellow flex items-center justify-center text-sm font-bold shadow-sm">
            🐱
          </div>
        </div>
      </header>

      {/* Main Split Interface */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {/* Sidebar: Live Activity (Happening now in the litterbox) */}
        <aside className="w-full md:w-72 bg-white border-b-4 md:border-b-0 md:border-r-4 border-neo-dark p-6 flex flex-col h-auto md:h-[calc(100vh-68px)] overflow-hidden">
          <div className="mb-4">
            <h2 className="font-extrabold text-lg text-neo-dark uppercase tracking-wide">Live Activity</h2>
            <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Happening now in the litterbox</p>
          </div>

          {/* Activity Cards stack */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
            {liveActivity.map((act) => {
              let actionBg = 'bg-stone-100';
              let actionText = '';
              let emoji = '';

              if (act.action === 'like') {
                actionBg = 'bg-neo-orange/15 border-neo-orange/45';
                actionText = 'liked';
                emoji = '🧡';
              } else if (act.action === 'super') {
                actionBg = 'bg-neo-yellow/15 border-neo-yellow/45';
                actionText = 'super-liked';
                emoji = '⭐️';
              } else if (act.action === 'dislike') {
                actionBg = 'bg-neo-pink/15 border-neo-pink/45';
                actionText = 'skipped';
                emoji = '✕';
              } else if (act.action === 'match') {
                actionBg = 'bg-neo-green/15 border-neo-green/45';
                actionText = 'found a match with';
                emoji = '💖';
              }

              return (
                <div 
                  key={act.id} 
                  className={`border-2 border-neo-dark p-3 rounded-none neo-shadow-sm flex flex-col gap-0.5 text-xs ${actionBg}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-neo-dark">{act.user}</span>
                    <span className="text-[10px] text-stone-400 font-bold">{act.time}</span>
                  </div>
                  <p className="font-bold text-stone-600">
                    {actionText} <span className="text-neo-dark font-extrabold">{act.target}</span> {emoji}
                  </p>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Swipe Card Playground Area */}
        <main className="flex-1 p-6 md:p-12 flex flex-col items-center justify-between select-none relative overflow-hidden bg-[radial-gradient(#e7e5e4_1.5px,transparent_1.5px)] [background-size:24px_24px]">
          
          {/* Floating partner action indicator bubble */}
          {partnerFeedback && (
            <div className="absolute top-4 bg-neo-dark text-white px-4 py-2 neo-border neo-shadow font-black text-xs rotate-[1.5deg] z-30 animate-pulse flex items-center gap-1.5">
              <Sparkles size={14} className="text-neo-yellow" />
              {partnerFeedback}
            </div>
          )}

          {/* Interactive Card Stack container */}
          <div className="relative w-full max-w-[340px] aspect-[3/4.5] flex items-center justify-center my-auto">
            {/* Background dummy card for depth */}
            {currentCatIndex + 1 < catQueue.length && (
              <div 
                className="absolute w-full h-full bg-white border-4 border-neo-dark rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rotate-[-2deg] opacity-75 pointer-events-none"
                style={{ transform: 'translateY(12px) scale(0.95)' }}
              />
            )}

            {/* Main Interactive card */}
            <motion.div
              style={{ x, y, rotate, opacity }}
              drag
              dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
              dragElastic={0.6}
              onDragEnd={handleDragEnd}
              animate={cardControls}
              className="absolute w-full h-full bg-white border-4 border-neo-dark rounded-none shadow-[6px_6px_0px_0px_rgba(15,15,16,1)] overflow-hidden cursor-grab active:cursor-grabbing flex flex-col z-20"
            >
              {/* Swipe Status Overlays inside the card */}
              <motion.div 
                style={{ opacity: likeOpacity }} 
                className="absolute top-8 left-8 border-4 border-neo-green text-neo-green font-black text-3xl uppercase tracking-widest px-4 py-1.5 rotate-[-12deg] z-30 bg-white"
              >
                LIKE
              </motion.div>
              <motion.div 
                style={{ opacity: nopeOpacity }} 
                className="absolute top-8 right-8 border-4 border-neo-pink text-neo-pink font-black text-3xl uppercase tracking-widest px-4 py-1.5 rotate-[12deg] z-30 bg-white"
              >
                NOPE
              </motion.div>
              <motion.div 
                style={{ opacity: superOpacity }} 
                className="absolute inset-x-0 top-1/3 mx-auto w-max border-4 border-neo-yellow text-neo-yellow font-black text-3xl uppercase tracking-widest px-6 py-2 rotate-[-4deg] z-30 bg-white shadow-md"
              >
                SUPER LIKE
              </motion.div>

              {/* Photo Area */}
              <div className="relative flex-1 bg-stone-100 overflow-hidden border-b-4 border-neo-dark">
                <img 
                  src={activeCat.imageUrl} 
                  alt={activeCat.name}
                  className="w-full h-full object-cover pointer-events-none"
                />

                {/* Neo-brutalist Floating Badges on photo */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
                  {activeCat.tags.map((tag, i) => (
                    <span 
                      key={tag}
                      className={`text-xs font-black px-2.5 py-1 border-2 border-neo-dark shadow-sm uppercase ${
                        i % 2 === 0 ? 'bg-neo-orange text-white' : 'bg-neo-pink text-white'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Metadata Area */}
              <div className="p-4 bg-white text-left">
                <h3 className="font-extrabold text-xl text-neo-dark mb-1">{activeCat.name}</h3>
                <p className="text-xs font-bold text-stone-500 leading-relaxed">
                  {activeCat.description}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Action Buttons below card */}
          <div className="flex items-center gap-6 mt-6">
            {/* Nope (Pink X) */}
            <button
              onClick={() => triggerButtonSwipe('left')}
              className="w-14 h-14 rounded-none bg-neo-pink text-white neo-border neo-shadow-sm flex items-center justify-center font-extrabold hover:translate-y-[-2px] active:translate-y-[2px] transition-all hover:bg-neo-pink/95 cursor-pointer"
              title="Dislike [A]"
            >
              <X size={28} className="stroke-[3px]" />
            </button>

            {/* Super Like (Yellow Star) */}
            <button
              onClick={() => triggerButtonSwipe('super')}
              className="w-12 h-12 rounded-none bg-neo-yellow text-neo-dark neo-border neo-shadow-sm flex items-center justify-center font-extrabold hover:translate-y-[-2px] active:translate-y-[2px] transition-all hover:bg-neo-yellow/95 cursor-pointer"
              title="Super Like [S]"
            >
              <Star size={22} className="fill-neo-dark stroke-[3px]" />
            </button>

            {/* Like (Orange Heart) */}
            <button
              onClick={() => triggerButtonSwipe('right')}
              className="w-14 h-14 rounded-none bg-neo-orange text-white neo-border neo-shadow-sm flex items-center justify-center font-extrabold hover:translate-y-[-2px] active:translate-y-[2px] transition-all hover:bg-neo-orange/95 cursor-pointer"
              title="Like [D]"
            >
              <Heart size={28} className="fill-white stroke-[3px]" />
            </button>
          </div>

          {/* Keyboard navigation helper guide */}
          <div className="hidden sm:flex items-center gap-6 mt-4 font-bold text-[10px] text-stone-400 uppercase tracking-widest border border-stone-200 bg-white/70 px-4 py-1.5 rounded-sm">
            <span className="flex items-center gap-1"><kbd className="bg-stone-100 border border-stone-300 px-1 rounded-sm text-stone-600 font-mono">A</kbd> nope</span>
            <span className="flex items-center gap-1"><kbd className="bg-stone-100 border border-stone-300 px-1 rounded-sm text-stone-600 font-mono">S</kbd> super</span>
            <span className="flex items-center gap-1"><kbd className="bg-stone-100 border border-stone-300 px-1 rounded-sm text-stone-600 font-mono">D</kbd> yes</span>
          </div>

        </main>
      </div>
    </div>
  );
};
