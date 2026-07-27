import { useState } from "react";

function TaskForm({ onAddTask, isAdding }) {
  const [taskTitle, setTaskTitle] = useState("");
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = taskTitle.trim();

    if (!trimmedTitle) {
      setValidationError("Please enter a task title.");
      return;
    }

    setValidationError("");
    const wasAdded = await onAddTask(trimmedTitle);

    if (wasAdded) {
      setTaskTitle("");
    }
  }

  return (
    <div>
      <form className="task-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={taskTitle}
          onChange={(event) => {
            setTaskTitle(event.target.value);
            setValidationError("");
          }}
          placeholder="Enter a task"
          maxLength={100}
          disabled={isAdding}
        />
        <button type="submit" disabled={isAdding}>
          {isAdding ? "Adding..." : "Add Task"}
        </button>
      </form>
      {validationError && <p className="validation-message">{validationError}</p>}
    </div>
  );
}

export default TaskForm;
