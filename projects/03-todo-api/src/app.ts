import express, { Request, Response } from "express";
import {
  Todo,
  createTodo,
  editTodo,
  toggleTodo,
  deleteTodo,
  setTodoPriority,
  Priority,
} from "./todo";
export const app = express();
app.use(express.json());
let todos: Todo[] = [];
export function resetTodos() {
  todos = [];
}
function isPriority(value: unknown): value is Priority {
  return value === "low" || value === "medium" || value === "high";
}
app.get("/todos", (req: Request, res: Response) => {
  res.status(200).json(todos);
});
app.post("/todos", (req: Request, res: Response) => {
  const { title } = req.body;
  if (typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({ error: "Title is required" });
  }
  const todo = createTodo(title.trim());
  todos.push(todo);
  res.status(201).json(todo);
});
app.patch("/todos/:id/toggle", (req: Request, res: Response) => {
  try {
    const id = req.params.id.trim();
    const updatedTodos = toggleTodo(todos, id);
    todos = updatedTodos;
    const updatedTodo = todos.find((t) => t.id === id);
    if (!updatedTodo) {
      return res.status(500).json({ error: "Updated todo not found" });
    }
    return res.status(200).json(updatedTodo);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message === "Todo not found") {
      return res.status(404).json({ error: message });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});
app.patch("/todos/:id", (req: Request, res: Response) => {
  const id = req.params.id.trim();
  const { title } = req.body;
  if (typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({ error: "Title is required" });
  }
  try {
    const updatedTodos = editTodo(todos, id, req.body.title);
    todos = updatedTodos;
    const updatedTodo = todos.find((t) => t.id === id);
    if (!updatedTodo)
      return res.status(500).json({ error: "Updated todo not found" });
    return res.status(200).json(updatedTodo);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message === "Todo not found") {
      return res.status(404).json({ error: message });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});
app.patch("/todos/:id/priority", (req: Request, res: Response) => {
  const id = req.params.id.trim();
  const { priority } = req.body;
  if (!isPriority(priority)) {
    return res
      .status(400)
      .json({ error: "Invalid priority. Use low | medium | high" });
  }
  try {
    const updatedTodos = setTodoPriority(todos, id, priority);
    todos = updatedTodos;
    const updatedTodo = todos.find((t) => t.id === id);
    if (!updatedTodo) {
      return res.status(500).json({ error: "Updated todo not found" });
    }
    return res.status(200).json(updatedTodo);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message === "Todo not found") {
      return res.status(404).json({ error: message });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});
app.delete("/todos/:id", (req: Request, res: Response) => {
  const id = req.params.id.trim();
  try {
    const updatedTodos = deleteTodo(todos, id);
    todos = updatedTodos;
    return res.status(204).send();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message === "Todo not found") {
      return res.status(404).json({ error: message });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});
