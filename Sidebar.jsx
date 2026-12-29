import React from "react";
import { useProfile } from "./ProfileContext";

const NAV_ITEMS = [
  { id: "dashboard", label: "Tableau de bord", icon: "🏠" },
  { id: "tasks", label: "Tâches", icon: "✅" },
  { id: "habits", label: "Habitudes", icon: "🔁" },
  { id: "goals", label: "Objectifs", icon: "🎯" },
  { id: "budget", label: "Budget", icon: "💶" },
  { id: "calendar", label: "Calendrier", icon: "📅" },
  { id: "focus", label: "Focus", icon: "⏱️" },
  { id: "nutrition", label: "Nutrition & Sport", icon: "🥗" },
  { id: "stats", label: "Statistiques", icon: "📊" },
  { id: "backup", label: "Sauvegarde", icon: "💾" },
  { id: "profile", label: "Profil", icon: "👤" },
];

export default function Sidebar({ activeTab = "dashboard", onSelectTab = () => {} }) {
  const { activeProfile } = useProfile();

  return (
    <aside className="lp-sidebar">
      <div className="lp-sidebar-brand">
        <span className="lp-sidebar-logo">🧭</span>
        <span>LifePilot</span>
      </div>

      <nav className="lp-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`lp-nav-btn ${isActive ? "is-active" : ""}`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {activeProfile && (
        <div className="lp-sidebar-footer">
          <div className="lp-user-meta">
            <div className="lp-user-name">{activeProfile.avatar || "🧭"} {activeProfile.name}</div>
            <div className="lp-user-email">{activeProfile.email}</div>
          </div>
        </div>
      )}
    </aside>
  );
}
