import { useUserStore } from './store/userStore';
import { LobbyPage } from './pages/LobbyPage';
import { WaitingRoomPage } from './pages/WaitingRoomPage';
import { SwipePage } from './pages/SwipePage';
import { ResultsPage } from './pages/ResultsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';

function App() {
  const currentView = useUserStore((state) => state.currentView);

  switch (currentView) {
    case 'lobby':
      return <LobbyPage />;
    case 'waiting':
      return <WaitingRoomPage />;
    case 'swipe':
      return <SwipePage />;
    case 'results':
      return <ResultsPage />;
    case 'leaderboard':
      return <LeaderboardPage />;
    default:
      return <LobbyPage />;
  }
}

export default App;
