import bcrypt from "bcryptjs";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

function generateId(): string {
  return Math.random().toString(36).slice(2);
}

export function isValidEmail(email: string): boolean {
  if (typeof email !== "string") return false;
  if (!email.includes("@")) return false;
  if (!email.includes(".")) return false;
  if (email.indexOf("@") === 0) return false;
  if (email.lastIndexOf(".") < email.indexOf("@")) return false;
  if (email.lastIndexOf("@.") !== -1) return false;
  if (email.endsWith("@") || email.endsWith(".")) return false;
  return true;
}

export function isValidPassword(password: string): boolean {
  if (typeof password !== "string") return false;
  if (password.trim().length < 8) return false;

  return true;
}

export function hashPassword(plain: string): string {
  const saltRounds = 10;
  return bcrypt.hashSync(plain, saltRounds);
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}

export function createUser(
  name: string,
  email: string,
  passwordHash: string
): User {
  const now = new Date();
  return {
    id: generateId(),
    name,
    email,
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };
}
