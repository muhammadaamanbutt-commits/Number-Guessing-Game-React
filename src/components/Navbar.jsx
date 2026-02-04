import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';
import HowToPlayModal from './HowToPlayModal';
import SettingsModal from './SettingsModal';
import { FiUser, FiLogOut, FiSettings } from 'react-icons/fi';
import { BsBox } from 'react-icons/bs';
import './Navbar.css';

export default function Navbar({ onNewGame, onSettingsApply, gameSettings }) {
    const { user, isAuthenticated, logout, loading } = useAuth();
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showHowToPlay, setShowHowToPlay] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSwitchToRegister = () => {
        setShowLoginModal(false);
        setShowRegisterModal(true);
    };

    const handleSwitchToLogin = () => {
        setShowRegisterModal(false);
        setShowLoginModal(true);
    };

    const handleLogout = async () => {
        await logout();
        setShowDropdown(false);
    };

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

                            {!loading && (
                                <>
                                    {isAuthenticated ? (
                                        /* Logged In: Show Profile Icon */
                                        <div className="profile-dropdown" ref={dropdownRef}>
                                            <div
                                                className="profile-icon"
                                                onClick={() => setShowDropdown(!showDropdown)}
                                            >
                                                <FiUser />
                                            </div>

                                            {showDropdown && (
                                                <div className="dropdown-menu-custom">
                                                    <div className="user-info">
                                                        <div className="user-name">{user?.name}</div>
                                                        <div className="user-email">{user?.email}</div>
                                                    </div>
                                                    <button
                                                        className="dropdown-item-custom"
                                                        onClick={() => {
                                                            setShowSettings(true);
                                                            setShowDropdown(false);
                                                        }}
                                                    >
                                                        <FiSettings /> Settings
                                                    </button>
                                                    <div className="dropdown-divider"></div>
                                                    <button
                                                        className="dropdown-item-custom"
                                                        onClick={handleLogout}
                                                    >
                                                        <FiLogOut /> Logout
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        /* Not Logged In: Show Login & Register Buttons */
                                        <>
                                            <button
                                                className="btn-login"
                                                onClick={() => setShowLoginModal(true)}
                                            >
                                                Login
                                            </button>
                                            <button
                                                className="btn-register"
                                                onClick={() => setShowRegisterModal(true)}
                                            >
                                                Register
                                            </button>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Modals */}
            <LoginModal
                show={showLoginModal}
                onHide={() => setShowLoginModal(false)}
                onSwitchToRegister={handleSwitchToRegister}
            />
            <RegisterModal
                show={showRegisterModal}
                onHide={() => setShowRegisterModal(false)}
                onSwitchToLogin={handleSwitchToLogin}
            />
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
