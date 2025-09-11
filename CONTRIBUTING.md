# Contributing to TheCueRoom

Thank you for your interest in contributing to TheCueRoom! This document provides guidelines for contributing to our underground techno/house community platform.

## Code of Conduct

This project adheres to the underground electronic music community values:
- Respect for artistic expression and creativity
- Zero tolerance for mainstream commercialization
- Support for the underground scene and its artists
- Strict moderation against inappropriate content

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Git
- Supabase account (for database)
- OpenAI API key (for AI features)

### Development Setup

1. Fork and clone the repository
2. Install dependencies: `pnpm install`
3. Copy environment variables: `cp .env.example .env`
4. Set up your Supabase database
5. Run database migrations: `pnpm db:migrate`
6. Seed the database: `pnpm db:seed`
7. Start development server: `pnpm dev`

## Project Structure

