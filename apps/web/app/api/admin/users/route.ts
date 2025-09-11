import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "@thecueroom/schemas";
import { eq, desc, count, or, ilike } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET(request: NextRequest) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');
    const status = searchParams.get('status'); // 'verified', 'pending', 'all'
    
    const offset = (page - 1) * limit;

    // Build query conditions
    let whereConditions = [];
    
    if (search) {
      whereConditions.push(
        or(
          ilike(users.handle, `%${search}%`),
          ilike(users.email, `%${search}%`)
        )
      );
    }
    
    if (status === 'verified') {
      whereConditions.push(eq(users.verified, true));
    } else if (status === 'pending') {
      whereConditions.push(eq(users.verified, false));
    }

    // Get users with pagination
    const usersQuery = db
      .select({
        id: users.id,
        handle: users.handle,
        email: users.email,
        role: users.role,
        verified: users.verified,
        bio: users.bio,
        genres: users.genres,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    if (whereConditions.length > 0) {
      whereConditions.forEach(condition => {
        usersQuery.where(condition);
      });
    }

    const usersList = await usersQuery;

    // Get total count for pagination
    const totalQuery = db.select({ count: count() }).from(users);
    if (whereConditions.length > 0) {
      whereConditions.forEach(condition => {
        totalQuery.where(condition);
      });
    }
    
    const totalResult = await totalQuery;
    const total = totalResult[0]?.count || 0;

    return NextResponse.json({
      users: usersList,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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
    const { userId, updates } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Validate what fields can be updated by admin
    const allowedUpdates = {
      verified: updates.verified,
      role: updates.role,
      updatedAt: new Date(),
    };

    // Remove undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(allowedUpdates).filter(([, value]) => value !== undefined)
    );

    if (Object.keys(cleanUpdates).length === 0) {
      return NextResponse.json(
        { error: "No valid updates provided" },
        { status: 400 }
      );
    }

    const updatedUser = await db
      .update(users)
      .set(cleanUpdates)
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        handle: users.handle,
        email: users.email,
        role: users.role,
        verified: users.verified,
        updatedAt: users.updatedAt,
      });

    if (updatedUser.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "User updated successfully",
      user: updatedUser[0],
    });
  } catch (error) {
    console.error("Failed to update user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // In a real implementation, you might want to soft delete instead
    const deletedUser = await db
      .delete(users)
      .where(eq(users.id, userId))
      .returning({ id: users.id, handle: users.handle });

    if (deletedUser.length === 0) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "User deleted successfully",
      user: deletedUser[0],
    });
  } catch (error) {
    console.error("Failed to delete user:", error);
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    );
  }
}
