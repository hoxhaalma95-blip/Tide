import { useState } from "react";

export default function TaskList({ tasks, activeId, onAdd, onToggle, onFocus, onDelete }) {
  const [text, setText] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText("");
  }

  return (
    <section className="card" aria-label="Tasks">
      <h2>Tasks</h2>

      <form className="add" onSubmit={handleSubmit}>
        <label className="sr" htmlFor="new-task">New task</label>
        <input
          id="new-task"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What are you working on?"
          maxLength={120}
        />
        <button className="btn primary" type="submit">Add task</button>
      </form>

      {tasks.length === 0 ? (
        <p className="empty">No tasks yet. Add one, then choose it to focus on.</p>
      ) : (
        <ul className="tasks">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? "done" : ""}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => onToggle(task.id)}
                />
                <span className="txt">{task.text}</span>
              </label>
              <span className="meta">
                {task.pomos} {task.pomos === 1 ? "session" : "sessions"}
              </span>
              <button
                className="btn small"
                aria-pressed={activeId === task.id}
                onClick={() => onFocus(task.id)}
              >
                {activeId === task.id ? "Focusing" : "Focus on this"}
              </button>
              <button
                className="btn small ghost"
                onClick={() => onDelete(task.id)}
                aria-label={`Delete task: ${task.text}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}