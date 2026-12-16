import { useState } from 'react';
import { Download, FileUp, ShieldCheck } from 'lucide-react';
import { parseStoredDate } from '../src/dateUtils.js';
import { normalizeProgression } from '../src/progression.js';
import { formatCount } from '../src/textUtils.js';

const listFields = ['tasks', 'habits', 'expenses', 'goals', 'events'];

function hasUniqueIds(items) {
  const ids = items.map(item => `${typeof item.id}:${item.id}`);
  return items.every(item =>
    item.id !== undefined &&
    (typeof item.id === 'number' || typeof item.id === 'string')
  ) && new Set(ids).size === ids.length;
}

function validDate(value) {
  return value === '' || parseStoredDate(value) === value;
}

function validProgression(value) {
  const idLists = [
    'rewardedTaskIds',
    'rewardedHabitCheckins',
    'rewardedGoalIds',
    'rewardedFocusIds'
  ];

  return value &&
    Number.isSafeInteger(value.xp) &&
    value.xp >= 0 &&
    idLists.every(field =>
      Array.isArray(value[field]) &&
      value[field].every(id => typeof id === 'string')
    );
}

function validateBackup(backup) {
  if (
    !backup ||
    backup.format !== 'lifepilot-backup' ||
    backup.version !== 1 ||
    !backup.data
  ) {
    throw new Error('Ce fichier ne correspond pas à une sauvegarde LifePilot reconnue.');
  }

  const { data } = backup;
  if (
    !listFields.every(field => Array.isArray(data[field])) ||
    (data.focusSessions !== undefined && !Array.isArray(data.focusSessions))
  ) {
    throw new Error('La sauvegarde est incomplète ou contient des listes invalides.');
  }

  const focusSessions = data.focusSessions || [];
  const progressionIsValid = data.progression === undefined ||
    validProgression(data.progression);
  const recordsAreValid = data.tasks.every(task =>
    task &&
    typeof task.title === 'string' && task.title.trim() &&
    typeof task.done === 'boolean' &&
    ['high', 'medium', 'low'].includes(task.priority) &&
    validDate(task.dueDate)
  ) && data.habits.every(habit =>
    habit &&
    typeof habit.title === 'string' && habit.title.trim() &&
    Array.isArray(habit.completedDates) &&
    habit.completedDates.every(validDate)
  ) && data.expenses.every(expense =>
    expense &&
    typeof expense.title === 'string' && expense.title.trim() &&
    Number.isFinite(expense.amount) &&
    expense.amount >= 0 &&
    validDate(expense.date) &&
    typeof expense.category === 'string'
  ) && data.goals.every(goal =>
    goal &&
    typeof goal.title === 'string' && goal.title.trim() &&
    typeof goal.done === 'boolean'
  ) && data.events.every(event =>
    event &&
    typeof event.title === 'string' && event.title.trim() &&
    validDate(event.date) &&
    typeof event.time === 'string'
  ) && focusSessions.every(session =>
    session &&
    [15, 25, 50].includes(session.durationMinutes) &&
    typeof session.completedAt === 'string' &&
    Number.isFinite(Date.parse(session.completedAt)) &&
    typeof session.taskTitle === 'string'
  );

  if (
    !recordsAreValid ||
    !progressionIsValid ||
    !listFields.every(field => hasUniqueIds(data[field])) ||
    !hasUniqueIds(focusSessions)
  ) {
    throw new Error('Certaines données sont invalides ou comportent des identifiants en double.');
  }

  if (!data.profile || ![
    data.profile.firstName,
    data.profile.lastName,
    data.profile.description,
    data.profile.objective,
    data.profile.photo
  ].every(value => typeof value === 'string')) {
    throw new Error('Le profil inclus dans la sauvegarde est invalide.');
  }

  if (!Number.isFinite(data.monthlyLimit) || data.monthlyLimit < 0) {
    throw new Error('Le plafond mensuel inclus dans la sauvegarde est invalide.');
  }

  return {
    ...data,
    focusSessions,
    progression: normalizeProgression(data.progression)
  };
}

export default function DataBackup({ onExport, onImport }) {
  const [pendingData, setPendingData] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const readFile = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setError('');
    setStatus('');
    setPendingData(null);
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Le fichier dépasse la limite de 5 Mo.');
      return;
    }

    try {
      const backup = JSON.parse(await file.text());
      setPendingData(validateBackup(backup));
    } catch (reason) {
      setError(reason instanceof Error
        ? reason.message
        : 'Impossible de lire ce fichier de sauvegarde.');
    }
  };

  const restore = () => {
    if (!pendingData) return;
    onImport(pendingData);
    setPendingData(null);
    setStatus('Sauvegarde restaurée. Tes données sont maintenant à jour.');
  };

  const count = field => pendingData?.[field]?.length || 0;
  const restoreSummary = [
    formatCount(count('tasks'), 'tâche', 'tâches'),
    formatCount(count('habits'), 'habitude', 'habitudes'),
    formatCount(count('expenses'), 'dépense', 'dépenses'),
    formatCount(count('goals'), 'objectif', 'objectifs'),
    formatCount(count('events'), 'rendez-vous', 'rendez-vous'),
    formatCount(
      count('focusSessions'),
      'sprint de concentration',
      'sprints de concentration'
    )
  ];

  return (
    <section className="panel data-backup">
      <div className="panel-heading">
        <div>
          <h3>Sauvegarde et restauration</h3>
          <p>Garde une copie de tes données et restaure-la sur cet appareil.</p>
        </div>
        <ShieldCheck className="backup-icon" size={23} />
      </div>

      <div className="backup-actions">
        <button className="small-btn" onClick={onExport}>
          <Download size={16} /> Télécharger ma sauvegarde
        </button>
        <label className="secondary-btn backup-upload">
          <FileUp size={16} /> Choisir un fichier
          <input
            type="file"
            accept="application/json,.json"
            onChange={readFile}
          />
        </label>
      </div>

      <p className="backup-note">
        La sauvegarde contient tes tâches, habitudes, dépenses, objectifs,
        rendez-vous, historique de concentration et profil. Conserve le fichier
        dans un endroit privé.
      </p>

      {error && <p className="backup-message error" role="alert">{error}</p>}
      {status && <p className="backup-message success" role="status">{status}</p>}

      {pendingData && (
        <div className="backup-confirm" role="alert">
          <strong>Confirmer la restauration</strong>
          <p>
            Cette action remplacera les données actuelles de LifePilot sur cet
            appareil par celles du fichier : {restoreSummary.join(' · ')}.
          </p>
          <div className="backup-confirm-actions">
            <button
              className="secondary-btn"
              onClick={() => setPendingData(null)}
            >
              Annuler
            </button>
            <button className="small-btn" onClick={restore}>
              Remplacer et restaurer
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
