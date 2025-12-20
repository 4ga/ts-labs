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
});
