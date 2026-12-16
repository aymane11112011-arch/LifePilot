import { progressionLevel } from '../src/progression.js';

export default function LevelProgress({ xp }) {
  const { level, currentLevelXp, xpToNextLevel } = progressionLevel(xp);

  return (
    <section
      className="level-progress-card"
      aria-label={`Niveau ${level}, ${currentLevelXp} sur 100 XP vers le niveau suivant`}
    >
      <div className="level-emblem">
        <svg
          className="level-medal"
          viewBox="0 0 88 88"
          role="img"
          aria-label={`Médaille du niveau ${level}`}
        >
          <defs>
            <linearGradient id="level-ribbon" x1="20" y1="48" x2="65" y2="79" gradientUnits="userSpaceOnUse">
              <stop stopColor="#B79CFF" />
              <stop offset="1" stopColor="#6655D8" />
            </linearGradient>
            <linearGradient id="level-rim" x1="23" y1="15" x2="62" y2="62" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F4E3A0" />
              <stop offset=".52" stopColor="#D2F66D" />
              <stop offset="1" stopColor="#A887F2" />
            </linearGradient>
            <radialGradient id="level-face" cx="0" cy="0" r="1" gradientTransform="matrix(0 41 -41 0 35 18)" gradientUnits="userSpaceOnUse">
              <stop stopColor="#55457F" />
              <stop offset="1" stopColor="#211E30" />
            </radialGradient>
          </defs>
          <path d="m28 49-9 27 17-8 9 13 8-31-25-1Z" fill="url(#level-ribbon)" />
          <path d="m50 50 8 31 9-13 13 6-10-28-20 4Z" fill="url(#level-ribbon)" />
          <circle cx="44" cy="38" r="29" fill="#29223D" stroke="#8D78DB" strokeOpacity=".5" strokeWidth="1.5" />
          <circle cx="44" cy="38" r="24" fill="url(#level-face)" stroke="url(#level-rim)" strokeWidth="2.5" />
          <circle cx="44" cy="38" r="19.5" fill="none" stroke="white" strokeOpacity=".12" />
          <path d="m44 18 2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.4-4.4 2.4.8-5-3.6-3.5 5-.7L44 18Z" fill="#D2F66D" />
          <text
            x="44"
            y="47"
            fill="white"
            fontFamily="Inter, Arial, sans-serif"
            fontSize="22"
            fontWeight="800"
            textAnchor="middle"
          >
            {level}
          </text>
          <path d="m69 15 1.4 3.1 3.4.5-2.5 2.4.6 3.4-2.9-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5 1.5-3.1Z" fill="#D2F66D" />
          <circle cx="19" cy="31" r="2" fill="#B79CFF" />
        </svg>
      </div>

      <div className="level-content">
        <div className="level-heading">
          <div>
            <span>TA PROGRESSION</span>
            <h3>Niveau {level}</h3>
          </div>
          <strong className="level-total">{xp} XP</strong>
        </div>

        <div
          className="level-track"
          role="progressbar"
          aria-label={`Progression vers le niveau ${level + 1}`}
          aria-valuenow={currentLevelXp}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuetext={`${currentLevelXp} sur 100 XP`}
        >
          <span style={{ width: `${currentLevelXp}%` }} />
        </div>

        <div className="level-footer">
          <span>{currentLevelXp} / 100 XP</span>
          <span>{xpToNextLevel} XP pour le niveau {level + 1}</span>
        </div>

        <div className="level-rewards" aria-label="Récompenses">
          <span>+20 tâche terminée</span>
          <span>+10 habitude validée / jour</span>
          <span>+40 objectif atteint</span>
          <span>+15 sprint terminé</span>
        </div>
      </div>
    </section>
  );
}
