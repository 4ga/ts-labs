import express, { Request, Response } from "express";
import { createUser, isValidEmail, User } from "./user";

export const app = express();

app.use(express.json());

let users: User[] = [];

export function resetUsers() {
  users = [];
}

app.get("/users", (req: Request, res: Response) => {
  const pageParam = req.query.page as string | undefined;
  const limitParam = req.query.limit as string | undefined;

  let page = parseInt(pageParam ?? "", 10);
  let limit = parseInt(limitParam ?? "", 10);

  if (Number.isNaN(page) || page <= 0) page = 1;
  if (Number.isNaN(limit) || limit <= 0) limit = 10;

  const total = users.length;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const pageUsers = users.slice(startIndex, endIndex);

  return res.status(200).json({ users: pageUsers, page, limit, total });
});

app.post("/users", (req: Request, res: Response) => {
  const { name, email } = req.body;
  if (typeof name !== "string" || name.trim().length === 0)
    return res.status(400).json({ error: "Name is required" });
  if (!isValidEmail(email))
    return res.status(400).json({ error: "Invalid email" });

  const user = createUser(name.trim(), email.trim());
  users.push(user);

  return res.status(201).json(user);
});
