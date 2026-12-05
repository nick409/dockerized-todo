
import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);

  async function loadTasks() {
    const response = await fetch(`${API}/api/tasks`);
    if (!response.ok) throw new Error("Could not load tasks");
    setTasks(await response.json());
  }

  useEffect(() => {
    loadTasks().catch(console.error);

    const events = new EventSource(`${API}/api/events`);

    events.addEventListener("connected", () => {
      setConnected(true);
    });

    events.onopen = () => setConnected(true);
    events.onerror = () => setConnected(false);

    ["task-created", "task-updated", "task-deleted"].forEach(
      event => events.addEventListener(event, () => {
        loadTasks().catch(console.error);
      })
    );

    return () => events.close();
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!input.trim()) return;

    const response = await fetch(`${API}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: input })
    });

    if (!response.ok) return;

    setInput("");
    await loadTasks();
  }

  async function toggleTask(task) {
    await fetch(`${API}/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed })
    });

    await loadTasks();
  }

  async function deleteTask(id) {
    await fetch(`${API}/api/tasks/${id}`, {
      method: "DELETE"
    });

    await loadTasks();
  }

  const remaining = tasks.filter(task => !task.completed).length;

  return (
    <main className="container">
      <header>
        <div className="eyebrow">PERSONAL PRODUCTIVITY</div>
        <h1>Things to do<span>.</span></h1>
        <p>One task at a time. Make today count.</p>
      </header>

      <div className="status">
        <span className={connected ? "dot online" : "dot"} />
        {connected ? "Live synchronization active" : "Connecting to server..."}
      </div>

      <form onSubmit={addTask} className="task-form">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="What needs to be done?"
          maxLength={255}
        />
        <button type="submit">Add task +</button>
      </form>

      <section className="task-section">
        <div className="section-heading">
          <h2>Your tasks</h2>
          <span>{remaining} remaining</span>
        </div>

        {tasks.length === 0 ? (
          <div className="empty">Nothing here yet. Add your first task.</div>
        ) : (
          tasks.map(task => (
            <article className="task" key={task.id}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task)}
              />

              <span className={task.completed ? "completed" : ""}>
                {task.title}
              </span>

              <button
                className="delete"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </article>
          ))
        )}
      </section>

      <footer>Built with React, Node.js, PostgreSQL & Docker.</footer>
    </main>
  );
}
