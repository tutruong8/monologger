'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';

export default function DeleteButton({id}) {
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [message, setMessage] = useState('');
    const router = useRouter();

    async function handleClick() {
        if (!confirming) {
            setConfirming(true);
            return;
        }
        setDeleting(true);
        setMessage('');
        try {
            const response = await fetch(`/api/games/${id}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                setMessage('Deleted ✓');
                router.push('/games');
                router.refresh();
            } else {
                const data = await response.json();
                setMessage(data.error || 'Something went wrong');
                setConfirming(false);
            }
        } catch {
            setMessage("Couldn't delete, try again");
            setConfirming(false);
        } finally {
            setDeleting(false);
        }
    }
    return (
        <div>
            <p aria-live="polite">{message}</p>
            {confirming && !deleting && <p>Delete this game? This can&apos;t be undone.</p>}
            <button type="button" onClick={handleClick} disabled={deleting}>
                {deleting ? 'Deleting…' : confirming ? 'Confirm delete' : 'Delete'}
            </button>
            {confirming && !deleting && (
                <button type="button" onClick={() => setConfirming(false)}>
                    Cancel
                </button>
            )}
        </div>
    )
}