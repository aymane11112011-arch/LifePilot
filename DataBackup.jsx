import React, { useRef } from "react";
import { useProfile } from "./ProfileContext";

export default function DataBackup() {
  const { activeProfile, updateProfile } = useProfile();
  const fileInputRef = useRef(null);

  if (!activeProfile) return null;

  const prefix = `lifepilot_p_${activeProfile.id}_`;

  const handleExport = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        const moduleName = key.slice(prefix.length);
        try {
          data[moduleName] = JSON.parse(localStorage.getItem(key));
        } catch {
          data[moduleName] = localStorage.getItem(key);
        }
      }
    }

    const payload = JSON.stringify(
      {
        profile: {
          name: activeProfile.name,
          avatar: activeProfile.avatar,
          theme: activeProfile.theme,
        },
        data,
      },
      null,
      2
    );

    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lifepilot-${activeProfile.name}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (parsed.profile) {
          updateProfile(activeProfile.id, {
            name: parsed.profile.name || activeProfile.name,
            avatar: parsed.profile.avatar || activeProfile.avatar,
            theme: parsed.profile.theme || activeProfile.theme,
          });
        }
        if (parsed.data && typeof parsed.data === "object") {
          Object.entries(parsed.data).forEach(([moduleName, moduleValue]) => {
            localStorage.setItem(`${prefix}${moduleName}`, JSON.stringify(moduleValue));
          });
        }
      } catch {
        // JSON invalide
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <section style={{ marginBottom: 24 }}>
      <h2>Sauvegarde du profil</h2>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={handleExport}>
          Exporter JSON
        </button>
        <button type="button" onClick={() => fileInputRef.current?.click()}>
          Importer JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleImport}
          style={{ display: "none" }}
        />
      </div>
    </section>
  );
}
