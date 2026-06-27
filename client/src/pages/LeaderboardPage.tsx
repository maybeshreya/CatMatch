import { useResultStore } from '../store/resultStore';
import { useUserStore } from '../store/userStore';
import { Trophy, ArrowLeft, Heart } from 'lucide-react';

export const LeaderboardPage: React.FC = () => {
  const { leaderboard } = useResultStore();
  const { setView } = useUserStore();

  return (
    <div className="min-h-screen bg-neo-cream flex flex-col">
      {/* Header bar */}
      <header className="border-b-4 border-neo-dark bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <button 
          onClick={() => setView('lobby')}
          className="font-extrabold text-sm text-neo-dark flex items-center gap-1.5 hover:text-neo-orange transition-all cursor-pointer"
        >
          <ArrowLeft size={16} /> BACK HOME
        </button>

        <span className="font-extrabold text-xl tracking-wider text-neo-dark flex items-center gap-1">
          CATMATCH <Heart className="fill-neo-pink text-neo-pink" size={20} />
        </span>

        <nav className="flex items-center gap-6 font-bold text-neo-dark">
          <button onClick={() => setView('lobby')} className="hover:text-neo-orange transition-colors">Find Matches</button>
          <button onClick={() => setView('leaderboard')} className="text-neo-pink transition-colors">Leaderboard</button>
        </nav>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-12 flex flex-col items-center">
        
        {/* Title Banner */}
        <div className="bg-neo-yellow px-6 py-4 border-4 border-neo-dark neo-shadow flex items-center gap-3 mb-10 rotate-[-1deg] w-max">
          <Trophy className="fill-neo-dark text-neo-dark" size={32} />
          <h1 className="text-2xl md:text-3xl font-black text-neo-dark uppercase tracking-wider">
            All-Time Match Leaderboard
          </h1>
        </div>

        {/* Table frame */}
        <div className="w-full bg-white border-4 border-neo-dark neo-shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-4 border-neo-dark bg-neo-cream text-neo-dark font-black text-xs uppercase tracking-wider">
                  <th className="py-4 px-6 text-center w-16">Rank</th>
                  <th className="py-4 px-6">Room Code</th>
                  <th className="py-4 px-6">Match Partners</th>
                  <th className="py-4 px-6 text-center">Score</th>
                  <th className="py-4 px-6">Assigned Personality</th>
                  <th className="py-4 px-6 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-neo-dark font-bold text-sm text-stone-700">
                {leaderboard.map((item, index) => {
                  let rankStyle = 'bg-stone-100 text-stone-600 border border-stone-300';
                  if (index === 0) rankStyle = 'bg-neo-yellow text-neo-dark neo-border-sm';
                  if (index === 1) rankStyle = 'bg-neo-gray text-neo-dark neo-border-sm';
                  if (index === 2) rankStyle = 'bg-neo-orange/20 text-neo-orange border border-neo-orange/50';

                  return (
                    <tr key={item.roomCode + '-' + index} className="hover:bg-neo-cream/40 transition-colors">
                      {/* Rank */}
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-block w-8 h-8 rounded-full flex items-center justify-center font-black ${rankStyle}`}>
                          {index + 1}
                        </span>
                      </td>

                      {/* Room Code */}
                      <td className="py-4 px-6 font-black tracking-widest text-neo-pink">
                        #{item.roomCode}
                      </td>

                      {/* Partners */}
                      <td className="py-4 px-6 text-neo-dark">
                        {item.players.join(' & ')}
                      </td>

                      {/* Score */}
                      <td className="py-4 px-6 text-center font-black text-lg text-neo-dark">
                        {item.score}%
                      </td>

                      {/* Personality badge */}
                      <td className="py-4 px-6">
                        <span className="inline-block bg-neo-yellow/20 border border-neo-yellow text-neo-dark text-xs px-2.5 py-0.5 rounded-sm">
                          {item.personality}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-6 text-right text-xs text-stone-400">
                        {item.date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t-4 border-neo-dark py-4 text-center font-bold bg-white text-sm text-stone-500 mt-auto">
        CatMatch © 2026 · Built with whiskers.
      </footer>
    </div>
  );
};
