
import { useState } from 'react';
import { User, Save } from 'lucide-react';
import DataBackup from './DataBackup.jsx';

export default function Profile({
  profile,
  setProfile,
  onExportBackup,
  onImportBackup
}) {
  const [saved, setSaved] = useState(false);

  const updateField = (field, value) => {
    setProfile(current => ({
      ...current,
      [field]: value
    }));

    setSaved(false);
  };

  const saveProfile = () => {
    setSaved(true);
  };

  return (
    <section className="profile-page">

      <div className="panel profile-card">

        <div className="profile-heading">
          <div className="profile-avatar">
            {profile.photo ? (
              <img src={profile.photo} alt="Profil" />
            ) : (
              <User size={45} />
            )}
          </div>

          <div>
            <h2>
              {profile.firstName || 'Mon profil'}
              {' '}
              {profile.lastName}
            </h2>
            <p>Personnalise ton espace LifePilot</p>
          </div>
        </div>

        <div className="profile-form">

          <label htmlFor="profile-first-name">Prénom</label>
          <input
            id="profile-first-name"
            value={profile.firstName}
            onChange={e => updateField('firstName', e.target.value)}
            placeholder="Ton prénom"
          />

          <label htmlFor="profile-last-name">Nom</label>
          <input
            id="profile-last-name"
            value={profile.lastName}
            onChange={e => updateField('lastName', e.target.value)}
            placeholder="Ton nom"
          />

          <label htmlFor="profile-photo">Photo de profil (URL)</label>
          <input
            id="profile-photo"
            type="url"
            value={profile.photo}
            onChange={e => updateField('photo', e.target.value)}
            placeholder="https://exemple.com/photo.jpg"
          />

          <label htmlFor="profile-description">Description personnelle</label>
          <textarea
            id="profile-description"
            value={profile.description}
            onChange={e => updateField('description', e.target.value)}
            placeholder="Présente-toi en quelques mots..."
            rows="4"
          />

          <label htmlFor="profile-objective">Mon objectif principal</label>
          <input
            id="profile-objective"
            value={profile.objective}
            onChange={e => updateField('objective', e.target.value)}
            placeholder="Exemple : devenir plus organisé"
          />

          <button
            className="small-btn profile-save"
            onClick={saveProfile}
          >
            <Save size={17} />
            Enregistrer mon profil
          </button>

          {saved && (
            <p className="profile-success">
              Profil enregistré avec succès !
            </p>
          )}

        </div>

      </div>

      <DataBackup
        onExport={onExportBackup}
        onImport={onImportBackup}
      />

    </section>
  );
}
