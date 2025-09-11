import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { reports, posts, comments, users } from "@thecueroom/schemas";
import { eq } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";
import { z } from "zod";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

const updateReportSchema = z.object({
  status: z.enum(["pending", "resolved", "dismissed"]),
  action: z.enum(["remove_content", "warn_user", "ban_user", "dismiss"]).optional(),
  adminNotes: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { id } = params;

    const report = await db
      .select({
        id: reports.id,
        entityType: reports.entityType,
        entityId: reports.entityId,
        reason: reports.reason,
        description: reports.description,
        status: reports.status,
        createdAt: reports.createdAt,
        resolvedAt: reports.resolvedAt,
        reporter: {
          id: users.id,
          handle: users.handle,
        },
      })
      .from(reports)
      .leftJoin(users, eq(reports.reporterId, users.id))
      .where(eq(reports.id, id))
      .limit(1);

    if (report.length === 0) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    // Fetch the reported content based on entity type
    let reportedContent = null;
    const reportData = report[0];

    if (reportData.entityType === 'post') {
      const postData = await db
        .select({
          id: posts.id,
          body: posts.body,
          mediaUrl: posts.mediaUrl,
          author: {
            id: users.id,
            handle: users.handle,
          },
        })
        .from(posts)
        .leftJoin(users, eq(posts.authorId, users.id))
        .where(eq(posts.id, reportData.entityId))
        .limit(1);

      reportedContent = postData[0] || null;
    } else if (reportData.entityType === 'comment') {
      const commentData = await db
        .select({
          id: comments.id,
          body: comments.body,
          author: {
            id: users.id,
            handle: users.handle,
          },
        })
        .from(comments)
        .leftJoin(users, eq(comments.authorId, users.id))
        .where(eq(comments.id, reportData.entityId))
        .limit(1);

      reportedContent = commentData[0] || null;
    } else if (reportData.entityType === 'user') {
      const userData = await db
        .select({
          id: users.id,
          handle: users.handle,
          bio: users.bio,
          verified: users.verified,
        })
        .from(users)
        .where(eq(users.id, reportData.entityId))
        .limit(1);

      reportedContent = userData[0] || null;
    }

    return NextResponse.json({
      ...reportData,
      reportedContent,
    });
  } catch (error) {
    console.error("Failed to fetch report:", error);
    return NextResponse.json(
      { error: "Failed to fetch report" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // In a real implementation, verify admin authentication here
    const isAdmin = true; // Mock admin check
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Admin access required" },
        { status: 403 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { status, action, adminNotes } = updateReportSchema.parse(body);

    // Update report status
    const updatedReport = await db
      .update(reports)
      .set({
        status,
        resolvedAt: status === 'resolved' ? new Date() : null,
      })
      .where(eq(reports.id, id))
      .returning();

    if (updatedReport.length === 0) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    const reportData = updatedReport[0];

    // Execute moderation action
    if (action && status === 'resolved') {
      try {
        await executeModerationAction(reportData, action);
      } catch (actionError) {
        console.error("Failed to execute moderation action:", actionError);
        // Continue even if action fails - report is still resolved
      }
    }

    return NextResponse.json({
      message: "Report updated successfully",
      report: reportData,
      action: action || 'none',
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

async function executeModerationAction(
  report: typeof reports.$inferSelect,
  action: string
) {
  switch (action) {
    case 'remove_content':
      if (report.entityType === 'post') {
        // In a real implementation, soft delete or hide the post
        await db
          .update(posts)
          .set({ updatedAt: new Date() }) // Placeholder for hiding mechanism
          .where(eq(posts.id, report.entityId));
      } else if (report.entityType === 'comment') {
        // In a real implementation, soft delete or hide the comment
        await db
          .update(comments)
          .set({ updatedAt: new Date() }) // Placeholder for hiding mechanism
          .where(eq(comments.id, report.entityId));
      }
      break;

    case 'warn_user':
      // In a real implementation, send warning notification to user
      console.log(`Warning sent to user for report ${report.id}`);
      break;

    case 'ban_user':
      if (report.entityType === 'user') {
        // In a real implementation, suspend or ban the user
        await db
          .update(users)
          .set({ 
            verified: false,
            updatedAt: new Date()
          })
          .where(eq(users.id, report.entityId));
      } else {
        // Find the user who created the reported content and ban them
        let userId: string | null = null;
        
        if (report.entityType === 'post') {
          const post = await db
            .select({ authorId: posts.authorId })
            .from(posts)
            .where(eq(posts.id, report.entityId))
            .limit(1);
          userId = post[0]?.authorId || null;
        } else if (report.entityType === 'comment') {
          const comment = await db
            .select({ authorId: comments.authorId })
            .from(comments)
            .where(eq(comments.id, report.entityId))
            .limit(1);
          userId = comment[0]?.authorId || null;
        }

        if (userId) {
          await db
            .update(users)
            .set({ 
              verified: false,
              updatedAt: new Date()
            })
            .where(eq(users.id, userId));
        }
      }
      break;

    case 'dismiss':
      // No action needed, just logging
      console.log(`Report ${report.id} dismissed`);
      break;

    default:
      console.log(`Unknown moderation action: ${action}`);
  }
}
