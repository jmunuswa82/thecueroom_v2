import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);

// Database connection
const client = postgres(env.DATABASE_URL);
export const db = drizzle(client);

// For auth, we'll use a simple session-based approach
// In a full implementation, this would integrate with Supabase Auth
export interface AuthUser {
  id: string;
  handle: string;
  email: string;
  role: "artist" | "admin";
  verified: boolean;
}

export function getCurrentUser(): AuthUser | null {
  // Mock implementation - in real app this would check session/JWT
  return {
    id: "550e8400-e29b-41d4-a716-446655440000",
    handle: "djexample",
    email: "dj@example.com",
    role: "artist",
    verified: true,
  };
}

export function requireAuth(): AuthUser {
  const user = getCurrentUser();
  if (!user) {
    throw new Error("Authentication required");
  }
  return user;
}

export function requireAdmin(): AuthUser {
  const user = requireAuth();
  if (user.role !== "admin") {
    throw new Error("Admin access required");
  }
  return user;
}
