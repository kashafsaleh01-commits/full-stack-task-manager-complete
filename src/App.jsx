import { useEffect, useMemo, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load tasks.");
      }

      const data = await response.json();
      setTasks(data);
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  async function addTask(taskTitle) {
    setActionLoading("create");
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: taskTitle }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task could not be added.");
      }

      setTasks((currentTasks) => [...currentTasks, data]);
      return true;
    } catch (requestError) {
      setError(requestError.message || "Task could not be added.");
      return false;
    } finally {
      setActionLoading("");
    }
  }

  async function toggleTask(task) {
    setActionLoading(`update-${task.id}`);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task could not be updated.");
      }

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === data.id ? data : currentTask
        )
      );
    } catch (requestError) {
      setError(requestError.message || "Task could not be updated.");
    } finally {
      setActionLoading("");
    }
  }

  async function editTask(taskId, newTitle) {
    setActionLoading(`update-${taskId}`);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task could not be edited.");
      }

      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === data.id ? data : task))
      );
      return true;
    } catch (requestError) {
      setError(requestError.message || "Task could not be edited.");
      return false;
    } finally {
      setActionLoading("");
    }
  }

  async function deleteTask(taskId) {
    setActionLoading(`delete-${taskId}`);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${taskId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task could not be deleted.");
      }

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId)
      );
    } catch (requestError) {
      setError(requestError.message || "Task could not be deleted.");
    } finally {
      setActionLoading("");
    }
  }

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    if (filter === "completed") {
      return tasks.filter((task) => task.completed);
    }

    if (filter === "pending") {
      return tasks.filter((task) => !task.completed);
    }

    return tasks;
  }, [filter, tasks]);

  return (
    <div className="page">
      <main className="task-card">
        <header className="header">
          <div className="app-icon">✓</div>
          <div>
            <h1>Task Manager</h1>
            <p>A full-stack CRUD app built with React and Express.</p>
          </div>
        </header>

        <section className="stats">
          <div className="stat-box">
            <span className="stat-number">{tasks.length}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-box">
            <span className="stat-number">{completedTasks}</span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="stat-box">
            <span className="stat-number">{pendingTasks}</span>
            <span className="stat-label">Pending</span>
          </div>
        </section>

        <TaskForm onAddTask={addTask} isAdding={actionLoading === "create"} />

        {error && (
          <div className="error-message" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>×</button>
          </div>
        )}

        <section className="progress-section">
          <div className="progress-info">
            <span>Daily progress</span>
            <span>{progress}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </section>

        <section className="task-controls">
          <div className="filter-buttons">
            {[
              { value: "all", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "completed", label: "Completed" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                className={filter === option.value ? "filter-button active" : "filter-button"}
                onClick={() => setFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button type="button" className="refresh-button" onClick={loadTasks} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </section>

        <TaskList
          tasks={filteredTasks}
          loading={loading}
          filter={filter}
          actionLoading={actionLoading}
          onToggleTask={toggleTask}
          onEditTask={editTask}
          onDeleteTask={deleteTask}
        />

        <footer className="task-footer">
          {tasks.length === 0
            ? "Start by adding your first task."
            : `${completedTasks} of ${tasks.length} tasks completed`}
        </footer>
      </main>
    </div>
  );
}

export default App;
