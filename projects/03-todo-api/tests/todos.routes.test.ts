import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app, resetTodos } from "../src/app";

describe("Todos API", () => {
  beforeEach(() => {
    // Reset in-memory state before each test
    resetTodos();
  });

  it("GET /todos returns an empty list initially", async () => {
    const res = await request(app).get("/todos");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("POST /todos creates a new todo", async () => {
    const res = await request(app)
      .post("/todos")
      .send({ title: "Buy milk" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Buy milk");
    expect(res.body.completed).toBe(false);
    expect(res.body.priority).toBe("medium");
    expect(typeof res.body.id).toBe("string");
    expect(new Date(res.body.createdAt).getTime()).not.toBeNaN();
    expect(new Date(res.body.updatedAt).getTime()).not.toBeNaN();
  });

  it("GET /todos returns created todos", async () => {
    // create one todo first
    await request(app)
      .post("/todos")
      .send({ title: "Task 1" })
      .set("Content-Type", "application/json");

    const res = await request(app).get("/todos");

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe("Task 1");
    expect(res.body[0].completed).toBe(false);
  });

  it("POST /todos returns 400 when title is missing", async () => {
    const res = await request(app)
      .post("/todos")
      .send({})
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("title");
  });
  it("PATCH /todos/:id", async () => {
    const res = await request(app)
      .post("/todos")
      .send({ title: "Buy bread" })
      .set("Content-Type", "application/json");
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Buy bread");

    let update = await request(app)
      .patch(`/todos/${res.body.id}`)
      .send({ title: "New title" })
      .set("Content-Type", "application/json");

    expect(update.status).toBe(200);
    expect(update.body.title).toBe("New title");

    update = await request(app)
      .patch(`/todos/${res.body.id}`)
      .send({ title: "" })
      .set("Content-Type", "application/json");

    expect(update.status).toBe(400);

    update = await request(app)
      .patch(`/todos/di`)
      .send({ title: "New title" })
      .set("Content-Type", "application/json");
    expect(update.status).toBe(404);
  });

  it("PATCH /todos/:id/priority", async () => {
    const res = await request(app)
      .post("/todos")
      .send({ title: "Buy bread" })
      .set("Content-Type", "application/json");
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Buy bread");
    let update = await request(app)
      .patch(`/todos/${res.body.id}/priority`)
      .send({ priority: "high" })
      .set("Content-Type", "application/json");
    expect(update.status).toBe(200);
    expect(update.body.priority).toBe("high");
    update = await request(app)
      .patch(`/todos/${res.body.id}/priority`)
      .send({ priority: "urgent" })
      .set("Content-Type", "application/json");
    expect(update.status).toBe(400);
    expect(update.body.error.toLowerCase()).toContain("invalid priority");
    update = await request(app)
      .patch(`/todos/nonexistent/priority`)
      .send({ priority: "high" })
      .set("Content-Type", "application/json");
    expect(update.status).toBe(404);
    expect(update.body.error.toLowerCase()).toContain("todo not found");
  });

  it("DELETE /todos/:id", async () => {
    let res = await request(app)
      .post("/todos")
      .send({ title: "Buy bread" })
      .set("Content-Type", "application/json");
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Buy bread");
    let delTodo = await request(app).delete(`/todos/nonexistent`);
    expect(delTodo.status).toBe(404);
    let deleted = await request(app).delete(`/todos/${res.body.id}`);
    expect(deleted.status).toBe(204);
    res = await request(app).get("/todos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
