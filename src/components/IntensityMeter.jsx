import { getIntensityLabel } from '../lib/storiesApi';

export default function IntensityMeter({ level = 3, showLabel = false }) {
  const safeLevel = Math.min(5, Math.max(1, Number(level) || 3));

  return (
    <span
      className="story-meta-inline"
      title={`درجة الرعب: ${getIntensityLabel(safeLevel)} (${safeLevel}/5)`}
    >
      <span className="intensity-meter" aria-label={`درجة الرعب ${safeLevel} من 5`}>
        {[1, 2, 3, 4, 5].map((dot) => {
          const isFilled = dot <= safeLevel;
          const isAmber = safeLevel <= 2;
          return (
            <span
              key={dot}
              className={`intensity-dot ${isFilled ? 'filled' : ''} ${isAmber ? 'amber' : ''}`}
            />
          );
        })}
      </span>
      {showLabel && <span>{getIntensityLabel(safeLevel)}</span>}
    </span>
  );
}
