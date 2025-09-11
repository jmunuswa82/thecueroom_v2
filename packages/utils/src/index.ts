import { format, formatDistanceToNow } from "date-fns";
import { clsx, type ClassValue } from "clsx";

// Date utilities
export function formatDate(date: Date): string {
  return format(date, "MMM dd, yyyy");
}

export function formatDateTime(date: Date): string {
  return format(date, "MMM dd, yyyy • h:mm a");
}

export function formatRelativeTime(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true });
}

// String utilities
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Validation utilities
export function isValidHandle(handle: string): boolean {
  return /^[a-zA-Z0-9_]{3,30}$/.test(handle);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Content moderation utilities
const PROFANITY_WORDS = [
  "spam", "scam", "fake", "bot", "advertisement", "promo", "sell", "buy",
  // Add more words as needed for content filtering
];

export function containsProfanity(text: string): boolean {
  const lowercaseText = text.toLowerCase();
  return PROFANITY_WORDS.some(word => lowercaseText.includes(word));
}

export function isMainstreamContent(text: string, genres: string[]): boolean {
  const mainstreamKeywords = ["pop", "commercial", "radio", "mainstream", "chart", "billboard"];
  const lowercaseText = text.toLowerCase();
  const lowercaseGenres = genres.map(g => g.toLowerCase());
  
  // Check if content contains mainstream keywords
  const hasMainstreamKeywords = mainstreamKeywords.some(keyword => 
    lowercaseText.includes(keyword)
  );
  
  // Check if genres are not techno/house
  const hasUndergroundGenres = lowercaseGenres.some(genre => 
    genre.includes("techno") || genre.includes("house") || genre.includes("underground")
  );
  
  return hasMainstreamKeywords || !hasUndergroundGenres;
}

// Feature flags
export function getFeatureFlag(flag: string, defaultValue: boolean = false): boolean {
  if (typeof window === "undefined") {
    return process.env[`FEATURE_${flag.toUpperCase()}`] === "true" || defaultValue;
  }
  return defaultValue;
}

// CSS utilities
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// API utilities
export function createApiError(message: string, status: number = 500): Error {
  const error = new Error(message);
  (error as any).status = status;
  return error;
}

export function parseApiError(error: unknown): { message: string; status: number } {
  if (error instanceof Error) {
    return {
      message: error.message,
      status: (error as any).status || 500,
    };
  }
  return {
    message: "An unexpected error occurred",
    status: 500,
  };
}
