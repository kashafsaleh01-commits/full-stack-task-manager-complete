import TaskItem from "./TaskItem.jsx";

function TaskList({ tasks, loading, filter, actionLoading, onToggleTask, onEditTask, onDeleteTask }) {
  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p>Loading tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    const message = filter === "all"
      ? "No tasks yet. Add a task above."
      : `No ${filter} tasks found.`;

    return <p className="empty-message">{message}</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isUpdating={actionLoading === `update-${task.id}`}
          isDeleting={actionLoading === `delete-${task.id}`}
          onToggleTask={onToggleTask}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
        />
      ))}
    </ul>
  );
}

export default TaskList;
