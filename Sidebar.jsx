
import {
  LayoutDashboard,
  CheckSquare,
  Wallet,
  Target,
  Flame,
  X,
  CalendarDays,
  User,
  ChartNoAxesCombined
} from 'lucide-react';

const links = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Mes tâches', icon: CheckSquare },
  { id: 'budget', label: 'Mon budget', icon: Wallet },
  { id: 'habits', label: 'Mes habitudes', icon: Flame },
  { id: 'goals', label: 'Mes objectifs', icon: Target },
  { id: 'calendar', label: 'Calendrier', icon: CalendarDays },
  { id: 'statistics', label: 'Statistiques', icon: ChartNoAxesCombined },
  { id: 'profile', label: 'Mon profil', icon: User }
];

export default function Sidebar({ page, setPage, open, setOpen, profile }) {
  const fullName = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(' ') || 'Utilisateur';
  const initials = fullName === 'Utilisateur'
    ? 'U'
    : fullName.split(/\s+/).slice(0, 2).map(name => name[0]).join('').toUpperCase();

  return (
    <>
      {open && (
        <div
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={`sidebar ${open ? 'open' : ''}`}>

        <div className="brand">
          <img className="brand-icon" src="/lifepilot.svg" alt="" />
          <span className="brand-wordmark">Life<span>Pilot</span></span>

          <button
            className="close-sidebar"
            onClick={() => setOpen(false)}
            aria-label="Fermer le menu"
          >
            <X />
          </button>
        </div>

        <p className="nav-label">MENU PRINCIPAL</p>

        {links.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              aria-current={page === item.id ? 'page' : undefined}
              onClick={() => {
                setPage(item.id);
                setOpen(false);
              }}
            >
              <Icon size={19} />
              {item.label}
            </button>
          );
        })}

        <div className="sidebar-profile">
          {profile?.photo ? (
            <img className="avatar avatar-photo" src={profile.photo} alt="" />
          ) : (
            <div className="avatar">{initials}</div>
          )}
          <div>
            <strong>{fullName}</strong>
            <small>{profile?.objective || 'Mon espace personnel'}</small>
          </div>
        </div>

      </aside>
    </>
  );
}
