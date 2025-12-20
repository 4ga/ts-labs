import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app, resetUsers } from "../src/app";

describe("Users API", () => {
  beforeEach(() => {
    resetUsers();
  });

  it("POST /users creates a new user", async () => {
    const res = await request(app)
      .post("/users")
      .send({ name: "Grace", email: "grace@example.com" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Grace");
    expect(res.body.email).toBe("grace@example.com");
    expect(typeof res.body.id).toBe("string");
    expect(new Date(res.body.createdAt).getTime()).not.toBeNaN();
    expect(new Date(res.body.updatedAt).getTime()).not.toBeNaN();
  });

  it("POST /users validates name and email", async () => {
    // missing name
    let res = await request(app)
      .post("/users")
      .send({ email: "no-name@example.com" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("name");

    // invalid email
    res = await request(app)
      .post("/users")
      .send({ name: "Grace", email: "not-an-email" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("email");
  });

  it("GET /users returns paginated list", async () => {
    const usersToCreate = [
      { name: "User 1", email: "user1@example.com" },
      { name: "User 2", email: "user2@example.com" },
      { name: "User 3", email: "user3@example.com" },
    ];

    for (const u of usersToCreate) {
      const res = await request(app)
        .post("/users")
        .send(u)
        .set("Content-Type", "application/json");

      expect(res.status).toBe(201);
    }

    const res = await request(app).get("/users?page=1&limit=2");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
    expect(res.body.users.length).toBe(2);
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(2);
    expect(res.body.total).toBe(3);
  });

  it("GET /users uses defaults when pagination params missing", async () => {
    const resCreate = await request(app)
      .post("/users")
      .send({ name: "User 1", email: "user1@example.com" })
      .set("Content-Type", "application/json");

    expect(resCreate.status).toBe(201);

    const res = await request(app).get("/users");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
    expect(res.body.total).toBe(1);
    // We don't assert exact page/limit values here; just that response shape is correct
  });
  it("GET /users/:id returns a single user", async () => {
    const createRes = await request(app)
      .post("/users")
      .send({ name: "Grace", email: "grace@example.com" })
      .set("Content-Type", "application/json");

    expect(createRes.status).toBe(201);

    const id = createRes.body.id;

    const res = await request(app).get(`/users/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(id);
    expect(res.body.name).toBe("Grace");
    expect(res.body.email).toBe("grace@example.com");
  });

  it("GET /users/:id returns 404 when user not found", async () => {
    const res = await request(app).get("/users/nonexistent-id");

    expect(res.status).toBe(404);
    expect(res.body.error.toLowerCase()).toContain("not found");
  });

  it("PATCH /users/:id updates name and/or email", async () => {
    const createRes = await request(app)
      .post("/users")
      .send({ name: "Old Name", email: "old@example.com" })
      .set("Content-Type", "application/json");

    expect(createRes.status).toBe(201);
    const id = createRes.body.id;

    // Update name only
    let res = await request(app)
      .patch(`/users/${id}`)
      .send({ name: "New Name" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("New Name");
    expect(res.body.email).toBe("old@example.com");

    // Update email only
    res = await request(app)
      .patch(`/users/${id}`)
      .send({ email: "new@example.com" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("New Name");
    expect(res.body.email).toBe("new@example.com");
  });

  it("PATCH /users/:id validates input and handles missing user", async () => {
    const createRes = await request(app)
      .post("/users")
      .send({ name: "User", email: "user@example.com" })
      .set("Content-Type", "application/json");

    expect(createRes.status).toBe(201);
    const id = createRes.body.id;

    // invalid email
    let res = await request(app)
      .patch(`/users/${id}`)
      .send({ email: "not-an-email" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("email");

    // empty name
    res = await request(app)
      .patch(`/users/${id}`)
      .send({ name: "" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("name");

    // no fields to update
    res = await request(app)
      .patch(`/users/${id}`)
      .send({})
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("update");

    // missing user
    res = await request(app)
      .patch("/users/nonexistent-id")
      .send({ name: "New" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(404);
    expect(res.body.error.toLowerCase()).toContain("not found");
  });

  it("DELETE /users/:id deletes the user", async () => {
    const createRes = await request(app)
      .post("/users")
      .send({ name: "Delete Me", email: "deleteme@example.com" })
      .set("Content-Type", "application/json");

    expect(createRes.status).toBe(201);
    const id = createRes.body.id;

    // delete missing first
    let res = await request(app).delete("/users/nonexistent-id");
    expect(res.status).toBe(404);

    // delete real user
    res = await request(app).delete(`/users/${id}`);
    expect(res.status).toBe(204);

    // ensure it's gone
    const listRes = await request(app).get("/users");
    expect(listRes.status).toBe(200);
    expect(listRes.body.total).toBe(0);
  });
});
