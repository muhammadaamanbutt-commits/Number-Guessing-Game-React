import React, { useState } from 'react';
import HowToPlayModal from './HowToPlayModal';
import SettingsModal from './SettingsModal';
import { BsBox } from 'react-icons/bs';
import './Navbar.css';

export default function Navbar({ onNewGame, onSettingsApply, gameSettings }) {
    const [showHowToPlay, setShowHowToPlay] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const handleSettingsApply = (settings) => {
        if (onSettingsApply) {
            onSettingsApply(settings);
        }
    };

    return (
        <>
            <nav className="navbar-custom">
                <div className="d-flex align-items-center justify-content-between w-100">
                    {/* Logo */}
                    <a href="/" className="navbar-brand">
                        <div className="brand-icon">
                            <BsBox />
                        </div>
                        <span>GuessMaster</span>
                    </a>

                    {/* Navigation Links & Actions */}
                    <div className="d-flex align-items-center">
                        {/* Nav Links */}
                        <div className="nav-links me-4">
                            <button
                                className="nav-link-custom"
                                onClick={() => setShowHowToPlay(true)}
                            >
                                How to Play
                            </button>
                            <button
                                className="nav-link-custom"
                                onClick={() => setShowSettings(true)}
                            >
                                Settings
                            </button>
                        </div>

                        {/* Actions */}
                        <div className="nav-actions">
                            <button
                                className="btn-new-game"
                                onClick={onNewGame}
                            >
                                New Game
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Modals */}
            <HowToPlayModal
                show={showHowToPlay}
                onHide={() => setShowHowToPlay(false)}
            />
            <SettingsModal
                show={showSettings}
                onHide={() => setShowSettings(false)}
                onApply={handleSettingsApply}
                currentSettings={gameSettings}
            />
        </>
    );
}

