import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

// For mobile, we'll use environment variables or fallback URLs
const DATABASE_URL = process.env.EXPO_PUBLIC_DATABASE_URL || "postgresql://localhost:5432/thecueroom";
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

// Database connection for mobile
let client: postgres.Sql | null = null;

export function getDatabase() {
  if (!client) {
    client = postgres(DATABASE_URL);
  }
  return drizzle(client);
}

// Auth types for mobile
export interface AuthUser {
  id: string;
  handle: string;
  email: string;
  role: "artist" | "admin";
  verified: boolean;
}

// Simple auth state management for mobile
class AuthManager {
  private currentUser: AuthUser | null = null;
  private listeners: ((user: AuthUser | null) => void)[] = [];

  getCurrentUser(): AuthUser | null {
    return this.currentUser;
  }

  setCurrentUser(user: AuthUser | null) {
    this.currentUser = user;
    this.listeners.forEach(listener => listener(user));
  }

  onAuthStateChange(listener: (user: AuthUser | null) => void) {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    try {
      // In a real implementation, this would make an API call to authenticate
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      const { user } = await response.json();
      this.setCurrentUser(user);
      return user;
    } catch (error) {
      throw new Error('Failed to sign in');
    }
  }

  async signOut(): Promise<void> {
    try {
      // In a real implementation, this would make an API call to logout
      await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/login`, {
        method: 'DELETE',
      });
      
      this.setCurrentUser(null);
    } catch (error) {
      // Even if the API call fails, clear local auth state
      this.setCurrentUser(null);
    }
  }

  async signUp(email: string, password: string, handle: string): Promise<AuthUser> {
    try {
      // In a real implementation, this would make an API call to register
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, handle }),
      });

      if (!response.ok) {
        throw new Error('Registration failed');
      }

      const { user } = await response.json();
      this.setCurrentUser(user);
      return user;
    } catch (error) {
      throw new Error('Failed to sign up');
    }
  }
}

export const authManager = new AuthManager();

// API client for mobile
export class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000') {
    this.baseURL = baseURL;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();

// Storage utilities for mobile
export const storage = {
  async setItem(key: string, value: string): Promise<void> {
    // In React Native, you would use AsyncStorage
    // For now, we'll use a simple in-memory store
    (global as any).__thecueroom_storage = (global as any).__thecueroom_storage || {};
    (global as any).__thecueroom_storage[key] = value;
  },

  async getItem(key: string): Promise<string | null> {
    const store = (global as any).__thecueroom_storage || {};
    return store[key] || null;
  },

  async removeItem(key: string): Promise<void> {
    const store = (global as any).__thecueroom_storage || {};
    delete store[key];
  },

  async clear(): Promise<void> {
    (global as any).__thecueroom_storage = {};
  },
};

// Error handling utilities
export function handleApiError(error: any): string {
  if (error.message) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return 'An unexpected error occurred';
}

// Network status utilities for mobile
export const network = {
  async isOnline(): Promise<boolean> {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/api/health`, {
        method: 'HEAD',
        timeout: 5000,
      } as any);
      return response.ok;
    } catch {
      return false;
    }
  },
};
