import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { reports, users } from "@thecueroom/schemas";
import { eq, desc } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";
import { z } from "zod";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

const updateReportSchema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(["pending", "resolved", "dismissed"]),
  action: z.enum(["remove_content", "warn_user", "ban_user", "dismiss"]),
});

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

    const activeReports = await db
      .select({
        id: reports.id,
        entityType: reports.entityType,
        entityId: reports.entityId,
        reason: reports.reason,
        description: reports.description,
        status: reports.status,
        createdAt: reports.createdAt,
        reporter: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(reports)
      .leftJoin(users, eq(reports.reporterId, users.id))
      .where(eq(reports.status, 'pending'))
      .orderBy(desc(reports.createdAt))
      .limit(20);

    return NextResponse.json(activeReports);
  } catch (error) {
    console.error("Failed to fetch reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}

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
    const { reportId, status, action } = updateReportSchema.parse(body);

    // Update report status
    const updatedReport = await db
      .update(reports)
      .set({ 
        status,
        resolvedAt: status === 'resolved' ? new Date() : null,
      })
      .where(eq(reports.id, reportId))
      .returning();

    if (updatedReport.length === 0) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    // In a real implementation, execute the moderation action
    switch (action) {
      case 'remove_content':
        console.log(`Removing content for report ${reportId}`);
        break;
      case 'warn_user':
        console.log(`Warning user for report ${reportId}`);
        break;
      case 'ban_user':
        console.log(`Banning user for report ${reportId}`);
        break;
      case 'dismiss':
        console.log(`Dismissing report ${reportId}`);
        break;
    }

    return NextResponse.json({
      message: "Report updated successfully",
      report: updatedReport[0],
      action,
    });
  } catch (error) {
    console.error("Failed to update report:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Failed to update report" },
      { status: 500 }
    );
  }
}
