import './ProgressBar.css';

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  color?: 'primary' | 'success';
}

export function ProgressBar({
  value,
  max,
  label,
  color = 'primary',
}: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`progress-fill progress-fill-${color}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
