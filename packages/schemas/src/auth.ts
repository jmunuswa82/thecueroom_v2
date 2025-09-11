import { z } from "zod";
import { validateEnv } from "@thecueroom/config/env";
import jwt from "jsonwebtoken";

const env = validateEnv(process.env);

// Auth token payload schema
export const tokenPayloadSchema = z.object({
  userId: z.string().uuid(),
  handle: z.string(),
  email: z.string().email(),
  role: z.enum(["artist", "admin"]),
  verified: z.boolean(),
  iat: z.number(),
  exp: z.number(),
});

export type TokenPayload = z.infer<typeof tokenPayloadSchema>;

// Session data schema
export const sessionSchema = z.object({
  user: z.object({
    id: z.string().uuid(),
    handle: z.string(),
    email: z.string().email(),
    role: z.enum(["artist", "admin"]),
    verified: z.boolean(),
  }),
  expiresAt: z.date(),
});

export type SessionData = z.infer<typeof sessionSchema>;

// JWT utilities
export function generateToken(user: {
  id: string;
  handle: string;
  email: string;
  role: "artist" | "admin";
  verified: boolean;
}): string {
  const payload: Omit<TokenPayload, "iat" | "exp"> = {
    userId: user.id,
    handle: user.handle,
    email: user.email,
    role: user.role,
    verified: user.verified,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: "7d", // 7 days
    issuer: "thecueroom",
    audience: "thecueroom-users",
  });
}

export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      issuer: "thecueroom",
      audience: "thecueroom-users",
    });
    
    return tokenPayloadSchema.parse(decoded);
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
}

export function refreshToken(currentToken: string): string {
  const payload = verifyToken(currentToken);
  
  // Check if token is still valid for at least 24 hours
  const timeUntilExpiry = payload.exp * 1000 - Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  
  if (timeUntilExpiry > oneDayMs) {
    // Token is still fresh, return the same token
    return currentToken;
  }
  
  // Generate new token
  return generateToken({
    id: payload.userId,
    handle: payload.handle,
    email: payload.email,
    role: payload.role,
    verified: payload.verified,
  });
}

// Password utilities (mock implementations)
export async function hashPassword(password: string): Promise<string> {
  // In a real implementation, use bcrypt or similar
  // For now, just return a mock hash
  return `hashed_${password}`;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // In a real implementation, use bcrypt.compare
  // For now, just check if it matches our mock format
  return hash === `hashed_${password}`;
}

// Rate limiting for authentication
const authAttempts = new Map<string, { count: number; resetTime: number }>();

export function checkAuthRateLimit(identifier: string, maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const record = authAttempts.get(identifier);
  
  if (!record || now > record.resetTime) {
    authAttempts.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (record.count >= maxAttempts) {
    return false;
  }
  
  record.count++;
  return true;
}

export function resetAuthRateLimit(identifier: string): void {
  authAttempts.delete(identifier);
}

export function getRemainingAuthAttempts(identifier: string, maxAttempts: number = 5): number {
  const record = authAttempts.get(identifier);
  if (!record || Date.now() > record.resetTime) {
    return maxAttempts;
  }
  return Math.max(0, maxAttempts - record.count);
}

// Session management
const activeSessions = new Map<string, SessionData>();

export function createSession(user: {
  id: string;
  handle: string;
  email: string;
  role: "artist" | "admin";
  verified: boolean;
}): string {
  const sessionId = generateSessionId();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  
  activeSessions.set(sessionId, {
    user,
    expiresAt,
  });
  
  return sessionId;
}

export function getSession(sessionId: string): SessionData | null {
  const session = activeSessions.get(sessionId);
  
  if (!session) {
    return null;
  }
  
  if (session.expiresAt < new Date()) {
    activeSessions.delete(sessionId);
    return null;
  }
  
  return session;
}

export function deleteSession(sessionId: string): void {
  activeSessions.delete(sessionId);
}

export function cleanupExpiredSessions(): void {
  const now = new Date();
  for (const [sessionId, session] of activeSessions.entries()) {
    if (session.expiresAt < now) {
      activeSessions.delete(sessionId);
    }
  }
}

function generateSessionId(): string {
  return Array.from({ length: 32 }, () => 
    Math.random().toString(36).charAt(2)
  ).join('');
}

// Permission helpers
export function hasPermission(
  user: TokenPayload | SessionData['user'],
  permission: "read" | "write" | "moderate" | "admin"
): boolean {
  if (!user.verified && permission !== "read") {
    return false;
  }
  
  switch (permission) {
    case "read":
      return true; // All users can read
    case "write":
      return user.verified; // Only verified users can write
    case "moderate":
      return user.role === "admin"; // Only admins can moderate
    case "admin":
      return user.role === "admin"; // Only admins have admin access
    default:
      return false;
  }
}

export function canEditContent(
  user: TokenPayload | SessionData['user'],
  contentAuthorId: string
): boolean {
  return user.userId === contentAuthorId || user.role === "admin";
}

export function canViewContent(
  user: TokenPayload | SessionData['user'],
  contentVisibility: "public" | "verified" | "admin"
): boolean {
  switch (contentVisibility) {
    case "public":
      return true;
    case "verified":
      return user.verified;
    case "admin":
      return user.role === "admin";
    default:
      return false;
  }
}
