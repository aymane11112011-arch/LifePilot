
import { Check, Trash2 } from 'lucide-react';
import { formatDate, toDateKey } from '../src/dateUtils.js';

export default function TaskList({ tasks, toggleTask, deleteTask }) {
  return (
    <div>
      {tasks.map(task => (
        <div className="list-row" key={task.id}>
          <button
            className={`check ${task.done ? 'checked' : ''}`}
            onClick={() => toggleTask(task.id)}
            aria-label={`${task.done ? 'Marquer comme non terminée' : 'Marquer comme terminée'} : ${task.title}`}
            aria-pressed={task.done}
          >
            {task.done && <Check size={15} />}
          </button>

          <div className="list-info">
            <strong className={task.done ? 'done' : ''}>
              {task.title}
            </strong>
            <div className="task-meta">
              <span className={`priority-badge ${task.priority || 'medium'}`}>
                {task.priority === 'high'
                  ? 'Prioritaire'
                  : task.priority === 'low'
                    ? 'Quand possible'
                    : 'Normal'}
              </span>
              {task.dueDate && (
                <small className={
                  !task.done && task.dueDate < toDateKey()
                    ? 'task-overdue'
                    : ''
                }>
                  {task.dueDate < toDateKey() && !task.done ? 'En retard · ' : 'Pour le '}
                  {formatDate(task.dueDate)}
                </small>
              )}
            </div>
          </div>

          <button
            className="delete-btn"
            onClick={() => deleteTask(task.id)}
            aria-label={`Supprimer la tâche : ${task.title}`}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}

      {tasks.length === 0 && (
        <p className="empty">Aucune tâche pour le moment.</p>
      )}
    </div>
  );
}
