import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { toDateKey } from '../src/dateUtils.js';
import { formatCount } from '../src/textUtils.js';

const presets = [15, 25, 50];

function readActiveSession() {
  try {
    const saved = JSON.parse(localStorage.getItem('lifepilot_active_focus') || 'null');
    if (
      saved &&
      Number.isFinite(saved.id) &&
      presets.includes(saved.durationMinutes) &&
      ['running', 'paused'].includes(saved.status) &&
      typeof saved.taskTitle === 'string' &&
      Number.isFinite(saved.remainingSeconds) &&
      saved.remainingSeconds >= 0 &&
      (saved.status === 'paused' || Number.isFinite(saved.endsAt))
    ) {
      return saved;
    }
  } catch (error) {
    console.error('Impossible de restaurer le minuteur :', error);
  }

  return null;
}

function getRemainingSeconds(session) {
  if (!session) return 25 * 60;
  if (session.status === 'paused') return session.remainingSeconds;
  return Math.max(0, Math.ceil((session.endsAt - Date.now()) / 1000));
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export default function FocusTimer({ tasks, focusSessions, onComplete }) {
  const [initialState] = useState(() => {
    const session = readActiveSession();
    return {
      session,
      duration: session?.durationMinutes || 25,
      remainingSeconds: getRemainingSeconds(session)
    };
  });
  const [activeSession, setActiveSession] = useState(initialState.session);
  const [duration, setDuration] = useState(initialState.duration);
  const [selectedTaskId, setSelectedTaskId] = useState(() =>
    tasks[0] ? String(tasks[0].id) : ''
  );
  const [remainingSeconds, setRemainingSeconds] = useState(initialState.remainingSeconds);
  const [message, setMessage] = useState('');
  const finishedSessionId = useRef(null);

  const todaySessions = focusSessions.filter(session =>
    toDateKey(new Date(session.completedAt)) === toDateKey()
  );
  const todayMinutes = todaySessions.reduce(
    (total, session) => total + session.durationMinutes,
    0
  );
  const progress = activeSession
    ? 1 - remainingSeconds / (activeSession.durationMinutes * 60)
    : 0;
  const circumference = 2 * Math.PI * 53;

  useEffect(() => {
    try {
      if (activeSession) {
        localStorage.setItem('lifepilot_active_focus', JSON.stringify(activeSession));
      } else {
        localStorage.removeItem('lifepilot_active_focus');
      }
    } catch (error) {
      console.error('Impossible d’enregistrer le minuteur :', error);
    }
  }, [activeSession]);

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'running') return undefined;

    const updateTimer = () => {
      const remaining = getRemainingSeconds(activeSession);
      setRemainingSeconds(remaining);

      if (remaining === 0 && finishedSessionId.current !== activeSession.id) {
        finishedSessionId.current = activeSession.id;
        setActiveSession(null);
        setRemainingSeconds(0);
        setMessage('Sprint terminé. Prends une petite pause, tu l’as méritée.');
        onComplete({
          id: activeSession.id,
          durationMinutes: activeSession.durationMinutes,
          taskTitle: activeSession.taskTitle,
          completedAt: new Date().toISOString()
        });
      }
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(intervalId);
  }, [activeSession, onComplete]);

  const startSession = () => {
    const selectedTask = tasks.find(task => String(task.id) === selectedTaskId);
    const durationSeconds = duration * 60;
    finishedSessionId.current = null;
    setMessage('');
    setRemainingSeconds(durationSeconds);
    setActiveSession({
      id: Date.now(),
      durationMinutes: duration,
      remainingSeconds: durationSeconds,
      endsAt: Date.now() + durationSeconds * 1000,
      status: 'running',
      taskTitle: selectedTask?.title || ''
    });
  };

  const pauseSession = () => {
    if (!activeSession || activeSession.status !== 'running') return;
    const remaining = getRemainingSeconds(activeSession);
    setRemainingSeconds(remaining);
    setActiveSession({
      ...activeSession,
      status: 'paused',
      remainingSeconds: remaining,
      endsAt: null
    });
  };

  const resumeSession = () => {
    if (!activeSession || activeSession.status !== 'paused') return;
    const remaining = Math.max(0, activeSession.remainingSeconds);
    setActiveSession({
      ...activeSession,
      status: 'running',
      remainingSeconds: remaining,
      endsAt: Date.now() + remaining * 1000
    });
  };

  const resetSession = () => {
    finishedSessionId.current = null;
    setActiveSession(null);
    setRemainingSeconds(duration * 60);
    setMessage('');
  };

  const changeDuration = value => {
    const nextDuration = Number(value);
    setDuration(nextDuration);
    setRemainingSeconds(nextDuration * 60);
    setMessage('');
  };

  return (
    <section className="panel focus-panel">
      <div className="panel-heading">
        <div>
          <h3>Mode concentration</h3>
          <p>Un sprint à la fois, sans pression.</p>
        </div>
        <div className="focus-heading-icon"><Timer size={18} /></div>
      </div>

      <label className="focus-task-field">
        <span>Je me concentre sur</span>
        <select
          value={selectedTaskId}
          disabled={Boolean(activeSession)}
          onChange={event => setSelectedTaskId(event.target.value)}
        >
          <option value="">Un moment pour moi</option>
          {tasks.map(task => (
            <option key={task.id} value={String(task.id)}>{task.title}</option>
          ))}
        </select>
      </label>

      <div className="focus-main">
        <div
          className="focus-dial"
          role="timer"
          aria-label={`Temps restant : ${formatTime(remainingSeconds)}`}
        >
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="focus-dial-track" cx="60" cy="60" r="53" />
            <circle
              className="focus-dial-progress"
              cx="60"
              cy="60"
              r="53"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - Math.max(0, Math.min(1, progress)))}
            />
          </svg>
          <strong>{formatTime(remainingSeconds)}</strong>
        </div>

        <div className="focus-details">
          <span className="focus-kicker">
            {activeSession?.status === 'paused' ? 'EN PAUSE' : 'TEMPS POUR TOI'}
          </span>
          <h4>
            {activeSession?.taskTitle || 'Retrouve ton rythme'}
          </h4>
          <p>
            {activeSession
              ? 'Une chose à la fois. Tu es exactement là où il faut.'
              : 'Choisis une durée et offre-toi un moment sans distraction.'}
          </p>
          <div className="focus-duration-options" aria-label="Durée du sprint">
            {presets.map(minutes => (
              <button
                type="button"
                key={minutes}
                className={duration === minutes ? 'selected' : ''}
                aria-pressed={duration === minutes}
                disabled={Boolean(activeSession)}
                onClick={() => changeDuration(minutes)}
              >
                {minutes} min
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="focus-controls">
        {!activeSession ? (
          <button className="focus-start" onClick={startSession}>
            <Play size={16} fill="currentColor" />
            Démarrer un sprint
          </button>
        ) : (
          <>
            <button
              className="focus-start"
              onClick={activeSession.status === 'running' ? pauseSession : resumeSession}
            >
              {activeSession.status === 'running'
                ? <><Pause size={16} fill="currentColor" /> Mettre en pause</>
                : <><Play size={16} fill="currentColor" /> Reprendre</>}
            </button>
            <button className="focus-reset" onClick={resetSession} aria-label="Réinitialiser le minuteur">
              <RotateCcw size={17} />
            </button>
          </>
        )}
        <span className="focus-today-count">
          {formatCount(todaySessions.length, 'sprint', 'sprints')} · {todayMinutes} min aujourd’hui
        </span>
      </div>

      {message && <p className="focus-message" role="status">{message}</p>}
    </section>
  );
}
