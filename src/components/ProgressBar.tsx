interface Props {
  readonly done: number;
  readonly total: number;
  readonly label: string;
}

export function ProgressBar({ done, total, label }: Props) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="bar">
      <progress value={done} max={total} aria-label={label} />
      <span>{percent}%</span>
    </div>
  );
}
