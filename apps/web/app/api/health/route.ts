import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);

export async function GET() {
  try {
    // Check database connectivity
    const client = postgres(env.DATABASE_URL);
    const db = drizzle(client);
    
    // Simple query to test database connection
    await client`SELECT 1`;
    await client.end();

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        database: "connected",
        api: "operational",
      },
    });
  } catch (error) {
    console.error("Health check failed:", error);
    
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        services: {
          database: "disconnected",
          api: "operational",
        },
        error: "Database connection failed",
      },
      { status: 503 }
    );
  }
}

export async function HEAD() {
  // Simple HEAD request for network connectivity checks
  return new NextResponse(null, { status: 200 });
}
