import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { FaFire, FaTrophy, FaGamepad, FaArrowRight } from 'react-icons/fa';
import './GamePage.css';

const GamePage = forwardRef(function GamePage({ settings = {} }, ref) {
    const [gameState, setGameState] = useState(null);
    const [guess, setGuess] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [stats, setStats] = useState({ currentStreak: 0, bestScore: null, totalGames: 0 });
    const [showGameOver, setShowGameOver] = useState(false);

    // Load stats from localStorage on mount
    useEffect(() => {
        const savedStats = localStorage.getItem('guessmaster_stats');
        if (savedStats) {
            try {
                setStats(JSON.parse(savedStats));
            } catch (e) {
                console.error('Failed to parse saved stats:', e);
            }
        }
        startNewGame();
    }, []);

    // Also restart game if settings change
    useEffect(() => {
        startNewGame();
    }, [settings.minNumber, settings.maxNumber, settings.maxAttempts]);

    // Expose startNewGame to parent via ref
    useImperativeHandle(ref, () => ({
        startNewGame: (customSettings) => startNewGame(customSettings)
    }));

    const startNewGame = (customSettings) => {
        const gameConfig = customSettings || settings;
        const min = gameConfig.minNumber !== undefined ? Number(gameConfig.minNumber) : 1;
        const max = gameConfig.maxNumber !== undefined ? Number(gameConfig.maxNumber) : 100;
        const maxAtt = gameConfig.maxAttempts !== undefined ? Number(gameConfig.maxAttempts) : 10;

        const target = Math.floor(Math.random() * (max - min + 1)) + min;

        setGameState({
            targetNumber: target,
            minNumber: min,
            maxNumber: max,
            maxAttempts: maxAtt,
            attemptsLeft: maxAtt,
            attemptsUsed: 0,
            status: 'active',
            guesses: []
        });
        setFeedback(null);
        setGuess('');
        setShowGameOver(false);
    };

    const handleGuess = (e) => {
        e.preventDefault();
        if (!guess || !gameState || gameState.status !== 'active') return;

        const numGuess = parseInt(guess, 10);
        if (isNaN(numGuess) || numGuess < gameState.minNumber || numGuess > gameState.maxNumber) {
            setFeedback({
                type: 'error',
                message: `Please enter a number between ${gameState.minNumber} and ${gameState.maxNumber}`
            });
            return;
        }

        const newAttemptsUsed = gameState.attemptsUsed + 1;
        const newGuesses = [...gameState.guesses, numGuess];
        let newStatus = 'active';
        let hint = '';

        if (numGuess === gameState.targetNumber) {
            newStatus = 'won';
            hint = 'correct';
            updateStats(true, newAttemptsUsed);
        } else if (newAttemptsUsed >= gameState.maxAttempts) {
            newStatus = 'lost';
            hint = numGuess < gameState.targetNumber ? 'higher' : 'lower';
            updateStats(false, newAttemptsUsed);
        } else {
            hint = numGuess < gameState.targetNumber ? 'higher' : 'lower';
        }

        setGameState(prev => ({
            ...prev,
            attemptsUsed: newAttemptsUsed,
            attemptsLeft: prev.maxAttempts - newAttemptsUsed,
            status: newStatus,
            guesses: newGuesses
        }));

        setFeedback({
            type: hint,
            message: getFeedbackMessage(hint, gameState.targetNumber)
        });

        if (newStatus !== 'active') {
            setShowGameOver(true);
        }

        setGuess('');
    };

    const updateStats = (won, attempts) => {
        setStats(prev => {
            const newStats = {
                totalGames: prev.totalGames + 1,
                currentStreak: won ? prev.currentStreak + 1 : 0,
                bestScore: won
                    ? (prev.bestScore === null || attempts < prev.bestScore ? attempts : prev.bestScore)
                    : prev.bestScore
            };
            localStorage.setItem('guessmaster_stats', JSON.stringify(newStats));
            return newStats;
        });
    };

    const getFeedbackMessage = (hint, targetNumber) => {
        switch (hint) {
            case 'higher':
                return '📈 Go higher! The number is larger.';
            case 'lower':
                return '📉 Go lower! The number is smaller.';
            case 'correct':
                return `🎉 Correct! The number was ${targetNumber}!`;
            default:
                return '';
        }
    };

    const getStatusText = () => {
        if (!gameState) return { title: 'Loading...', hint: 'Please wait' };
        if (gameState.status === 'won') return { title: 'You Won! 🎉', hint: 'Congratulations!' };
        if (gameState.status === 'lost') return { title: 'Game Over', hint: `The number was ${gameState.targetNumber}` };
        if (feedback?.type === 'higher') return { title: 'Too Low!', hint: 'Try a higher number' };
        if (feedback?.type === 'lower') return { title: 'Too High!', hint: 'Try a lower number' };
        return { title: 'Awaiting Input', hint: 'Make your best guess to proceed.' };
    };

    const statusInfo = getStatusText();
    const attemptsPercent = gameState
        ? (gameState.attemptsLeft / gameState.maxAttempts) * 100
        : 100;

    return (
        <div className="game-page">
            <h1 className="game-title">Guess the Number</h1>
            <p className="game-subtitle">
                Focus your mind. Enter a number between <span className="highlight">{gameState?.minNumber || 1}</span> and <span className="highlight">{gameState?.maxNumber || 100}</span> to break the code.
            </p>

            {/* Status Card */}
            <div className="status-card">
                <div className="status-info">
                    <div className="status-label">STATUS</div>
                    <div className="status-text">{statusInfo.title}</div>
                    <div className="status-hint">{statusInfo.hint}</div>
                </div>
                <div className="attempts-info">
                    <div className="attempts-label">
                        Attempts Left <span className="attempts-count">{gameState?.attemptsLeft || 0} / {gameState?.maxAttempts || 10}</span>
                    </div>
                    <div className="attempts-bar">
                        <div className="attempts-fill" style={{ width: `${attemptsPercent}%` }}></div>
                    </div>
                </div>
            </div>

            {/* Feedback Message */}
            {feedback && (
                <div className={`feedback-message ${feedback.type}`}>
                    {feedback.message}
                </div>
            )}

            {/* Input Area */}
            <form className="guess-input-area" onSubmit={handleGuess}>
                <div className="guess-input-wrapper">
                    <span className="hash-symbol">#</span>
                    <input
                        type="number"
                        className="guess-input"
                        placeholder="e.g. 42"
                        value={guess}
                        onChange={(e) => setGuess(e.target.value)}
                        min={gameState?.minNumber || 1}
                        max={gameState?.maxNumber || 100}
                        disabled={gameState?.status !== 'active'}
                    />
                </div>
                <button
                    type="submit"
                    className="guess-btn"
                    disabled={!guess || gameState?.status !== 'active'}
                >
                    Guess <FaArrowRight />
                </button>
            </form>

            {/* Stats Cards */}
            <div className="stats-container">
                <div className="stat-card">
                    <div className="stat-icon"><FaFire /></div>
                    <div className="stat-label">Current Streak</div>
                    <div className="stat-value">{stats.currentStreak}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><FaTrophy /></div>
                    <div className="stat-label">Best Score</div>
                    <div className="stat-value">
                        {stats.bestScore || '-'}
                        {stats.bestScore && <span className="unit"> tries</span>}
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon"><FaGamepad /></div>
                    <div className="stat-label">Total Games</div>
                    <div className="stat-value">{stats.totalGames}</div>
                </div>
            </div>

            {/* Game Over Modal */}
            {showGameOver && (
                <div className="game-over-overlay" onClick={() => setShowGameOver(false)}>
                    <div className={`game-over-modal ${gameState?.status}`} onClick={e => e.stopPropagation()}>
                        <h2>{gameState?.status === 'won' ? '🎉 You Won!' : '😔 Game Over'}</h2>
                        <p>
                            {gameState?.status === 'won'
                                ? `You guessed the number in ${gameState.attemptsUsed} tries!`
                                : `The number was ${gameState?.targetNumber}. Better luck next time!`
                            }
                        </p>
                        <button className="play-again-btn" onClick={() => startNewGame()}>
                            Play Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
});

export default GamePage;

