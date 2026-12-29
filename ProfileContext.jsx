import React, { createContext, useContext, useEffect, useState } from 'react';

const ProfileContext = createContext(null);
const ACTIVE_ACCOUNT_KEY = 'lifepilot_active_account_id';

export function ProfileProvider({ children }) {
  const [accounts, setAccounts] = useState([]);
  const [activeAccountId, setActiveAccountId] = useState(() =>
    localStorage.getItem(ACTIVE_ACCOUNT_KEY) || null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les comptes depuis Netlify DB au démarrage
  useEffect(() => {
    let cancelled = false;

    async function loadAccounts() {
      try {
        const res = await fetch('/.netlify/functions/accounts');
        if (!res.ok) throw new Error('Impossible de charger les comptes');
        const list = await res.json();
        if (!cancelled) {
          setAccounts(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAccounts();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sauvegarder le compte actif dans localStorage
  useEffect(() => {
    if (activeAccountId) {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, activeAccountId);
    } else {
      localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
    }
  }, [activeAccountId]);

  const activeAccount =
    accounts.find((acc) => acc.id === activeAccountId) || null;

  // Créer ou mettre à jour un compte dans Netlify DB
  const saveAccount = async ({ id, name, email = null, data = {} }) => {
    const accountPayload = {
      id: id || crypto.randomUUID(),
      name: name.trim(),
      email: email ? email.trim() : null,
      data
    };

    const res = await fetch('/.netlify/functions/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(accountPayload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Échec de la sauvegarde du compte');
    }

    const saved = await res.json();

    setAccounts((prev) => {
      const exists = prev.some((acc) => acc.id === saved.id);
      if (exists) {
        return prev.map((acc) => (acc.id === saved.id ? saved : acc));
      }
      return [saved, ...prev];
    });

    setActiveAccountId(saved.id);
    return saved;
  };

  const selectAccount = (id) => {
    setActiveAccountId(id);
  };

  const logout = () => {
    setActiveAccountId(null);
  };

  return (
    <ProfileContext.Provider
      value={{
        accounts,
        activeAccount,
        activeAccountId,
        loading,
        error,
        saveAccount,
        selectAccount,
        logout
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile doit être utilisé dans un ProfileProvider');
  }
  return ctx;
}