import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { FaGamepad, FaTrophy, FaLightbulb } from 'react-icons/fa';

export default function HowToPlayModal({ show, onHide }) {
    return (
        <Modal show={show} onHide={onHide} centered className="dark-modal">
            <Modal.Header closeButton style={{ background: '#1e2a3a', borderColor: '#2d3a4a' }}>
                <Modal.Title style={{ color: '#ffffff' }}>
                    <FaGamepad className="me-2" /> How to Play
                </Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ background: '#1e2a3a', color: '#e5e7eb' }}>
                <div className="mb-4">
                    <h5 style={{ color: '#3b82f6' }}><FaLightbulb className="me-2" /> Objective</h5>
                    <p>Guess the secret number between 1 and 100 in as few attempts as possible.</p>
                </div>

                <div className="mb-4">
                    <h5 style={{ color: '#3b82f6' }}>📝 Rules</h5>
                    <ul>
                        <li>You have <strong>10 attempts</strong> to guess the number</li>
                        <li>After each guess, you'll get a hint: <strong>Higher</strong> or <strong>Lower</strong></li>
                        <li>Win by guessing correctly before running out of attempts</li>
                    </ul>
                </div>

                <div className="mb-3">
                    <h5 style={{ color: '#3b82f6' }}><FaTrophy className="me-2" /> Scoring</h5>
                    <ul>
                        <li><strong>Best Score</strong>: Fewest attempts to win a game</li>
                        <li><strong>Current Streak</strong>: Consecutive wins</li>
                        <li><strong>Total Games</strong>: All games played</li>
                    </ul>
                </div>
            </Modal.Body>
            <Modal.Footer style={{ background: '#1e2a3a', borderColor: '#2d3a4a' }}>
                <Button
                    variant="primary"
                    onClick={onHide}
                    style={{ background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', border: 'none' }}
                >
                    Got it!
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
