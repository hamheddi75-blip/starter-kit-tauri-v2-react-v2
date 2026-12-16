import { useEffect, useState } from 'react';

const LS_KEY = 'cda_starter_notes';

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export default function App() {
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<string[]>([]);
  const [status, setStatus] = useState<string>('');
  const isTauri = isTauriRuntime();

  useEffect(() => {
    async function loadNotes() {
      if (isTauri) {
        try {
          const { load } = await import('@tauri-apps/plugin-store');
          const store = await load('cda-notes.json', { defaults: { notes: [] }, autoSave: true });
          const saved = await store.get<string[]>('notes');
          if (Array.isArray(saved)) setNotes(saved);
          return;
        } catch {
          // Fallback localStorage si plugin indisponible
        }
      }
      try {
        const raw = localStorage.getItem(LS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) setNotes(parsed);
      } catch {
        setNotes([]);
      }
    }
    loadNotes();
  }, [isTauri]);

  async function saveNotes(next: string[]) {
    setNotes(next);
    if (isTauri) {
      try {
        const { load } = await import('@tauri-apps/plugin-store');
        const store = await load('cda-notes.json', { defaults: { notes: [] }, autoSave: true });
        await store.set('notes', next);
        await store.save();
        setStatus('Sauvegardé via @tauri-apps/plugin-store');
        return;
      } catch {
        // Fallback localStorage
      }
    }
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
      setStatus('Sauvegardé dans localStorage (mode navigateur)');
    } catch {
      setStatus('Impossible d’écrire dans localStorage (quota dépassé).');
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    const next = [note.trim(), ...notes];
    setNote('');
    await saveNotes(next);
  }

  async function handleRemove(index: number) {
    const next = notes.filter((_, i) => i !== index);
    await saveNotes(next);
  }

  async function handleNotify() {
    if (!isTauri) {
      setStatus('Notification native disponible lorsque l’app tourne dans Tauri Desktop ou Mobile.');
      return;
    }
    try {
      const notif = await import('@tauri-apps/plugin-notification');
      let granted = await notif.isPermissionGranted();
      if (!granted) {
        const permission = await notif.requestPermission();
        granted = permission === 'granted';
      }
      if (granted) {
        notif.sendNotification({
          title: 'CEFISI CDA Starter',
          body: 'Le plugin de notification Tauri v2 fonctionne.',
        });
        setStatus('Notification native envoyée.');
      } else {
        setStatus('Permission de notification refusée sur cet appareil.');
      }
    } catch (err) {
      setStatus(`Erreur notification : ${String(err)}`);
    }
  }

  return (
    <main className="app-shell">
      <header className="card">
        <div style={{ fontSize: 11, fontWeight: 700, color: '#13406A', textTransform: 'uppercase' }}>
          Starter Kit CDA • Vite + React + Tauri v2
        </div>
        <h1 style={{ fontSize: 20, margin: '6px 0 4px' }}>Bloc-notes Multiplateforme</h1>
        <p style={{ margin: 0, fontSize: 13, color: '#374351' }}>
          Environnement détecté :{' '}
          <strong>{isTauri ? 'Conteneur natif Tauri v2' : 'Navigateur Web (90 % du dev)'}</strong>
        </p>
      </header>

      <section className="card">
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8 }}>
          <input
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ajouter une note ou un mot..."
          />
          <button className="btn" type="submit">
            Ajouter
          </button>
        </form>

        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button className="btn btn-secondary" type="button" onClick={handleNotify}>
            Tester Notification Native
          </button>
        </div>

        {status && (
          <p style={{ margin: '10px 0 0', fontSize: 12, color: '#14532D', fontWeight: 600 }}>{status}</p>
        )}
      </section>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>Éléments enregistrés ({notes.length})</strong>
        {notes.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: '#5A6675' }}>Aucune note pour le moment.</p>
        ) : (
          <ul className="note-list">
            {notes.map((item, idx) => (
              <li key={idx} className="note-item">
                <span>{item}</span>
                <button type="button" className="btn-danger-sm" onClick={() => handleRemove(idx)}>
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
