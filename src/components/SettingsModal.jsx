import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { FaCog } from 'react-icons/fa';

export default function SettingsModal({ show, onHide, onApply, currentSettings }) {
    const [minNumber, setMinNumber] = useState(currentSettings?.minNumber || 1);
    const [maxNumber, setMaxNumber] = useState(currentSettings?.maxNumber || 100);
    const [maxAttempts, setMaxAttempts] = useState(currentSettings?.maxAttempts || 10);

    const handleApply = () => {
        onApply({ minNumber, maxNumber, maxAttempts });
        onHide();
    };

    const inputStyle = {
        background: '#0d1117',
        border: '1px solid #2d3a4a',
        color: '#ffffff'
    };

    return (
        <Modal show={show} onHide={onHide} centered className="dark-modal">
            <Modal.Header closeButton style={{ background: '#1e2a3a', borderColor: '#2d3a4a' }}>
                <Modal.Title style={{ color: '#ffffff' }}>
                    <FaCog className="me-2" /> Game Settings
                </Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ background: '#1e2a3a', color: '#e5e7eb' }}>
                <Form>
                    <Form.Group className="mb-3">
                        <Form.Label>Minimum Number</Form.Label>
                        <Form.Control
                            type="number"
                            value={minNumber}
                            onChange={(e) => setMinNumber(parseInt(e.target.value, 10))}
                            min={1}
                            max={maxNumber - 1}
                            style={inputStyle}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Maximum Number</Form.Label>
                        <Form.Control
                            type="number"
                            value={maxNumber}
                            onChange={(e) => setMaxNumber(parseInt(e.target.value, 10))}
                            min={minNumber + 1}
                            max={1000}
                            style={inputStyle}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Maximum Attempts</Form.Label>
                        <Form.Control
                            type="number"
                            value={maxAttempts}
                            onChange={(e) => setMaxAttempts(parseInt(e.target.value, 10))}
                            min={3}
                            max={20}
                            style={inputStyle}
                        />
                    </Form.Group>
                </Form>

                <div className="mt-3 p-3" style={{ background: '#0d1117', borderRadius: '8px' }}>
                    <small className="text-muted">
                        💡 Tip: Increase the range for a harder challenge, or add more attempts for an easier game.
                    </small>
                </div>
            </Modal.Body>
            <Modal.Footer style={{ background: '#1e2a3a', borderColor: '#2d3a4a' }}>
                <Button variant="secondary" onClick={onHide}>
                    Cancel
                </Button>
                <Button
                    variant="primary"
                    onClick={handleApply}
                    style={{ background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', border: 'none' }}
                >
                    Apply & New Game
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
