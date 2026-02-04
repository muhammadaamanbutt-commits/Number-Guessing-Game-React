import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaFire, FaTrophy, FaGamepad, FaArrowRight } from 'react-icons/fa';
import './GamePage.css';

const API_URL = 'http://localhost:5005/api';

const GamePage = forwardRef(function GamePage({ settings = {} }, ref) {
    const { isAuthenticated } = useAuth();
    const [gameState, setGameState] = useState(null);
    const [guess, setGuess] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [stats, setStats] = useState({ currentStreak: 0, bestScore: null, totalGames: 0 });
    const [loading, setLoading] = useState(false);
    const [showGameOver, setShowGameOver] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            fetchStats();
            startNewGame();
        }
    }, [isAuthenticated]);

    // Expose startNewGame to parent via ref
    useImperativeHandle(ref, () => ({
        startNewGame: (customSettings) => startNewGame(customSettings)
    }));

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { Authorization: `Bearer ${token}` };
    };

    const fetchStats = async () => {
        try {
            const response = await axios.get(`${API_URL}/game/stats`, {
                headers: getAuthHeaders()
            });
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const startNewGame = async (customSettings) => {
        try {
            setLoading(true);
            setFeedback(null);
            setGuess('');
            setShowGameOver(false);

            const gameConfig = customSettings || settings;

            const response = await axios.post(`${API_URL}/game/start`, {
                minNumber: gameConfig.minNumber || 1,
                maxNumber: gameConfig.maxNumber || 100,
                maxAttempts: gameConfig.maxAttempts || 10
            }, {
                headers: getAuthHeaders()
            });

            setGameState({
                gameId: response.data.gameId,
                minNumber: response.data.minNumber,
                maxNumber: response.data.maxNumber,
                maxAttempts: response.data.maxAttempts,
                attemptsLeft: response.data.attemptsLeft,
                attemptsUsed: 0,
                status: 'active',
                guesses: []
            });
        } catch (error) {
            console.error('Failed to start game:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGuess = async (e) => {
        e.preventDefault();
        if (!guess || !gameState || gameState.status !== 'active') return;

        try {
            setLoading(true);
            const response = await axios.post(`${API_URL}/game/guess`, {
                gameId: gameState.gameId,
                guess: parseInt(guess, 10)
            }, {
                headers: getAuthHeaders()
            });

            setGameState(prev => ({
                ...prev,
                attemptsUsed: response.data.attemptsUsed,
                attemptsLeft: response.data.attemptsLeft,
                status: response.data.status,
                guesses: response.data.guesses,
                targetNumber: response.data.targetNumber
            }));

            setFeedback({
                type: response.data.hint,
                message: getFeedbackMessage(response.data.hint, response.data.targetNumber)
            });

            if (response.data.status !== 'active') {
                setShowGameOver(true);
                fetchStats();
            }

            setGuess('');
        } catch (error) {
            console.error('Failed to submit guess:', error);
            setFeedback({
                type: 'error',
                message: error.response?.data?.message || 'Failed to submit guess'
            });
        } finally {
            setLoading(false);
        }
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

    if (!isAuthenticated) {
        return (
            <div className="game-page">
                <h1 className="game-title">Guess the Number</h1>
                <p className="game-subtitle">Please login to play the game.</p>
            </div>
        );
    }

    const statusInfo = getStatusText();
    const attemptsPercent = gameState
        ? (gameState.attemptsLeft / gameState.maxAttempts) * 100
        : 100;

    return (
        <div className="game-page">
            <h1 className="game-title">Guess the Number</h1>
            <p className="game-subtitle">
                Focus your mind. Enter a number between <span className="highlight">1</span> and <span className="highlight">100</span> to break the code.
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
            {feedback && gameState?.status === 'active' && (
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
                        disabled={loading || gameState?.status !== 'active'}
                    />
                </div>
                <button
                    type="submit"
                    className="guess-btn"
                    disabled={loading || !guess || gameState?.status !== 'active'}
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
                        {stats.bestScore && <span className="unit">tries</span>}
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
                        <button className="play-again-btn" onClick={startNewGame}>
                            Play Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
});

export default GamePage;
