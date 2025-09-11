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

const verifySchema = z.object({
  userId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  reason: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { userId, action, reason } = verifySchema.parse(body);

    if (action === "approve") {
      // Approve artist verification
      const updatedUser = await db
        .update(users)
        .set({ 
          verified: true,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
        .returning();

      if (updatedUser.length === 0) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        );
      }

      // In a real implementation, send approval email
      console.log(`Artist ${updatedUser[0].handle} approved for verification`);

      return NextResponse.json({
        message: "Artist approved successfully",
        user: updatedUser[0],
      });
    } else {
      // Reject artist verification
      // In a real implementation, you might want to store rejection reasons
      console.log(`Artist verification rejected for user ${userId}`, reason);
      
      // Send rejection email with reason
      return NextResponse.json({
        message: "Artist verification rejected",
        reason,
      });
    }
  } catch (error) {
    console.error("Verification error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Verification process failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Get pending verification requests
    const pendingUsers = await db
      .select({
        id: users.id,
        handle: users.handle,
        email: users.email,
        bio: users.bio,
        genres: users.genres,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.verified, false));

    return NextResponse.json(pendingUsers);
  } catch (error) {
    console.error("Failed to fetch pending verifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch pending verifications" },
      { status: 500 }
    );
  }
}
