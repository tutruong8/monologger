'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';

export default function EntryForm({id, initialStatus, initialHours, initialRating, initialNotes}) {
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);
    const router = useRouter();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        const formData = new FormData(e.currentTarget);
        const status = formData.get('status');
        const hoursPlayed = Number(formData.get('hoursPlayed'));
        const rating = formData.get('rating') ? Number(formData.get('rating')) : null;
        const notes = formData.get('notes') || null;
        try {
            const response = await fetch(`/api/games/${id}`, {
                method: 'PUT',
                body: JSON.stringify({status, hoursPlayed, rating, notes}),
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (response.ok) {
                setMessage('Saved ✓');
                router.refresh();
            } else {
                const data = await response.json();
                setMessage(data.error || 'Something went wrong');
            }
        } catch {
            setMessage("Couldn't save, try again");
        } finally {
            setSaving(false);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="status">Status:</label>
            <select id="status" name="status" defaultValue={initialStatus} required>
                <option value="backlog">Backlog</option>
                <option value="playing">Playing</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
            </select>

            <label htmlFor="hoursPlayed">Hours Played:</label>
            <input type="number" id="hoursPlayed" name="hoursPlayed" defaultValue={initialHours} min="0" max="100000" step="0.1" required />

            <label htmlFor="rating">Rating (1-10):</label>
            <input type="number" id="rating" name="rating" defaultValue={initialRating ?? ''} min="1" max="10" />

            <label htmlFor="notes">Notes:</label>
            <textarea id="notes" name="notes" maxLength={2000} defaultValue={initialNotes ?? ''}></textarea>

            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            <p aria-live="polite">{message}</p>
        </form>
    )
}
