export type User = {
  id: string;
  name: string;
  email: string;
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

export function createUser(name: string, email: string): User {
  const now = new Date();
  const user: User = {
    id: generateId(),
    name,
    email,
    createdAt: now,
    updatedAt: now,
  };
  return user;
}
