import { useEffect } from "react";
import { MODES } from "./constants";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useTimer } from "./hooks/useTimer";
import Clock from "./components/Clock";
import ModeTabs from "./components/ModeTabs";
import TaskList from "./components/TaskList";


const today = () => new Date().toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(2, "0");

export default function App() {
  const [theme, setTheme] = useLocalStorage("tide-theme", null);
  const [tasks, setTasks] = useLocalStorage("tide-tasks", []);
  const [activeId, setActiveId] = useLocalStorage("tide-active", null);
  const [doneData, setDoneData] = useLocalStorage("tide-done", { date: today(), n: 0 });

  // Sessions reset each day.
  const done = doneData.date === today() ? doneData.n : 0;

  // Runs when a countdown ends. Returns the next mode index.
  function handleComplete(finishedMode) {
    if (finishedMode !== 0) return 0; // break over, back to focus

    const n = done + 1;
    setDoneData({ date: today(), n });
    if (activeId) {
      setTasks((list) =>
        list.map((t) => (t.id === activeId ? { ...t, pomos: t.pomos + 1 } : t))
      );
    }
    return n % 4 === 0 ? 2 : 1; // long break after every 4th session
  }

  const { mode, left, running, total, go, toggle } = useTimer(MODES, handleComplete);

  const active = tasks.find((t) => t.id === activeId);
  const dark = theme
    ? theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;

  // Apply the chosen theme to the page.
  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
  }, [theme]);

  // Show the countdown in the browser tab.
  useEffect(() => {
    document.title = `${pad(Math.floor(left / 60))}:${pad(left % 60)} ${MODES[mode].label} - Tide`;
  }, [left, mode]);

  // Space starts and pauses, unless you are typing or on a button.
  useEffect(() => {
    function onKey(e) {
      const tag = (e.target.tagName || "").toLowerCase();
      if (e.code === "Space" && !["input", "button", "textarea"].includes(tag)) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  function addTask(text) {
    const task = { id: Date.now(), text, done: false, pomos: 0 };
    setTasks((list) => [...list, task]);
    if (!activeId) setActiveId(task.id);
  }

  const toggleDone = (id) =>
    setTasks((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  function removeTask(id) {
    setTasks((list) => list.filter((t) => t.id !== id));
    if (activeId === id) setActiveId(null);
  }

  return (
    <div className="app" data-mode={MODES[mode].tone}>
      <div
        className="tide"
        style={{ height: `${(1 - left / total) * 100}%` }}
        aria-hidden="true"
      />

      <div className="wrap">
        <div className="top">
          <h1>Tide</h1>
          <button
            className="btn small ghost"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {dark ? "Light theme" : "Dark theme"}
          </button>
        </div>

        <main>
          <section className="timer" aria-label="Timer">
            <ModeTabs modes={MODES} mode={mode} onChange={go} />
            <Clock secs={left} />

            <div className="controls">
              <button className="btn primary" onClick={toggle}>
                {running ? "Pause" : "Start"}
              </button>
              <button className="btn" onClick={() => go(mode)}>Reset</button>
              <button className="btn" onClick={() => go(mode === 0 ? 1 : 0)}>Skip</button>
            </div>

            <p className="now">
              {mode === 0 ? (
                active ? (
                  <>Now: <strong>{active.text}</strong></>
                ) : (
                  "Pick a task below to focus on."
                )
              ) : (
                "Take a break. You earned it."
              )}
            </p>

            <div
              className="dots"
              role="img"
              aria-label={`${done % 4} of 4 sessions before a long break`}
            >
              {[0, 1, 2, 3].map((k) => (
                <i key={k} className={k < done % 4 ? "on" : ""} />
              ))}
              <span>Sessions today: {done}</span>
            </div>

            <p className="hint">Press Space to start or pause.</p>
          </section>

          <TaskList
            tasks={tasks}
            activeId={activeId}
            onAdd={addTask}
            onToggle={toggleDone}
            onFocus={setActiveId}
            onDelete={removeTask}
          />
        </main>
      </div>
    </div>
  );
}
