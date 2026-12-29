import React, { useEffect, useState } from "react";
import { useProfile } from "./ProfileContext";

export default function Profile() {
  const { activeProfile, updateProfile, lockOrSwitchScreen } = useProfile();

  const [username, setUsername] = useState(activeProfile?.name || "");
  const [email, setEmail] = useState(activeProfile?.email || "");
  const [showPassword, setShowPassword] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setUsername(activeProfile?.name || "");
    setEmail(activeProfile?.email || "");
  }, [activeProfile]);

  if (!activeProfile) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const cleanName = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail) return;

    updateProfile(activeProfile.id, { name: cleanName, email: cleanEmail });
    setSavedMsg("Profil mis à jour.");
    setTimeout(() => setSavedMsg(""), 2500);
  };

  const handleLogout = () => {
    localStorage.removeItem("lifepilot_active_profile_id");
    lockOrSwitchScreen();
    window.dispatchEvent(new Event("lifepilot:auth-changed"));
  };

  return (
    <section className="lp-card" style={{ maxWidth: 520, display: "grid", gap: 18 }}>
      <div>
        <h2 style={{ margin: "0 0 4px" }}>Profil</h2>
        <p className="lp-muted" style={{ margin: 0 }}>
          Informations de ton compte connecté
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: "grid", gap: 14 }}>
        <div className="lp-field">
          <label htmlFor="lp-profile-username">Nom d'utilisateur</label>
          <input
            id="lp-profile-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="lp-field">
          <label htmlFor="lp-profile-email">Adresse email</label>
          <input
            id="lp-profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="lp-field">
          <label htmlFor="lp-profile-password">Mot de passe</label>
          <div className="lp-input-wrap">
            <input
              id="lp-profile-password"
              type={showPassword ? "text" : "password"}
              className="has-eye"
              value={showPassword ? "Hashé en sécurité (SHA-256)" : "••••••••••••"}
              readOnly
              aria-label="Mot de passe masqué"
            />
            <button
              type="button"
              className="lp-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              title={showPassword ? "Masquer" : "Afficher"}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>
          <span className="lp-muted" style={{ fontSize: 12 }}>
            Pour des raisons de sécurité, ton mot de passe reste masqué et hashé.
          </span>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button type="submit" className="lp-btn-accent">
            Enregistrer
          </button>
          {savedMsg && <span style={{ color: "#86efac", fontSize: 13 }}>{savedMsg}</span>}
        </div>
      </form>

      <div
        style={{
          marginTop: 8,
          paddingTop: 16,
          borderTop: "1px solid var(--lp-border)",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <button
          type="button"
          onClick={handleLogout}
          style={{
            padding: "10px 16px",
            borderRadius: 10,
            border: "none",
            background: "linear-gradient(135deg, #ef4444, #dc2626)",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Déconnexion
        </button>
      </div>
    </section>
  );
}
