import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "@thecueroom/schemas";
import { eq } from "drizzle-orm";
import { validateEnv } from "@thecueroom/config/env";
import { z } from "zod";
import { moderateContent } from "@thecueroom/utils/content-moderation";
import {
  validateAndTransformHandle,
  validateEmail,
  validatePassword,
  validateGenres,
  validateBio,
  validateLinks,
} from "@thecueroom/utils/validation";

const env = validateEnv(process.env);
const client = postgres(env.DATABASE_URL);
const db = drizzle(client);

const registerSchema = z.object({
  handle: z.string(),
  email: z.string(),
  password: z.string(),
  bio: z.string().optional(),
  genres: z.array(z.string()).min(1, "At least one genre is required"),
  links: z.array(z.string().url()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    // Validate and transform input data
    const handle = validateAndTransformHandle(data.handle);
    const email = validateEmail(data.email);
    const password = validatePassword(data.password);
    const genres = validateGenres(data.genres);
    const bio = validateBio(data.bio);
    const links = validateLinks(data.links);

    // Check if handle already exists
    const existingHandle = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.handle, handle))
      .limit(1);

    if (existingHandle.length > 0) {
      return NextResponse.json(
        { error: "Handle already taken" },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingEmail = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingEmail.length > 0) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    // Moderate bio content if provided
    if (bio) {
      const moderationResult = moderateContent(bio, genres);
      if (!moderationResult.allowed) {
        return NextResponse.json(
          {
            error: "Bio content rejected by moderation",
            reason: moderationResult.reason,
            flags: moderationResult.flags,
          },
          { status: 400 }
        );
      }
    }

    // In a real implementation, hash the password
    // const hashedPassword = await bcrypt.hash(password, 12);

    // Create user (unverified by default - requires admin approval)
    const newUser = await db
      .insert(users)
      .values({
        handle,
        email,
        // password: hashedPassword, // In real implementation
        bio,
        genres,
        links: links || [],
        verified: false, // Requires admin verification
        role: "artist",
      })
      .returning({
        id: users.id,
        handle: users.handle,
        email: users.email,
        role: users.role,
        verified: users.verified,
        bio: users.bio,
        genres: users.genres,
        createdAt: users.createdAt,
      });

    // In a real implementation, send verification email to admins
    console.log(`New artist registration: ${handle} (${email})`);

    return NextResponse.json(
      {
        message: "Registration successful. Your account is pending admin verification.",
        user: newUser[0],
        requiresVerification: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid registration data", details: error.errors },
        { status: 400 }
      );
    }

    if (error instanceof Error) {
      // Handle validation errors from our custom validators
      if (error.message.includes('Handle') || 
          error.message.includes('Email') || 
          error.message.includes('Password') ||
          error.message.includes('genres')) {
        return NextResponse.json(
          { error: error.message },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
