import cors from "cors";
import express from "express";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const app = express();
const PORT = 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.join(__dirname, "data", "tasks.json");

// Allow frontend requests from any localhost port
app.use(cors());
app.use(express.json());

async function readTasks() {
  const fileContents = await readFile(dataFile, "utf8");
  return JSON.parse(fileContents);
}

async function saveTasks(tasks) {
  await writeFile(dataFile, JSON.stringify(tasks, null, 2));
}

// Check backend
app.get("/", (request, response) => {
  response.json({
    message: "Task Manager backend is running.",
  });
});

// Get all tasks
app.get("/api/tasks", async (request, response) => {
  try {
    const tasks = await readTasks();
    response.json(tasks);
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: "Tasks could not be loaded.",
    });
  }
});

// Add a new task
app.post("/api/tasks", async (request, response) => {
  try {
    const title = request.body.title?.trim();

    if (!title) {
      return response.status(400).json({
        message: "Task title is required.",
      });
    }

    const tasks = await readTasks();

    const newTask = {
      id: Date.now(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    tasks.push(newTask);
    await saveTasks(tasks);

    response.status(201).json(newTask);
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: "Task could not be created.",
    });
  }
});

// Update a task
app.put("/api/tasks/:id", async (request, response) => {
  try {
    const taskId = Number(request.params.id);
    const tasks = await readTasks();

    const taskIndex = tasks.findIndex((task) => task.id === taskId);

    if (taskIndex === -1) {
      return response.status(404).json({
        message: "Task not found.",
      });
    }

    const title = request.body.title;
    const completed = request.body.completed;

    if (title !== undefined && !title.trim()) {
      return response.status(400).json({
        message: "Task title cannot be empty.",
      });
    }

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...(title !== undefined && {
        title: title.trim(),
      }),
      ...(completed !== undefined && {
        completed: Boolean(completed),
      }),
      updatedAt: new Date().toISOString(),
    };

    await saveTasks(tasks);

    response.json(tasks[taskIndex]);
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: "Task could not be updated.",
    });
  }
});

// Delete a task
app.delete("/api/tasks/:id", async (request, response) => {
  try {
    const taskId = Number(request.params.id);
    const tasks = await readTasks();

    const taskExists = tasks.some((task) => task.id === taskId);

    if (!taskExists) {
      return response.status(404).json({
        message: "Task not found.",
      });
    }

    const remainingTasks = tasks.filter(
      (task) => task.id !== taskId
    );

    await saveTasks(remainingTasks);

    response.json({
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: "Task could not be deleted.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});