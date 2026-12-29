import React, { useMemo, useState } from "react";
import { useProfileStorage } from "./useProfileStorage";

const STARTER_TASKS = [
  { id: "t1", title: "Boire 2L d'eau dans la journée", category: "Nutrition", priority: "Normale", xp: 20, done: false },
  { id: "t2", title: "Séance sport / mobilité (25 min)", category: "Sport", priority: "Haute", xp: 45, done: false },
  { id: "t3", title: "Préparer un repas riche en protéines", category: "Nutrition", priority: "Normale", xp: 30, done: false },
  { id: "t4", title: "Vérifier les dépenses du jour", category: "Budget", priority: "Normale", xp: 25, done: false },
  { id: "t5", title: "Session focus sans téléphone (25 min)", category: "Focus", priority: "Haute", xp: 40, done: false },
  { id: "t6", title: "Ranger le bureau / espace de travail", category: "Perso", priority: "Basse", xp: 15, done: false },
  { id: "t7", title: "Lire 10 pages ou un article utile", category: "Apprentissage", priority: "Normale", xp: 25, done: false },
  { id: "t8", title: "Préparer la priorité n°1 de demain", category: "Organisation", priority: "Haute", xp: 30, done: false },
];

export default function TaskList({ onEarnXp = () => {} }) {
  const [tasks, setTasks] = useProfileStorage("tasks", STARTER_TASKS);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Perso");
  const [priority, setPriority] = useState("Normale");
  const [xp, setXp] = useState(30);

  const addTask = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    const xpValue = Math.max(10, Math.min(200, Number(xp) || 25));

    setTasks((prev) => [
      {
        id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: clean,
        category,
        priority,
        xp: xpValue,
        done: false,
      },
      ...prev,
    ]);
    setTitle("");
  };

  const toggleTask = (taskId) => {
    let earned = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextDone = !t.done;
        if (nextDone && !t.done) {
          earned = { xp: t.xp || 25, title: t.title };
        }
        return { ...t, done: nextDone };
      })
    );
    if (earned) {
      onEarnXp(earned.xp, `Tâche : ${earned.title}`, { isTask: true });
    }
  };

  const removeTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const restoreStarter = () => {
    setTasks((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const missing = STARTER_TASKS.filter((t) => !existingIds.has(t.id));
      return [...prev, ...missing];
    });
  };

  const visibleTasks = useMemo(() => {
    if (filter === "todo") return tasks.filter((t) => !t.done);
    if (filter === "done") return tasks.filter((t) => t.done);
    return tasks;
  }, [tasks, filter]);

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <section className="lp-card">
      <div className="lp-section-head">
        <div>
          <h2>Tâches ({doneCount}/{tasks.length})</h2>
          <p className="lp-muted">Ajoute tes propres tâches ou coche celles déjà proposées pour gagner de l'XP.</p>
        </div>
        <div className="lp-filters">
          <button type="button" className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>Toutes</button>
          <button type="button" className={filter === "todo" ? "is-active" : ""} onClick={() => setFilter("todo")}>À faire</button>
          <button type="button" className={filter === "done" ? "is-active" : ""} onClick={() => setFilter("done")}>Terminées</button>
          <button type="button" onClick={restoreStarter}>+ Modèles</button>
        </div>
      </div>

      <form onSubmit={addTask} className="lp-task-form">
        <input
          type="text"
          placeholder="Nouvelle tâche (ex. Faire les courses sport)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Perso</option>
          <option>Sport</option>
          <option>Nutrition</option>
          <option>Budget</option>
          <option>Focus</option>
          <option>Organisation</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>Basse</option>
          <option>Normale</option>
          <option>Haute</option>
        </select>
        <input
          type="number"
          min={10}
          max={200}
          step={5}
          value={xp}
          onChange={(e) => setXp(e.target.value)}
          title="XP"
          style={{ width: 84 }}
        />
        <button type="submit" className="lp-btn-accent">Ajouter</button>
      </form>

      <div className="lp-task-list">
        {visibleTasks.map((task) => (
          <div key={task.id} className={`lp-task-row ${task.done ? "is-done" : ""}`}>
            <label className="lp-task-check">
              <input type="checkbox" checked={Boolean(task.done)} onChange={() => toggleTask(task.id)} />
              <span className="lp-task-title">{task.title}</span>
            </label>
            <div className="lp-task-meta">
              <span className="lp-tag">{task.category}</span>
              <span className="lp-tag">{task.priority}</span>
              <span className="lp-xp-tag">+{task.xp || 25} XP</span>
              <button type="button" className="lp-icon-btn" onClick={() => removeTask(task.id)} aria-label="Supprimer">✕</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
