import React, { useState } from 'react';
import HowToPlayModal from './HowToPlayModal';
import SettingsModal from './SettingsModal';
import { BsBox } from 'react-icons/bs';
import { HiOutlineMenuAlt3 } from 'react-icons/hi';
import { IoClose } from 'react-icons/io5';
import './Navbar.css';

export default function Navbar({ onNewGame, onSettingsApply, gameSettings }) {
    const [showHowToPlay, setShowHowToPlay] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleSettingsApply = (settings) => {
        if (onSettingsApply) {
            onSettingsApply(settings);
        }
    };

    const toggleMobileMenu = () => {
        setMobileMenuOpen(prev => !prev);
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <>
            <nav className="navbar-custom">
                <div className="navbar-inner">
                    {/* Logo */}
                    <a href="/" className="navbar-brand">
                        <div className="brand-icon">
                            <BsBox />
                        </div>
                        <span>GuessMaster</span>
                    </a>

                    {/* Desktop Navigation Links & Actions */}
                    <div className="navbar-desktop">
                        <div className="nav-links">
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
                        <div className="nav-actions">
                            <button
                                className="btn-new-game"
                                onClick={onNewGame}
                            >
                                New Game
                            </button>
                        </div>
                    </div>

                    {/* Hamburger Button (Mobile Only) */}
                    <button
                        className="hamburger-btn"
                        onClick={toggleMobileMenu}
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <IoClose /> : <HiOutlineMenuAlt3 />}
                    </button>
                </div>

                {/* Mobile Menu Dropdown */}
                <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
                    <button
                        className="mobile-menu-item"
                        onClick={() => {
                            setShowHowToPlay(true);
                            closeMobileMenu();
                        }}
                    >
                        How to Play
                    </button>
                    <button
                        className="mobile-menu-item"
                        onClick={() => {
                            setShowSettings(true);
                            closeMobileMenu();
                        }}
                    >
                        Settings
                    </button>
                    <button
                        className="mobile-menu-item btn-new-game-mobile"
                        onClick={() => {
                            onNewGame();
                            closeMobileMenu();
                        }}
                    >
                        New Game
                    </button>
                </div>
            </nav>

            {/* Mobile menu overlay */}
            {mobileMenuOpen && (
                <div className="mobile-menu-overlay" onClick={closeMobileMenu} />
            )}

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
