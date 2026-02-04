import React, { useRef, useState } from 'react'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import GamePage from './components/GamePage'

export default function App() {
  const gameRef = useRef(null);
  const [gameSettings, setGameSettings] = useState({
    minNumber: 1,
    maxNumber: 100,
    maxAttempts: 10
  });

  const handleNewGame = () => {
    if (gameRef.current?.startNewGame) {
      gameRef.current.startNewGame();
    }
  };

  const handleSettingsApply = (settings) => {
    setGameSettings(settings);
    if (gameRef.current?.startNewGame) {
      gameRef.current.startNewGame(settings);
    }
  };

  return (
    <AuthProvider>
      <div className="app">
        <Navbar
          onNewGame={handleNewGame}
          onSettingsApply={handleSettingsApply}
          gameSettings={gameSettings}
        />
        {/* Main content area */}
        <main className="main-content">
          <GamePage ref={gameRef} settings={gameSettings} />
        </main>
      </div>
    </AuthProvider>
  )
}
