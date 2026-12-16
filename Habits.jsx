
import { useState } from 'react';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import EntryDialog from './EntryDialog.jsx';
import { toDateKey } from '../src/dateUtils.js';
import { formatCount } from '../src/textUtils.js';

export default function Habits({ habits, setHabits }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const today = toDateKey();

  const addHabit = values => {
    const title = values.title.trim();
    if (!title) return;

    setHabits(current => [...current, {
      id: Date.now(),
      title,
      completedDates: []
    }]);
  };

  const toggleHabit = id => {
    setHabits(current => current.map(habit => {
      if (habit.id !== id) return habit;

      const completedDates = habit.completedDates || [];
      return {
        ...habit,
        completedDates: completedDates.includes(today)
          ? completedDates.filter(date => date !== today)
          : [...completedDates, today]
      };
    }));
  };

  const deleteHabit = id => {
    setHabits(current => current.filter(habit => habit.id !== id));
  };

  const getStreak = dates => {
    const completedDates = new Set(dates || []);
    const cursor = new Date();
    if (!completedDates.has(today)) cursor.setDate(cursor.getDate() - 1);

    let streak = 0;
    while (completedDates.has(toDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  };

  const completedToday = habits.filter(habit =>
    (habit.completedDates || []).includes(today)
  ).length;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Mes habitudes</h3>
          <p>
            {completedToday} sur {formatCount(habits.length, 'habitude', 'habitudes')}
            {' '}{habits.length === 1 ? 'validée' : 'validées'} aujourd’hui
          </p>
        </div>
        <button className="small-btn" onClick={() => setDialogOpen(true)}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {habits.map(habit => {
        const doneToday = (habit.completedDates || []).includes(today);
        const streak = getStreak(habit.completedDates);

        return (
          <div className="list-row" key={habit.id}>
          <button
            className={`check ${doneToday ? 'checked' : ''}`}
            onClick={() => toggleHabit(habit.id)}
            aria-label={`${doneToday ? 'Annuler la validation' : 'Valider'} : ${habit.title}`}
            aria-pressed={doneToday}
          >
            {doneToday && <Check size={15} />}
          </button>

          <div className="list-info">
            <strong className={doneToday ? 'done' : ''}>
              {habit.title}
            </strong>
            {streak > 0 && (
              <small className="habit-streak">
                <Flame size={12} />
                {formatCount(streak, 'jour', 'jours')} d’affilée
              </small>
            )}
          </div>

          <button
            className="delete-btn"
            onClick={() => deleteHabit(habit.id)}
            aria-label={`Supprimer l'habitude : ${habit.title}`}
          >
            <Trash2 size={17} />
          </button>
          </div>
        );
      })}
      {habits.length === 0 && (
        <p className="empty">Ajoute ton habitude !</p>
      )}

      {dialogOpen && (
        <EntryDialog
          title="Créer une habitude"
          description="Une petite action répétée peut faire une vraie différence."
          fields={[
            {
              name: 'title',
              label: 'Habitude',
              placeholder: 'Ex. Lire 10 minutes',
              required: true,
              maxLength: 80
            }
          ]}
          submitLabel="Créer l’habitude"
          onSubmit={addHabit}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </section>
  );
}
