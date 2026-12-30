import React, { useEffect, useMemo, useState } from 'react';
import {
  auth,
  clearSession,
  deleteNote,
  fetchNotes,
  getSession,
  saveSession,
  updateNote,
} from './api.js';

function AuthForm({ onDone }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await auth(mode, email, password);
      await saveSession(data);
      onDone(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h2>TabTrail</h2>
      <p className="muted">Remember why you opened every tab.</p>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input
        type="password"
        placeholder="Password (6+ chars)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <div className="error">{error}</div>}
      <button className="primary" disabled={busy}>
        {mode === 'login' ? 'Log in' : 'Create account'}
      </button>
      <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
      </button>
    </form>
  );
}

function NoteRow({ note, onChange, onRemove }) {
  const open = () => chrome.tabs.create({ url: note.url });
  const days = Math.floor((Date.now() - new Date(note.createdAt)) / 86400000);

  const setStatus = async (status, extra = {}) => {
    const updated = await updateNote(note._id, { status, ...extra });
    onChange(updated);
  };

  const snooze = () => {
    const until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    return setStatus('snoozed', { snoozeUntil: until });
  };

  return (
    <li className={`note ${note.status}`}>
      <div className="note-main" onClick={open} title={note.url}>
        <div className="note-title">{note.title || note.url}</div>
        <div className="muted small">
          {new URL(note.url).hostname} · {days === 0 ? 'today' : `${days}d ago`}
          {note.status !== 'active' && ` · ${note.status}`}
        </div>
      </div>
      <div className="actions">
        {note.status !== 'done' ? (
          <button onClick={() => setStatus('done')} title="Mark done">✓</button>
        ) : (
          <button onClick={() => setStatus('active')} title="Reopen">↺</button>
        )}
        {note.status === 'active' && <button onClick={snooze} title="Snooze 1 day">💤</button>}
        <button onClick={async () => { await deleteNote(note._id); onRemove(note._id); }} title="Delete">✕</button>
      </div>
    </li>
  );
}

function Dashboard({ session, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      fetchNotes(query).then(setNotes).catch((e) => setError(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const groups = useMemo(() => {
    const map = new Map();
    notes
      .filter((n) => showDone || n.status !== 'done')
      .forEach((n) => {
        const key = n.intent.trim().toLowerCase();
        if (!map.has(key)) map.set(key, { label: n.intent, items: [] });
        map.get(key).items.push(n);
      });
    return [...map.values()];
  }, [notes, showDone]);

  const replace = (updated) => setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));
  const remove = (id) => setNotes((prev) => prev.filter((n) => n._id !== id));

  return (
    <div className="dash">
      <header>
        <strong>TabTrail</strong>
        <button className="link" onClick={onLogout} title={session.email}>Log out</button>
      </header>

      <input
        className="search"
        placeholder="Search by intent, title or site…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <label className="muted small toggle">
        <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Show completed
      </label>

      {error && <div className="error">{error}</div>}
      {!groups.length && !error && <p className="muted empty">No tabs saved yet. Open a page and tell TabTrail why you're there.</p>}

      {groups.map((g) => (
        <section key={g.label}>
          <h3>{g.label} <span className="count">{g.items.length}</span></h3>
          <ul>
            {g.items.map((n) => (
              <NoteRow key={n._id} note={n} onChange={replace} onRemove={remove} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    getSession().then(setSession);
  }, []);

  if (session === undefined) return null;
  if (!session) return <AuthForm onDone={setSession} />;

  return (
    <Dashboard
      session={session}
      onLogout={async () => {
        await clearSession();
        setSession(null);
      }}
    />
  );
}
