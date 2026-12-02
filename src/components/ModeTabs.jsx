export default function ModeTabs({ modes, mode, onChange }) {
  return (
    <div className="tabs">
      {modes.map((m, i) => (
        <button
          key={m.label}
          className="tab"
          aria-pressed={mode === i}
          onClick={() => onChange(i)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}