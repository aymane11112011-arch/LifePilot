const ringColors = ['#b79cff', '#d2f66d', '#ffb779'];
const ringRadii = [56, 42, 28];
const ringThickness = 8;

export default function DailyRings({ tasks, habits, goals }) {
  const rings = [
    { label: 'Tâches', current: tasks.completed, total: tasks.total },
    { label: 'Habitudes', current: habits.completed, total: habits.total },
    { label: 'Objectifs', current: goals.completed, total: goals.total }
  ];
  const taskProgress = rings[0].total
    ? Math.round((rings[0].current / rings[0].total) * 100)
    : 0;

  return (
    <div className="daily-rings-card">
      <div className="daily-rings-heading">
        <div>
          <span className="rings-kicker">TON ÉQUILIBRE</span>
          <h2>Les anneaux du jour</h2>
        </div>
        <span className="rings-date">AUJOURD’HUI</span>
      </div>

      <div className="rings-content">
        <svg
          className="daily-rings-svg"
          viewBox="0 0 140 140"
          role="img"
          aria-label={`Progression du jour : ${rings.map(ring =>
            `${ring.label} ${ring.current} sur ${ring.total}`
          ).join(', ')}`}
        >
          {rings.map((ring, index) => {
            const radius = ringRadii[index];
            const circumference = 2 * Math.PI * radius;
            const progress = ring.total
              ? Math.min(ring.current / ring.total, 1)
              : 0;

            return (
              <g key={ring.label}>
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth={ringThickness}
                />
                <circle
                  className="daily-ring-progress"
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={ringColors[index]}
                  strokeWidth={ringThickness}
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  strokeLinecap="round"
                  transform="rotate(-90 70 70)"
                />
              </g>
            );
          })}
          <text x="70" y="67" className="ring-center-number">
            {taskProgress}%
          </text>
          <text x="70" y="83" className="ring-center-label">
            AVANCÉ
          </text>
        </svg>

        <div className="ring-legend">
          {rings.map((ring, index) => (
            <div className="ring-legend-item" key={ring.label}>
              <i style={{ backgroundColor: ringColors[index] }} />
              <span>{ring.label}</span>
              <strong>{ring.current}<small>/{ring.total}</small></strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
