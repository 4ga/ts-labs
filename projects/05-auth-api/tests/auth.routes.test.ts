import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app, resetUsers } from "../src/app";

describe("Auth API", () => {
  beforeEach(() => {
    resetUsers();
  });

  it("POST /auth/register creates a new user with hashed password", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({
        name: "Grace",
        email: "grace@example.com",
        password: "Password123!",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Grace");
    expect(res.body.email).toBe("grace@example.com");
    // Do not expose password or hash
    expect(res.body).not.toHaveProperty("password");
    expect(res.body).not.toHaveProperty("passwordHash");
  });

  it("POST /auth/register validates name, email, and password", async () => {
    // missing name
    let res = await request(app)
      .post("/auth/register")
      .send({
        email: "user@example.com",
        password: "Password123!",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("name");

    // invalid email
    res = await request(app)
      .post("/auth/register")
      .send({
        name: "Grace",
        email: "not-an-email",
        password: "Password123!",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("email");

    // weak password
    res = await request(app)
      .post("/auth/register")
      .send({
        name: "Grace",
        email: "grace@example.com",
        password: "short",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("password");
  });

  it("POST /auth/register rejects duplicate email", async () => {
    const body = {
      name: "Grace",
      email: "grace@example.com",
      password: "Password123!",
    };

    let res = await request(app)
      .post("/auth/register")
      .send(body)
      .set("Content-Type", "application/json");

    expect(res.status).toBe(201);

    res = await request(app)
      .post("/auth/register")
      .send(body)
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("email");
  });

  it("POST /auth/login logs in user with correct credentials", async () => {
    const body = {
      name: "Grace",
      email: "grace@example.com",
      password: "Password123!",
    };

    const registerRes = await request(app)
      .post("/auth/register")
      .send(body)
      .set("Content-Type", "application/json");

    expect(registerRes.status).toBe(201);

    const res = await request(app)
      .post("/auth/login")
      .send({
        email: "grace@example.com",
        password: "Password123!",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(200);
    expect(res.body.message.toLowerCase()).toContain("login");
    expect(res.body.user.email).toBe("grace@example.com");
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  it("POST /auth/login returns 401 for invalid credentials", async () => {
    const body = {
      name: "Grace",
      email: "grace@example.com",
      password: "Password123!",
    };

    const registerRes = await request(app)
      .post("/auth/register")
      .send(body)
      .set("Content-Type", "application/json");

    expect(registerRes.status).toBe(201);

    // wrong password
    let res = await request(app)
      .post("/auth/login")
      .send({
        email: "grace@example.com",
        password: "WrongPassword",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(401);
    expect(res.body.error.toLowerCase()).toContain("invalid");

    // unknown email
    res = await request(app)
      .post("/auth/login")
      .send({
        email: "unknown@example.com",
        password: "Password123!",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(401);
    expect(res.body.error.toLowerCase()).toContain("invalid");
  });

  it("POST /auth/login validates input", async () => {
    let res = await request(app)
      .post("/auth/login")
      .send({
        email: "grace@example.com",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("password");

    res = await request(app)
      .post("/auth/login")
      .send({
        password: "Password123!",
      })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error.toLowerCase()).toContain("email");
  });
});
