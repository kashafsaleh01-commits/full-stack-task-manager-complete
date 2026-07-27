import { useState } from "react";

function TaskItem({ task, isUpdating, isDeleting, onToggleTask, onEditTask, onDeleteTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);

  async function handleSave() {
    const trimmedTitle = editedTitle.trim();

    if (!trimmedTitle) {
      return;
    }

    const wasUpdated = await onEditTask(task.id, trimmedTitle);

    if (wasUpdated) {
      setIsEditing(false);
    }
  }

  function handleCancel() {
    setEditedTitle(task.title);
    setIsEditing(false);
  }

  return (
    <li className="task-item">
      {isEditing ? (
        <div className="edit-area">
          <input
            className="edit-input"
            value={editedTitle}
            onChange={(event) => setEditedTitle(event.target.value)}
            maxLength={100}
            autoFocus
            disabled={isUpdating}
          />
          <button type="button" className="save-button" onClick={handleSave} disabled={isUpdating}>
            {isUpdating ? "Saving..." : "Save"}
          </button>
          <button type="button" className="cancel-button" onClick={handleCancel} disabled={isUpdating}>
            Cancel
          </button>
        </div>
      ) : (
        <>
          <label className="task-title">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => onToggleTask(task)}
              disabled={isUpdating || isDeleting}
            />
            <span className={task.completed ? "completed" : ""}>{task.title}</span>
          </label>

          <div className="task-actions">
            <button
              type="button"
              className="edit-button"
              onClick={() => setIsEditing(true)}
              disabled={isUpdating || isDeleting}
            >
              Edit
            </button>
            <button
              type="button"
              className="delete-button"
              onClick={() => onDeleteTask(task.id)}
              disabled={isUpdating || isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default TaskItem;
