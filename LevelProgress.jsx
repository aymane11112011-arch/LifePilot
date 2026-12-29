import React, { useMemo } from "react";
import { useProfileStorage } from "./useProfileStorage";

const RANKS = [
  { minLevel: 1, title: "Initié", badge: "🌱", color: "#34d399" },
  { minLevel: 3, title: "Éclaireur", badge: "🧭", color: "#60a5fa" },
  { minLevel: 6, title: "Athlète", badge: "⚡", color: "#a78bfa" },
  { minLevel: 10, title: "Stratège", badge: "🎯", color: "#f59e0b" },
  { minLevel: 15, title: "Architecte", badge: "🔮", color: "#f472b6" },
  { minLevel: 20, title: "Légende LifePilot", badge: "👑", color: "#fbbf24" },
];

const BADGES = [
  { id: "first_xp", label: "Premier pas", desc: "Gagner au moins 50 XP", check: (s) => s.totalXp >= 50 },
  { id: "streak_3", label: "Régularité", desc: "Série de 3 jours", check: (s) => (s.streakDays || 0) >= 3 },
  { id: "tasks_10", label: "Machine à tâches", desc: "10 actions dans l'historique", check: (s) => (s.history || []).length >= 10 },
  { id: "level_5", label: "Cap 5", desc: "Atteindre le niveau 5", check: (_, lvl) => lvl >= 5 },
];

export function computeLevelState(totalXp = 0) {
  const safeXp = Math.max(0, Number(totalXp) || 0);
  let level = 1;
  let remaining = safeXp;
  let needed = 120;

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = Math.round(120 + (level - 1) * 45 + Math.pow(level - 1, 1.35) * 8);
  }

  const prestige = Math.floor((level - 1) / 20);
  const rank = [...RANKS].reverse().find((r) => level >= r.minLevel) || RANKS[0];
  const percent = Math.min(100, Math.round((remaining / needed) * 100));

  return {
    level,
    prestige,
    xpInLevel: remaining,
    xpForNext: needed,
    percent,
    rank,
    totalXp: safeXp,
  };
}

export default function LevelProgress() {
  const [xpState] = useProfileStorage("xp_state", {
    totalXp: 0,
    streakDays: 0,
    combo: 0,
    history: [],
  });

  const info = useMemo(() => computeLevelState(xpState.totalXp), [xpState.totalXp]);
  const streakBonus = Math.min(0.5, (xpState.streakDays || 0) * 0.05);
  const comboBonus = Math.min(0.25, (xpState.combo || 0) * 0.05);
  const totalMultiplier = (1 + streakBonus + comboBonus).toFixed(2);

  const dailyQuests = [
    { label: "Valider 3 tâches", target: 3, current: Math.min(3, xpState.todayTasks || 0) },
    { label: "Gagner 120 XP aujourd'hui", target: 120, current: Math.min(120, xpState.todayXp || 0) },
    { label: "Maintenir la série", target: 1, current: (xpState.streakDays || 0) >= 1 ? 1 : 0 },
  ];

  return (
    <section className="lp-card lp-level-card">
      <div className="lp-level-top">
        <div>
          <div className="lp-rank-line">
            <span className="lp-rank-badge">{info.rank.badge}</span>
            <strong>Niveau {info.level}</strong>
            <span className="lp-pill" style={{ borderColor: info.rank.color, color: info.rank.color }}>
              {info.rank.title}
            </span>
            {info.prestige > 0 && <span className="lp-pill">✦ Prestige {info.prestige}</span>}
          </div>
          <div className="lp-muted">
            Multiplicateur actif : <strong>×{totalMultiplier}</strong> (Série {xpState.streakDays || 0}j • Combo {xpState.combo || 0})
          </div>
        </div>
        <div className="lp-xp-total">{info.totalXp} XP</div>
      </div>

      <div className="lp-progress-track">
        <div
          className="lp-progress-fill"
          style={{
            width: `${info.percent}%`,
            background: `linear-gradient(90deg, #6366f1, ${info.rank.color})`,
          }}
        />
      </div>
      <div className="lp-progress-meta">
        <span>{info.xpInLevel} / {info.xpForNext} XP vers le niveau {info.level + 1}</span>
        <span>{info.percent}%</span>
      </div>

      <div className="lp-quests-grid">
        {dailyQuests.map((q) => {
          const pct = Math.min(100, Math.round((q.current / q.target) * 100));
          return (
            <div key={q.label} className="lp-mini-box">
              <div className="lp-mini-head">
                <span>{q.label}</span>
                <span>{q.current}/{q.target}</span>
              </div>
              <div className="lp-progress-track sm">
                <div className="lp-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="lp-badges-row">
        {BADGES.map((b) => {
          const unlocked = b.check(xpState, info.level);
          return (
            <div key={b.id} className={`lp-badge-chip ${unlocked ? "is-unlocked" : ""}`} title={b.desc}>
              {unlocked ? "🏅" : "🔒"} {b.label}
            </div>
          );
        })}
      </div>
    </section>
  );
}
