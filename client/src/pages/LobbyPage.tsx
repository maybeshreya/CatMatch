import React, { useState } from 'react';
import { useUserStore } from '../store/userStore';
import { useRoomStore } from '../store/roomStore';
import { Users, Sparkles, Heart } from 'lucide-react';

export const LobbyPage: React.FC = () => {
  const { currentUser, loginAsGuest, isLoading: authLoading, setView } = useUserStore();
  const { createRoom, joinRoom, isLoading: roomLoading } = useRoomStore();

  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<'create' | 'join' | null>(null);

  const handleStartFlow = (action: 'create' | 'join') => {
    if (!currentUser) {
      setPendingAction(action);
      setShowNameModal(true);
    } else {
      if (action === 'create') {
        createRoom();
      } else {
        setShowJoinModal(true);
      }
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    try {
      await loginAsGuest(displayName);
      setShowNameModal(false);
      
      if (pendingAction === 'create') {
        createRoom();
      } else if (pendingAction === 'join') {
        setShowJoinModal(true);
      }
      setPendingAction(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCodeInput.trim()) return;

    try {
      await joinRoom(roomCodeInput);
      setShowJoinModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-neo-cream flex flex-col">
      {/* Lobby Navigation Header */}
      <header className="border-b-4 border-neo-dark bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-2xl tracking-wider text-neo-dark select-none flex items-center gap-1">
            CATMATCH <Heart className="fill-neo-pink text-neo-pink inline" size={24} />
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-6 font-bold text-neo-dark">
          <button onClick={() => setView('lobby')} className="hover:text-neo-orange transition-colors">Find Matches</button>
          <button onClick={() => setView('leaderboard')} className="hover:text-neo-pink transition-colors">Leaderboard</button>
        </nav>
        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div className="neo-border-sm bg-neo-yellow p-1 rounded-full w-8 h-8 flex items-center justify-center font-bold shadow-sm text-sm">
                🐱
              </div>
              <span className="font-bold text-sm bg-white px-3 py-1 neo-border-sm rounded-md shadow-sm">
                {currentUser.displayName}
              </span>
              <button 
                onClick={() => useUserStore.getState().logout()} 
                className="text-xs font-bold text-neo-dark hover:underline"
              >
                Logout
              </button>
            </div>
          ) : (
            <button 
              onClick={() => handleStartFlow('create')}
              className="px-4 py-1.5 font-extrabold text-sm neo-border-sm bg-neo-yellow neo-shadow-sm hover:translate-y-[-1px] transition-all"
            >
              Guest Login
            </button>
          )}
        </div>
      </header>

      {/* Hero Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-12 grid md:grid-cols-12 gap-8 md:gap-16 items-center">
        {/* Left Column info */}
        <div className="md:col-span-7 flex flex-col gap-6 items-start text-left">
          <div className="bg-neo-yellow px-3 py-1 font-bold text-xs neo-border-sm tracking-wide rounded-sm shadow-sm flex items-center gap-1">
            <span>#1 CAT COMPATIBILITY APP</span> 🐱
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold leading-none text-neo-dark">
            FIND YOUR <br />
            COMPATIBILITY <br />
            <span className="bg-neo-orange text-white px-4 py-2 mt-2 inline-block neo-border-lg neo-shadow rotate-[-1.5deg]">
              THROUGH CATS
            </span>
          </h1>

          <p className="text-lg md:text-xl font-medium text-stone-600 max-w-lg mt-2">
            Swipe cats with friends and discover your true cat chemistry. It's science, but with more whiskers.
          </p>

          <div className="flex flex-wrap gap-4 mt-4 w-full sm:w-auto">
            <button
              onClick={() => handleStartFlow('create')}
              disabled={authLoading || roomLoading}
              className="flex-1 sm:flex-initial px-8 py-4 font-black text-xl neo-border bg-neo-orange text-white neo-shadow neo-btn-hover cursor-pointer"
            >
              {roomLoading && pendingAction === 'create' ? 'CREATING...' : 'CREATE ROOM'}
            </button>
            <button
              onClick={() => handleStartFlow('join')}
              disabled={authLoading || roomLoading}
              className="flex-1 sm:flex-initial px-8 py-4 font-black text-xl neo-border bg-neo-pink text-white neo-shadow neo-btn-hover cursor-pointer"
            >
              JOIN ROOM
            </button>
          </div>
        </div>

        {/* Right Column graphics */}
        <div className="md:col-span-5 relative w-full flex items-center justify-center">
          {/* Main Card (87% Match) */}
          <div className="bg-white neo-border-lg p-6 w-full max-w-[380px] neo-shadow-lg relative z-20 rotate-[1deg]">
            {/* Overlapping User Avatars */}
            <div className="flex justify-center -space-x-6 mb-4">
              <div className="w-16 h-16 rounded-full neo-border bg-neo-pink flex items-center justify-center font-bold text-2xl shadow-md">
                👩‍💻
              </div>
              <div className="w-16 h-16 rounded-full neo-border bg-neo-yellow flex items-center justify-center font-bold text-2xl shadow-md">
                🐱
              </div>
            </div>

            {/* Score block */}
            <div className="bg-neo-yellow neo-border p-4 text-center mb-4 neo-shadow-sm font-black">
              <div className="text-3xl">87% Match</div>
              <div className="text-xs tracking-wider opacity-85">PURRFECT DUO!</div>
            </div>

            <p className="text-sm font-bold text-stone-700 text-center">
              "You both prefer 'Chaotic Orange' cat energy over 'Lazy Loaf' vibes."
            </p>

            {/* Decorative Mini Cat Photos */}
            <div className="absolute -bottom-6 -left-8 w-24 h-24 neo-border-sm bg-neo-cream rounded-md overflow-hidden rotate-[-12deg] hidden sm:block shadow-md">
              <img 
                src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&auto=format&fit=crop&q=80" 
                alt="Orange cat" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -top-8 -right-8 w-24 h-24 neo-border-sm bg-neo-cream rounded-md overflow-hidden rotate-[15deg] hidden sm:block shadow-md">
              <img 
                src="https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=200&auto=format&fit=crop&q=80" 
                alt="Grey cat" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Plant icon decorator */}
          <div className="absolute -bottom-10 right-0 z-10 w-16 h-16 bg-neo-green neo-border rounded-lg flex items-center justify-center shadow-md rotate-[10deg] hidden md:flex">
            🌱
          </div>

          {/* Sparkle sparkles */}
          <div className="absolute top-0 left-6 text-neo-orange animate-bounce">
            <Sparkles size={32} className="fill-neo-yellow" />
          </div>
        </div>
      </main>

      {/* Modal: Guest Name setup */}
      {showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white neo-border-lg p-6 max-w-sm w-full neo-shadow-lg relative">
            <button 
              onClick={() => setShowNameModal(false)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-bold hover:bg-stone-100"
            >
              ✕
            </button>
            <h3 className="text-2xl font-black mb-4 flex items-center gap-2">
              Who is swiping? <Sparkles className="text-neo-yellow fill-neo-yellow" />
            </h3>
            <form onSubmit={handleNameSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-black mb-1 text-neo-dark">GUEST DISPLAY NAME</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CatLover99"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 border-3 border-neo-dark neo-shadow-sm font-bold bg-white focus:outline-none"
                  maxLength={15}
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-neo-yellow font-black text-lg neo-border neo-shadow neo-btn-hover"
              >
                {authLoading ? 'LOGGING IN...' : 'CONTINUE'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Join Lobby */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white neo-border-lg p-6 max-w-sm w-full neo-shadow-lg relative">
            <button 
              onClick={() => setShowJoinModal(false)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-bold hover:bg-stone-100"
            >
              ✕
            </button>
            <h3 className="text-2xl font-black mb-4 flex items-center gap-2">
              Join Lobby <Users className="text-neo-pink" />
            </h3>
            <form onSubmit={handleJoinSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-black mb-1 text-neo-dark">ENTER 6-LETTER LOBBY CODE</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MEOW99"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border-3 border-neo-dark neo-shadow-sm font-black text-center text-xl bg-white tracking-widest uppercase focus:outline-none"
                  maxLength={6}
                />
              </div>
              <button
                type="submit"
                disabled={roomLoading}
                className="w-full py-3 bg-neo-pink text-white font-black text-lg neo-border neo-shadow neo-btn-hover"
              >
                {roomLoading ? 'JOINING...' : 'JOIN ROOM'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t-4 border-neo-dark py-4 text-center font-bold bg-white text-sm text-stone-500 mt-auto">
        CatMatch © 2026 · Swiping with whiskers.
      </footer>
    </div>
  );
};
