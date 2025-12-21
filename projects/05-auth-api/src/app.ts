import express, { Request, Response } from "express";
import {
  User,
  createUser,
  hashPassword,
  verifyPassword,
  isValidEmail,
  isValidPassword,
} from "./auth";

export const app = express();

app.use(express.json());

let users: User[] = [];

export function resetUsers() {
  users = [];
}

app.post("/auth/register", (req: Request, res: Response) => {
  const { name, email, password } = req.body as {
    name?: string;
    email?: string;
    password?: string;
  };

  if (typeof name !== "string" || name.trim().length === 0)
    return res.status(400).json({ error: "Name is invalid" });

  if (typeof email !== "string" || !isValidEmail(email))
    return res.status(400).json({ error: "Email is invalid" });

  if (typeof password !== "string" || !isValidPassword(password))
    return res.status(400).json({ error: "Password is invalid" });

  const normalizedEmail = email.trim().toLowerCase();

  const duplicateEmail = users.some(
    (u) => u.email.toLowerCase() === normalizedEmail
  );

  if (duplicateEmail)
    return res.status(400).json({ error: "Email is already in use" });

  const passwordHash = hashPassword(password);
  const user = createUser(name.trim(), normalizedEmail, passwordHash);
  users.push(user);

  const { passwordHash: _hidden, ...publicUser } = user;

  return res.status(201).json(publicUser);
});

app.post("/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (typeof email !== "string" || !isValidEmail(email))
    return res.status(400).json({ error: "Email is required" });

  if (typeof password !== "string" || password.trim().length === 0)
    return res.status(400).json({ error: "Password is required" });

  const normalizedEmail = email.trim().toLowerCase();

  const user = users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash))
    return res.status(401).json({ error: "Invalid email or password" });

  const { passwordHash, ...publicUser } = user;

  return res
    .status(200)
    .json({ message: "Login successful", user: publicUser });
});
