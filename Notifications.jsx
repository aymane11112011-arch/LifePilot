
import { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X
} from 'lucide-react';
import { formatCount } from '../src/textUtils.js';

export default function Notifications({ tasks = [] }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('lifepilot_notifications') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      'lifepilot_notifications',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // Détecter les tâches terminées
  useEffect(() => {
    const completed = tasks.filter(task => task.done);

    completed.forEach(task => {
      const key = `lifepilot_notified_${task.id}`;

      if (localStorage.getItem(key)) return;

      const notification = {
        id: Date.now() + Math.random(),
        title: 'Tâche terminée !',
        message: `Bravo ! Tu as terminé : ${task.title}`,
        date: new Date().toLocaleString('fr-FR'),
        read: false
      };

      setNotifications(current => [
        notification,
        ...current
      ]);

      localStorage.setItem(key, 'true');
    });

  }, [tasks]);

  const unreadCount = notifications.filter(
    notification => !notification.read
  ).length;

  const markAllRead = () => {
    setNotifications(current =>
      current.map(notification => ({
        ...notification,
        read: true
      }))
    );
  };

  const deleteNotification = id => {
    setNotifications(current =>
      current.filter(notification => notification.id !== id)
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div className="notification-wrapper">

      <button
        className="notification-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Ouvrir les notifications"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="notification-backdrop"
            onClick={() => setIsOpen(false)}
          />

          <div className="notification-panel">

            <div className="notification-header">
              <div>
                <h3>Notifications</h3>
                <p>
                  {formatCount(unreadCount, 'notification non lue', 'notifications non lues')}
                </p>
              </div>

              <button onClick={() => setIsOpen(false)}>
                <X size={19} />
              </button>
            </div>

            <div className="notification-actions">
              <button onClick={markAllRead}>
                <CheckCheck size={15} />
                Tout lire
              </button>

              <button onClick={clearAll}>
                <Trash2 size={15} />
                Tout supprimer
              </button>
            </div>

            <div className="notification-list">

              {notifications.length === 0 ? (
                <div className="notification-empty">
                  <Bell size={30} />
                  <p>Aucune notification pour le moment.</p>
                </div>
              ) : (
                notifications.map(notification => (
                  <div
                    key={notification.id}
                    className={`notification-item ${
                      notification.read ? 'read' : 'unread'
                    }`}
                  >
                    <div className="notification-icon">
                      <Check size={18} />
                    </div>

                    <div className="notification-content">
                      <strong>{notification.title}</strong>
                      <p>{notification.message}</p>
                      <small>{notification.date}</small>
                    </div>

                    <button
                      className="notification-delete"
                      onClick={() =>
                        deleteNotification(notification.id)
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}

            </div>
          </div>
        </>
      )}

    </div>
  );
}
