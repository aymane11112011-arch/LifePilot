import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2
} from 'lucide-react';
import EntryDialog from './EntryDialog.jsx';
import { formatDate, toDateKey } from '../src/dateUtils.js';
import { formatCount } from '../src/textUtils.js';

export default function Calendar({ events, setEvents, tasks }) {
  const [date, setDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(toDateKey());
  const [dialogOpen, setDialogOpen] = useState(false);

  const year = date.getFullYear();
  const month = date.getMonth();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = date.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric'
  });

  const monthEvents = useMemo(() =>
    events.filter(event => event.date.startsWith(monthKey))
      .sort((first, second) =>
        first.date.localeCompare(second.date) ||
        (first.time || '').localeCompare(second.time || '')
      ),
  [events, monthKey]);

  const monthTasks = tasks.filter(task =>
    !task.done && task.dueDate?.startsWith(monthKey)
  );

  const changeMonth = direction => {
    const nextMonth = new Date(year, month + direction, 1);
    setDate(nextMonth);
    setSelectedDate(toDateKey(nextMonth));
  };

  const addEvent = values => {
    const title = values.title.trim();
    if (!title) return;

    setEvents(current => [...current, {
      id: Date.now(),
      title,
      date: selectedDate,
      time: values.time || ''
    }]);
  };

  const deleteEvent = id => {
    setEvents(current => current.filter(event => event.id !== id));
  };

  const setToday = () => {
    const now = new Date();
    setDate(now);
    setSelectedDate(toDateKey(now));
  };

  return (
    <section className="calendar-layout">
      <div className="panel calendar-panel">
        <div className="panel-heading">
          <div>
            <h3>Mon calendrier</h3>
            <p>Les échéances de tes tâches et tes rendez-vous, au même endroit.</p>
          </div>
          <CalendarDays className="calendar-heading-icon" size={25} />
        </div>

        <div className="calendar-navigation">
          <button
            className="icon-button"
            onClick={() => changeMonth(-1)}
            aria-label="Mois précédent"
          >
            <ChevronLeft size={19} />
          </button>
          <h3>{monthName}</h3>
          <div className="calendar-nav-right">
            <button className="secondary-btn" onClick={setToday}>Aujourd’hui</button>
            <button
              className="icon-button"
              onClick={() => changeMonth(1)}
              aria-label="Mois suivant"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
            <div className="calendar-day-name" key={day}>{day}</div>
          ))}

          {Array.from({ length: offset }).map((_, index) => (
            <div className="calendar-empty-date" key={`empty-${index}`} />
          ))}

          {Array.from({ length: daysInMonth }, (_, index) => {
            const day = index + 1;
            const dayKey = toDateKey(new Date(year, month, day));
            const hasEvent = events.some(event => event.date === dayKey);
            const hasTask = monthTasks.some(task => task.dueDate === dayKey);
            const isToday = dayKey === toDateKey();

            return (
              <button
                className={`calendar-date ${isToday ? 'today-date' : ''} ${selectedDate === dayKey ? 'selected-date' : ''}`}
                key={dayKey}
                onClick={() => {
                  setSelectedDate(dayKey);
                  setDialogOpen(true);
                }}
                aria-label={`${formatDate(dayKey, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long'
                })}${hasEvent ? ', événement prévu' : ''}${hasTask ? ', tâche prévue' : ''}`}
                title="Ajouter un rendez-vous"
              >
                <span>{day}</span>
                {(hasEvent || hasTask) && (
                  <span className="calendar-markers" aria-hidden="true">
                    {hasEvent && <i className="event-dot" />}
                    {hasTask && <i className="task-dot" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span><i className="event-dot" /> Rendez-vous</span>
          <span><i className="task-dot" /> Échéance de tâche</span>
        </div>
      </div>

      <aside className="panel calendar-agenda">
        <div className="panel-heading">
          <div>
            <h3>Agenda du mois</h3>
            <p>
              {formatCount(
                monthEvents.length + monthTasks.length,
                'élément planifié',
                'éléments planifiés'
              )}
            </p>
          </div>
          <button
            className="small-btn"
            onClick={() => setDialogOpen(true)}
            aria-label="Ajouter un rendez-vous"
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {monthTasks.map(task => (
          <div className="calendar-agenda-item task-agenda-item" key={`task-${task.id}`}>
            <div className="agenda-date">
              <CheckSquare size={16} />
              <span>{formatDate(task.dueDate)}</span>
            </div>
            <div className="list-info">
              <strong>{task.title}</strong>
              <small>Échéance · {task.priority === 'high' ? 'Prioritaire' : 'Tâche'}</small>
            </div>
          </div>
        ))}

        {monthEvents.map(event => (
          <div className="calendar-agenda-item" key={event.id}>
            <div className="agenda-date">
              <CalendarDays size={16} />
              <span>{formatDate(event.date)}</span>
            </div>
            <div className="list-info">
              <strong>{event.title}</strong>
              <small>{event.time || 'Toute la journée'}</small>
            </div>
            <button
              className="delete-btn"
              onClick={() => deleteEvent(event.id)}
              aria-label={`Supprimer le rendez-vous : ${event.title}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        {monthEvents.length + monthTasks.length === 0 && (
          <p className="empty">Ton agenda est libre ce mois-ci. Clique sur un jour pour planifier quelque chose.</p>
        )}
      </aside>

      {dialogOpen && (
        <EntryDialog
          title="Ajouter un rendez-vous"
          description={`Prévu le ${formatDate(selectedDate, {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
          })}.`}
          fields={[
            {
              name: 'title',
              label: 'Nom du rendez-vous',
              placeholder: 'Ex. Rendez-vous chez le médecin',
              required: true,
              maxLength: 100
            },
            {
              name: 'time',
              label: 'Heure (facultative)',
              type: 'time'
            }
          ]}
          submitLabel="Ajouter à l’agenda"
          onSubmit={addEvent}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </section>
  );
}
