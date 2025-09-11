# TheCueRoom - Underground Techno/House Community

A production-ready monorepo for an underground techno/house artist community based in Bangalore, India. Built with modern web technologies and strict content moderation.

## Architecture

This monorepo uses pnpm workspaces and TurboRepo for efficient development and builds:

- **apps/web** - Next.js 15 web application with TypeScript and app router
- **apps/mobile** - Expo React Native mobile application
- **packages/ui** - Shared React components with Tailwind CSS
- **packages/schemas** - Drizzle ORM schemas and Zod validators
- **packages/config** - Shared configuration (ESLint, TypeScript, Tailwind, env validation)
- **packages/utils** - Shared utility functions

## Tech Stack

### Frontend (Web)
- Next.js 15 with TypeScript and app router
- Tailwind CSS with shadcn/ui components
- React Query (TanStack Query) for state management
- Supabase client for authentication and data

### Frontend (Mobile)
- Expo with React Native (latest SDK)
- nativewind for styling
- React Query for state management

### Backend & Infrastructure
- Supabase (PostgreSQL + Auth + RLS)
- Drizzle ORM for database schema and migrations
- Next.js API routes for server-side logic
- OpenAI for AI meme generation

### Development & Testing
- pnpm + TurboRepo for monorepo management
- TypeScript strict mode
- ESLint + Prettier for code quality
- Vitest for unit testing
- Playwright for web E2E testing

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Supabase account
- OpenAI API key

### Database Setup

1. Create a Supabase project at https://supabase.com/dashboard/projects
2. Get your database URL:
   - Click "Connect" button in project dashboard
   - Copy URI value under "Connection string" → "Transaction pooler"
   - Replace `[YOUR-PASSWORD]` with your database password

### Environment Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

2. Fill in your environment variables:
   ```env
   DATABASE_URL="your-supabase-connection-string"
   SUPABASE_URL="your-project.supabase.co"
   SUPABASE_ANON_KEY="your-anon-key"
   OPENAI_API_KEY="sk-your-openai-api-key"
   ```

### Installation

1. Install dependencies:
   ```bash
   pnpm install
   