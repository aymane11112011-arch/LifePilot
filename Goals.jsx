
import { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import EntryDialog from './EntryDialog.jsx';

export default function Goals({ goals, setGoals }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const addGoal = values => {
    const title = values.title.trim();

    if (title) {
      setGoals(current => [
        ...current,
        { id: Date.now(), title, done: false }
      ]);
    }
  };

  const toggleGoal = id => {
    setGoals(current =>
      current.map(goal =>
        goal.id === id ? { ...goal, done: !goal.done } : goal
      )
    );
  };

  const deleteGoal = id => {
    setGoals(current => current.filter(goal => goal.id !== id));
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Mes objectifs</h3>
          <p>Chaque petit pas compte</p>
        </div>

        <button className="small-btn" onClick={() => setDialogOpen(true)}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {goals.map(goal => (
        <div className="list-row" key={goal.id}>
          <button
            className={`check ${goal.done ? 'checked' : ''}`}
            onClick={() => toggleGoal(goal.id)}
            aria-label={`${goal.done ? 'Marquer comme non atteint' : 'Marquer comme atteint'} : ${goal.title}`}
            aria-pressed={goal.done}
          >
            {goal.done && <Check size={15} />}
          </button>

          <div className="list-info">
            <strong className={goal.done ? 'done' : ''}>
              {goal.title}
            </strong>
          </div>

          <button
            className="delete-btn"
            onClick={() => deleteGoal(goal.id)}
            aria-label={`Supprimer l'objectif : ${goal.title}`}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}

      {goals.length === 0 && (
        <p className="empty">Ajoute ton premier objectif !</p>
      )}

      {dialogOpen && (
        <EntryDialog
          title="Définir un objectif"
          description="Choisis un objectif clair que tu pourras suivre."
          fields={[
            {
              name: 'title',
              label: 'Mon objectif',
              placeholder: 'Ex. Économiser pour un voyage',
              required: true,
              maxLength: 120
            }
          ]}
          submitLabel="Créer l’objectif"
          onSubmit={addGoal}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </section>
  );
}
