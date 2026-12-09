'use client';

import { useState } from 'react';

export default function AddButton({ igdbId, title }) {
    const [isAdding, setIsAdding] = useState(false);
    const [message, setMessage] = useState('');

    async function handleClick() {
        setIsAdding(true);
        setMessage('');

        try {
            const response = await fetch('/api/games', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ igdbId })
            });

            switch (response.status) {
                case 201:
                    setMessage('Added ✓');
                    break;
                case 409:
                    setMessage('Already in your collection');
                    break;
                case 401:
                    setMessage('Please sign in');
                    break;
                default: {
                    const result = await response.json();
                    setMessage(result.error || 'Something went wrong');
                }
            }
        } catch {
            setMessage('Could not add game, please try again');
        } finally {
            setIsAdding(false);
        }
    }

    return (
        <div>
            <button type="button" onClick={handleClick} disabled={isAdding} aria-label={`Add ${title}`}>
                {isAdding ? 'Adding...' : 'Add'}
            </button>
            <span aria-live="polite">{message}</span>
        </div>
    );
}