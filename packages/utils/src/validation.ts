import { z } from "zod";

// Common validation schemas
export const handleSchema = z
  .string()
  .min(3, "Handle must be at least 3 characters")
  .max(30, "Handle must be at most 30 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Handle can only contain letters, numbers, and underscores")
  .transform(val => val.toLowerCase());

export const emailSchema = z
  .string()
  .email("Invalid email format")
  .transform(val => val.toLowerCase().trim());

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const bioSchema = z
  .string()
  .max(500, "Bio must be at most 500 characters")
  .optional()
  .transform(val => val?.trim());

export const postContentSchema = z
  .string()
  .min(1, "Post content cannot be empty")
  .max(2000, "Post content must be at most 2000 characters")
  .transform(val => val.trim());

export const commentContentSchema = z
  .string()
  .min(1, "Comment cannot be empty")
  .max(500, "Comment must be at most 500 characters")
  .transform(val => val.trim());

export const genresSchema = z
  .array(z.string())
  .min(1, "At least one genre must be selected")
  .max(5, "Maximum 5 genres allowed")
  .refine(
    genres => {
      const allowedGenres = [
        'techno', 'house', 'deep house', 'tech house', 'minimal techno',
        'acid house', 'progressive house', 'underground', 'industrial',
        'ambient techno', 'dub techno', 'hard techno'
      ];
      return genres.every(genre => allowedGenres.includes(genre.toLowerCase()));
    },
    "All genres must be valid underground electronic music genres"
  );

export const linksSchema = z
  .array(z.string().url("Invalid URL format"))
  .max(3, "Maximum 3 links allowed")
  .optional();

export const gigTitleSchema = z
  .string()
  .min(3, "Gig title must be at least 3 characters")
  .max(100, "Gig title must be at most 100 characters")
  .transform(val => val.trim());

export const venueSchema = z
  .string()
  .min(2, "Venue name must be at least 2 characters")
  .max(100, "Venue name must be at most 100 characters")
  .transform(val => val.trim());

export const citySchema = z
  .string()
  .refine(city => city.toLowerCase() === 'bangalore', "Only Bangalore gigs are allowed");

export const playlistTitleSchema = z
  .string()
  .min(3, "Playlist title must be at least 3 characters")
  .max(100, "Playlist title must be at most 100 characters")
  .transform(val => val.trim());

export const spotifyUrlSchema = z
  .string()
  .url("Invalid URL format")
  .refine(
    url => url.includes('open.spotify.com'),
    "URL must be a valid Spotify link"
  );

export const memePromptSchema = z
  .string()
  .min(5, "Meme prompt must be at least 5 characters")
  .max(200, "Meme prompt must be at most 200 characters")
  .transform(val => val.trim())
  .refine(
    prompt => !prompt.toLowerCase().includes('nsfw'),
    "NSFW content is not allowed"
  );

export const reportReasonSchema = z
  .enum([
    'inappropriate_content',
    'spam',
    'harassment',
    'misinformation',
    'copyright_violation',
    'off_topic',
    'other'
  ]);

export const reportDescriptionSchema = z
  .string()
  .min(10, "Report description must be at least 10 characters")
  .max(500, "Report description must be at most 500 characters")
  .transform(val => val.trim());

// Validation functions
export function validateAndTransformHandle(handle: string): string {
  const cleaned = handle.replace(/^@+/, ''); // Remove leading @ symbols
  return handleSchema.parse(cleaned);
}

export function validatePostContent(content: string): string {
  return postContentSchema.parse(content);
}

export function validateEmail(email: string): string {
  return emailSchema.parse(email);
}

export function validatePassword(password: string): string {
  return passwordSchema.parse(password);
}

export function validateGenres(genres: string[]): string[] {
  return genresSchema.parse(genres);
}

export function validateBio(bio?: string): string | undefined {
  return bioSchema.parse(bio);
}

export function validateLinks(links?: string[]): string[] | undefined {
  return linksSchema.parse(links);
}

export function validateGigData(data: {
  title: string;
  venue: string;
  city: string;
  date: Date;
}): { title: string; venue: string; city: string; date: Date } {
  return {
    title: gigTitleSchema.parse(data.title),
    venue: venueSchema.parse(data.venue),
    city: citySchema.parse(data.city),
    date: data.date,
  };
}

export function validatePlaylistData(data: {
  title: string;
  url: string;
}): { title: string; url: string } {
  return {
    title: playlistTitleSchema.parse(data.title),
    url: spotifyUrlSchema.parse(data.url),
  };
}

export function validateMemePrompt(prompt: string): string {
  return memePromptSchema.parse(prompt);
}

export function validateReportData(data: {
  reason: string;
  description: string;
}): { reason: string; description: string } {
  return {
    reason: reportReasonSchema.parse(data.reason),
    description: reportDescriptionSchema.parse(data.description),
  };
}

// Rate limiting validation
export function validateRateLimit(
  lastAction: Date,
  minIntervalMs: number = 30000 // 30 seconds default
): boolean {
  const now = new Date();
  const timeSinceLastAction = now.getTime() - lastAction.getTime();
  return timeSinceLastAction >= minIntervalMs;
}

// Content length validation for different contexts
export const CONTENT_LIMITS = {
  POST: 2000,
  COMMENT: 500,
  BIO: 500,
  GIG_TITLE: 100,
  VENUE: 100,
  PLAYLIST_TITLE: 100,
  MEME_PROMPT: 200,
  REPORT_DESCRIPTION: 500,
} as const;

export function validateContentLength(
  content: string,
  type: keyof typeof CONTENT_LIMITS
): boolean {
  return content.trim().length <= CONTENT_LIMITS[type];
}

// File upload validation
export function validateImageFile(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  return allowedTypes.includes(file.type) && file.size <= maxSize;
}

export function validateAudioFile(file: File): boolean {
  const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4'];
  const maxSize = 50 * 1024 * 1024; // 50MB
  
  return allowedTypes.includes(file.type) && file.size <= maxSize;
}
