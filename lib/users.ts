// Simple in-memory user store for demo purposes
// In production, this should be replaced with a proper database

export interface User {
  id: string;
  email: string;
  name: string;
  password: string; // In production, this should be hashed
}

// Default users for demo (passwords are plain text for demo purposes)
// In production, use bcrypt or similar to hash passwords
const users: User[] = [
  {
    id: "1",
    email: "tech1@example.com",
    name: "Tech User 1",
    password: "password123", // In production, this should be hashed
  },
  {
    id: "2",
    email: "tech2@example.com",
    name: "Tech User 2",
    password: "password123",
  },
  {
    id: "3",
    email: "admin@example.com",
    name: "Admin User",
    password: "admin123",
  },
];

export async function getUserByEmail(email: string): Promise<User | null> {
  return users.find((u) => u.email === email) || null;
}

export async function getUserById(id: string): Promise<User | null> {
  return users.find((u) => u.id === id) || null;
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  // For demo purposes, we're doing plain text comparison
  // In production, use bcrypt.compare(plainPassword, hashedPassword)
  return plainPassword === hashedPassword;
}

export async function createUser(
  email: string,
  name: string,
  password: string
): Promise<User> {
  const newUser: User = {
    id: Date.now().toString(),
    email,
    name,
    password, // In production, hash this with bcrypt
  };
  users.push(newUser);
  return newUser;
}

export function getAllUsers(): User[] {
  return users.map(({ password, ...user }) => ({
    ...user,
    password: "***", // Don't expose passwords
  })) as User[];
}


