import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, posts, reports } from "@thecueroom/schemas";
import { eq, count } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

export async function GET() {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    // Get pending approvals count
    const [pendingApprovalsResult] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.verified, false));

    // Get active reports count
    const [activeReportsResult] = await db
      .select({ count: count() })
      .from(reports)
      .where(eq(reports.status, 'pending'));

    // Get verified artists count
    const [verifiedArtistsResult] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.verified, true));

    // Get total posts count
    const [totalPostsResult] = await db
      .select({ count: count() })
      .from(posts);

    const stats = {
      pendingApprovals: pendingApprovalsResult?.count || 0,
      activeReports: activeReportsResult?.count || 0,
      verifiedArtists: verifiedArtistsResult?.count || 0,
      totalPosts: totalPostsResult?.count || 0,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Failed to fetch admin stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch admin stats" },
      { status: 500 }
    );
  }
}
