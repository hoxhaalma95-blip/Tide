export default function Clock({ secs }) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const chars = [Math.floor(m / 10), m % 10, ":", Math.floor(s / 10), s % 10];

  return (
    <div className="clock" role="timer" aria-label={`${m} minutes ${s} seconds`}>
      {chars.map((c, i) => (
        <span key={i} className={c === ":" ? "c" : "d"} aria-hidden="true">
          {c}
        </span>
      ))}
    </div>
  );
}