import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "@thecueroom/schemas";
import { eq } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";
import { z } from "zod";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    // Find user by email
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user.length === 0) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // In a real implementation, you would:
    // 1. Hash the password and compare with stored hash
    // 2. Create a JWT token or session
    // 3. Set secure cookies
    
    // For now, we'll return user data (minus sensitive info)
    const { id, handle, email: userEmail, role, verified } = user[0];
    
    return NextResponse.json({
      user: {
        id,
        handle,
        email: userEmail,
        role,
        verified,
      },
      // In real implementation, include JWT token
      token: "mock-jwt-token",
    });
  } catch (error) {
    console.error("Login error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Get current user session
  // In a real implementation, this would validate JWT/session
  
  return NextResponse.json({
    user: {
      id: "550e8400-e29b-41d4-a716-446655440000",
      handle: "basslineBangalore",
      email: "bassline@underground.com",
      role: "artist",
      verified: true,
    },
  });
}

export async function DELETE() {
  // Logout - clear session/tokens
  const response = NextResponse.json({ message: "Logged out successfully" });
  
  // In a real implementation, clear secure cookies
  response.cookies.set("session", "", {
    expires: new Date(0),
    httpOnly: true,
    secure: true,
    sameSite: "strict",
  });
  
  return response;
}
