import { useState } from 'react';
import { useRoomStore } from '../store/roomStore';
import { useUserStore } from '../store/userStore';
import { Copy, Plus, UserPlus, LogOut, Loader2, Sparkles } from 'lucide-react';

interface FloatingEmoji {
  id: string;
  emoji: string;
  left: number;
}

export const WaitingRoomPage: React.FC = () => {
  const { currentRoom, isHost, toggleReady, startSwiping, leaveRoom } = useRoomStore();
  const { currentUser, setView } = useUserStore();
  
  const [copied, setCopied] = useState(false);
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);

  const handleCopyCode = () => {
    if (!currentRoom) return;
    navigator.clipboard.writeText(currentRoom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerEmojiReaction = (emoji: string) => {
    const newEmoji: FloatingEmoji = {
      id: Math.random().toString(),
      emoji,
      left: 30 + Math.random() * 40 // random center-aligned percent width
    };
    setFloatingEmojis((prev) => [...prev, newEmoji]);
    setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((item) => item.id !== newEmoji.id));
    }, 2000);
  };

  if (!currentRoom || !currentUser) {
    return (
      <div className="min-h-screen bg-neo-cream flex items-center justify-center font-bold">
        <Loader2 className="animate-spin text-neo-orange mr-2" /> Loading room details...
      </div>
    );
  }

  // Check if all other players are ready to start
  const allReady = currentRoom.participants.every((p) => p.isReady);
  const userParticipant = currentRoom.participants.find((p) => p.userId === currentUser._id);
  const userIsReady = userParticipant?.isReady || false;

  const notReadyPlayer = currentRoom.participants.find((p) => !p.isReady);

  return (
    <div className="min-h-screen bg-neo-cream flex flex-col md:flex-row relative overflow-hidden">
      {/* Floating Emojis Portal */}
      <div className="absolute inset-0 pointer-events-none z-30">
        {floatingEmojis.map((item) => (
          <div
            key={item.id}
            className="absolute bottom-16 text-4xl animate-bounce"
            style={{
              left: `${item.left}%`,
              animation: 'floatUp 2s forwards ease-out',
            }}
          >
            {item.emoji}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes floatUp {
          0% {
            transform: translateY(0) scale(0.5);
            opacity: 0;
          }
          15% {
            opacity: 1;
            transform: translateY(-20px) scale(1.1);
          }
          100% {
            transform: translateY(-400px) scale(1);
            opacity: 0;
          }
        }
      `}</style>

      {/* Left Sidebar "Cat Navigator" */}
      <aside className="w-full md:w-64 bg-white border-b-4 md:border-b-0 md:border-r-4 border-neo-dark flex flex-col justify-between p-6">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="font-extrabold text-xl text-neo-orange">Cat Navigator</h2>
            <p className="text-xs font-bold text-stone-500">Room: #{currentRoom.code}</p>
          </div>

          <nav className="flex flex-col gap-3 font-bold text-neo-dark">
            <button 
              onClick={() => setView('lobby')}
              className="w-full text-left py-2 px-3 bg-neo-yellow neo-border-sm neo-shadow-sm font-black flex items-center gap-2 cursor-pointer"
            >
              🐾 Find Matches
            </button>
            <button 
              onClick={() => setView('leaderboard')}
              className="w-full text-left py-2 px-3 hover:bg-stone-100 neo-border-sm-transparent transition-all flex items-center gap-2"
            >
              📊 Leaderboard
            </button>
            <button className="w-full text-left py-2 px-3 text-stone-400 cursor-not-allowed flex items-center gap-2">
              ⚙️ Settings
            </button>
          </nav>
        </div>

        <button 
          onClick={leaveRoom}
          className="mt-8 py-2 px-3 bg-neo-orange text-white font-extrabold text-sm neo-border-sm neo-shadow-sm hover:translate-y-[1px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut size={16} /> Leave Room
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 flex flex-col justify-between items-center max-w-5xl mx-auto w-full">
        
        {/* Top bar info */}
        <div className="w-full flex items-center justify-between border-b-4 border-neo-dark pb-4 mb-6">
          <div className="font-black text-2xl tracking-wider text-neo-dark">CATMATCH</div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs bg-neo-dark text-white px-2.5 py-1 rounded-sm">
              Room Code: {currentRoom.code}
            </span>
          </div>
        </div>

        {/* Lobby Widgets grid */}
        <div className="w-full grid md:grid-cols-12 gap-6 items-start">
          
          {/* Pink Lobby Code card */}
          <div className="md:col-span-4 bg-neo-pink text-white p-6 neo-border-lg neo-shadow rotate-[-1.5deg] flex flex-col items-center text-center gap-4">
            <span className="text-xs font-black uppercase tracking-wider opacity-85">LOBBY CODE</span>
            <div 
              onClick={handleCopyCode}
              className="bg-white text-neo-dark px-4 py-2 neo-border font-black text-3xl tracking-widest cursor-pointer flex items-center gap-2 hover:bg-stone-100 active:scale-95 transition-all shadow-md relative"
            >
              {currentRoom.code}
              <Copy size={20} className="text-neo-pink" />
              {copied && (
                <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-neo-dark text-white text-xs px-2 py-1 neo-border-sm whitespace-nowrap shadow-md">
                  COPIED!
                </span>
              )}
            </div>
            <p className="text-xs font-bold leading-relaxed">
              Share this code with your friends to start the purr-fect matchmaking session!
            </p>
          </div>

          {/* Squad Participant Grid */}
          <div className="md:col-span-8 bg-white p-6 neo-border-lg neo-shadow">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-lg text-neo-dark">The Squad ({currentRoom.participants.length}/6)</h3>
              <span className="text-xs font-bold text-neo-orange animate-pulse flex items-center gap-1">
                ● Waiting for others...
              </span>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {currentRoom.participants.map((p) => {
                const isMe = p.userId === currentUser._id;
                return (
                  <div 
                    key={p.userId} 
                    onClick={isMe ? toggleReady : undefined}
                    className={`neo-border p-4 rounded-md flex flex-col items-center text-center gap-2 relative ${
                      isMe ? 'cursor-pointer hover:bg-stone-50 select-none' : ''
                    } ${p.isReady ? 'bg-neo-cream' : 'bg-white'}`}
                  >
                    {/* Ready Badge / Tick */}
                    <div className="absolute top-2 right-2 shadow-sm">
                      {p.isReady ? (
                        <div className="w-5 h-5 rounded-full bg-neo-yellow neo-border-sm flex items-center justify-center text-xs font-bold text-neo-dark">
                          ✓
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-stone-100 border border-stone-300 flex items-center justify-center text-[10px] text-stone-400">
                          ⏳
                        </div>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-full neo-border bg-neo-gray flex items-center justify-center font-bold text-2xl shadow-sm">
                      {p.displayName.includes('Dev') || p.displayName.includes('Meow') ? '🐱' : '👾'}
                    </div>

                    {/* Name */}
                    <span className="font-extrabold text-sm text-neo-dark">{p.displayName} {isMe && '(You)'}</span>
                    
                    {/* Status Label */}
                    <span className={`text-[10px] font-black tracking-wider uppercase px-2 py-0.5 border border-black ${
                      p.isReady ? 'bg-neo-green/20 text-neo-green' : 'bg-neo-yellow/20 text-neo-yellow'
                    }`}>
                      {p.isReady ? 'READY' : 'THINKING...'}
                    </span>
                  </div>
                );
              })}

              {/* Invite Friend button */}
              <button 
                onClick={handleCopyCode}
                className="neo-border border-dashed p-4 rounded-md flex flex-col items-center justify-center gap-2 hover:bg-stone-50 text-stone-500 cursor-pointer active:scale-95 transition-all"
              >
                <div className="w-10 h-10 rounded-full border-2 border-dashed border-stone-400 flex items-center justify-center">
                  <Plus size={20} />
                </div>
                <span className="font-extrabold text-xs">Invite Friend</span>
              </button>

              {/* Empty slot */}
              <div className="neo-border border-dashed bg-stone-50/50 p-4 rounded-md flex flex-col items-center justify-center gap-2 text-stone-400">
                <div className="w-10 h-10 rounded-full border-2 border-dashed border-stone-200 flex items-center justify-center">
                  <UserPlus size={16} />
                </div>
                <span className="font-bold text-xs opacity-50">Empty</span>
              </div>
            </div>
          </div>

        </div>

        {/* Start Game controls */}
        <div className="w-full flex flex-col items-center gap-3 mt-8">
          
          {/* Start Swiping Button (Host only) */}
          {isHost ? (
            <div className="relative">
              {!allReady && (
                <span className="absolute -top-3 -right-3 z-10 bg-neo-pink text-white text-[10px] font-black px-2 py-0.5 neo-border-sm rotate-[12deg] uppercase shadow-sm">
                  Locked!
                </span>
              )}
              <button
                onClick={startSwiping}
                disabled={!allReady}
                className={`px-12 py-4 font-black text-2xl neo-border neo-shadow transition-all ${
                  allReady
                    ? 'bg-neo-yellow text-neo-dark neo-btn-hover cursor-pointer'
                    : 'bg-stone-300 text-stone-500 cursor-not-allowed shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                }`}
              >
                START SWIPING
              </button>
            </div>
          ) : (
            <div className="bg-white neo-border p-4 text-center neo-shadow-sm font-bold text-neo-dark max-w-sm w-full">
              {userIsReady ? (
                <span>✓ You are ready! Waiting for the host to start...</span>
              ) : (
                <button
                  onClick={toggleReady}
                  className="px-6 py-2 bg-neo-pink text-white font-black neo-border-sm neo-shadow-sm neo-btn-hover cursor-pointer"
                >
                  CLICK TO MARK READY
                </button>
              )}
            </div>
          )}

          {/* Prompt updates */}
          {!allReady && (
            <p className="text-xs font-bold text-stone-500 bg-white border border-stone-300 px-3 py-1 rounded-full shadow-sm animate-pulse">
              Waiting for {notReadyPlayer?.displayName} to get ready...
            </p>
          )}

          {allReady && isHost && (
            <p className="text-xs font-extrabold text-neo-green flex items-center gap-1">
              <Sparkles size={14} /> Everyone is ready! Press start to begin matching.
            </p>
          )}
        </div>

        {/* Emojis reaction bar */}
        <div className="bg-white neo-border-lg px-6 py-3 rounded-full neo-shadow mt-6 flex items-center gap-4 max-w-md w-full justify-around select-none">
          {['🔥', '😻', '✨', '💯', '🎉', '🤪'].map((emoji) => (
            <button
              key={emoji}
              onClick={() => triggerEmojiReaction(emoji)}
              className="text-2xl hover:scale-125 hover:rotate-6 active:scale-90 transition-all cursor-pointer"
            >
              {emoji}
            </button>
          ))}
        </div>

      </main>
    </div>
  );
};
