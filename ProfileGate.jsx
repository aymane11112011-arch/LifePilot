import React, { useState } from "react";
import { useProfile } from "./ProfileContext";

const AVATARS = ["🧭", "🚀", "🌿", "⚡", "🎯", "🧠", "🎨", "🔥"];

export function ProfileGate({ children }) {
  const {
    activeProfile,
    login,
    register,
    requestPasswordReset,
    resetPasswordWithCode,
  } = useProfile();

  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);

  const [resetStep, setResetStep] = useState(1); // 1: email, 2: code + new password
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [simulatedEmailBanner, setSimulatedEmailBanner] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (activeProfile) return children;

  const clearFeedback = () => {
    setError("");
    setMessage("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearFeedback();
    const res = await login({ email, password });
    if (res.error) setError(res.error);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    clearFeedback();
    const res = await register({ name, email, password, avatar });
    if (res.error) setError(res.error);
  };

  const handleSendResetCode = (e) => {
    e.preventDefault();
    clearFeedback();
    const res = requestPasswordReset(email);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSimulatedEmailBanner(
      `Simulation d'email envoyé à ${email} — Ton code : ${res.simulatedCode}`
    );
    setResetStep(2);
    setMessage("Un code à 6 chiffres a été généré (valable 10 min).");
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearFeedback();
    const res = await resetPasswordWithCode({
      email,
      code: resetCode,
      newPassword,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setSimulatedEmailBanner(null);
    setResetStep(1);
    setResetCode("");
    setNewPassword("");
    setPassword("");
    setMode("login");
    setMessage("Mot de passe mis à jour ! Tu peux maintenant te connecter.");
  };

  return (
    <div
      style={{
        maxWidth: 420,
        margin: "60px auto",
        padding: 28,
        border: "1px solid #e5e7eb",
        borderRadius: 16,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1 style={{ marginTop: 0, textAlign: "center" }}>LifePilot</h1>

      {/* Onglets Connexion / Inscription */}
      {mode !== "forgot" && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              clearFeedback();
            }}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 8,
              border: mode === "login" ? "2px solid #2563eb" : "1px solid #d1d5db",
              fontWeight: mode === "login" ? "bold" : "normal",
              cursor: "pointer",
            }}
          >
            Se connecter
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              clearFeedback();
            }}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 8,
              border: mode === "register" ? "2px solid #2563eb" : "1px solid #d1d5db",
              fontWeight: mode === "register" ? "bold" : "normal",
              cursor: "pointer",
            }}
          >
            Créer un compte
          </button>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: 10,
            marginBottom: 12,
            borderRadius: 8,
            background: "#fee2e2",
            color: "#991b1b",
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          style={{
            padding: 10,
            marginBottom: 12,
            borderRadius: 8,
            background: "#dcfce7",
            color: "#166534",
            fontSize: 14,
          }}
        >
          {message}
        </div>
      )}

      {simulatedEmailBanner && (
        <div
          style={{
            padding: 10,
            marginBottom: 12,
            borderRadius: 8,
            background: "#dbeafe",
            color: "#1e40af",
            fontSize: 13,
          }}
        >
          {simulatedEmailBanner}
        </div>
      )}

      {/* Formulaire CONNEXION */}
      {mode === "login" && (
        <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
          <input
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
          <button
            type="submit"
            style={{
              padding: 11,
              borderRadius: 8,
              border: "none",
              background: "#2563eb",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("forgot");
              setResetStep(1);
              clearFeedback();
            }}
            style={{
              background: "none",
              border: "none",
              color: "#2563eb",
              cursor: "pointer",
              fontSize: 14,
              marginTop: 4,
            }}
          >
            Mot de passe oublié ?
          </button>
        </form>
      )}

      {/* Formulaire INSCRIPTION */}
      {mode === "register" && (
        <form onSubmit={handleRegister} style={{ display: "grid", gap: 12 }}>
          <input
            type="text"
            placeholder="Nom / Pseudo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
          <input
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
          <input
            type="password"
            placeholder="Mot de passe (min. 8 caractères)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {AVATARS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setAvatar(item)}
                style={{
                  fontSize: 20,
                  padding: 6,
                  borderRadius: 8,
                  border: avatar === item ? "2px solid #2563eb" : "1px solid #d1d5db",
                  cursor: "pointer",
                }}
              >
                {item}
              </button>
            ))}
          </div>
          <button
            type="submit"
            style={{
              padding: 11,
              borderRadius: 8,
              border: "none",
              background: "#2563eb",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Créer mon compte
          </button>
        </form>
      )}

      {/* Formulaire MOT DE PASSE OUBLIÉ */}
      {mode === "forgot" && (
        <div style={{ display: "grid", gap: 12 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 18 }}>
            Récupération du mot de passe
          </h2>

          {resetStep === 1 ? (
            <form onSubmit={handleSendResetCode} style={{ display: "grid", gap: 12 }}>
              <input
                type="email"
                placeholder="Entre ton adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
              />
              <button
                type="submit"
                style={{
                  padding: 11,
                  borderRadius: 8,
                  border: "none",
                  background: "#2563eb",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Envoyer le code
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} style={{ display: "grid", gap: 12 }}>
              <input
                type="text"
                placeholder="Code à 6 chiffres"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                required
                style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
              />
              <input
                type="password"
                placeholder="Nouveau mot de passe (min. 8 caractères)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
                style={{ padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
              />
              <button
                type="submit"
                style={{
                  padding: 11,
                  borderRadius: 8,
                  border: "none",
                  background: "#2563eb",
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Changer le mot de passe
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => {
              setMode("login");
              setSimulatedEmailBanner(null);
              clearFeedback();
            }}
            style={{
              background: "none",
              border: "none",
              color: "#4b5563",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            ← Retour à la connexion
          </button>
        </div>
      )}
    </div>
  );
}
