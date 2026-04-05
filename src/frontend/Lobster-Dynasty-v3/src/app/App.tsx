import { useState } from 'react';
import { GameProvider } from './context/GameContext';
import { MainPage } from './pages/MainPage';
import { IntroScreen } from './components/IntroScreen';
import './styles/game.css';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <GameProvider>
      <div className="size-full" style={{ fontFamily: '"Noto Serif SC", "SimSun", "STSong", serif' }}>
        {showIntro ? (
          <IntroScreen onStart={() => setShowIntro(false)} />
        ) : (
          <MainPage />
        )}
      </div>
    </GameProvider>
  );
}
