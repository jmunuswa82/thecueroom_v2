import { expect } from 'vitest';

export function expectToBeValidDate(date: unknown) {
  expect(date).toBeInstanceOf(Date);
  expect((date as Date).getTime()).not.toBeNaN();
}

export function expectToBeValidUUID(uuid: unknown) {
  expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
}

export function expectToBeValidEmail(email: unknown) {
  expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
}

export function expectToBeValidHandle(handle: unknown) {
  expect(handle).toMatch(/^[a-zA-Z0-9_]{3,30}$/);
}

export function expectToBeValidUrl(url: unknown) {
  expect(() => new URL(url as string)).not.toThrow();
}

export function mockFetch(response: any, status = 200) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(response),
    text: () => Promise.resolve(JSON.stringify(response)),
  });
}

export function mockFetchError(error: string, status = 500) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: false,
    status,
    statusText: error,
    json: () => Promise.reject(new Error(error)),
    text: () => Promise.resolve(error),
  });
}

export function createMockApiResponse<T>(data: T, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
  };
}

// Time travel utilities for testing
export function advanceTime(milliseconds: number) {
  vi.advanceTimersByTime(milliseconds);
}

export function setMockTime(date: Date) {
  vi.setSystemTime(date);
}

// DOM testing utilities
export function expectElementToHaveTestId(element: HTMLElement, testId: string) {
  expect(element).toHaveAttribute('data-testid', testId);
}

export function expectElementToBeAccessible(element: HTMLElement) {
  // Check for basic accessibility attributes
  if (element.tagName === 'BUTTON') {
    expect(element).toHaveAttribute('type');
  }
  
  if (element.tagName === 'INPUT') {
    expect(element).toHaveAttribute('type');
    if (element.getAttribute('type') !== 'hidden') {
      expect(element).toHaveAccessibleName();
    }
  }
  
  if (element.tagName === 'IMG') {
    expect(element).toHaveAttribute('alt');
  }
}

// API testing utilities
export function createMockAuthUser() {
  return {
    id: 'test-user-123',
    handle: 'testuser',
    email: 'test@example.com',
    role: 'artist',
    verified: true,
  };
}

export function createMockApiError(message: string, status = 500) {
  return {
    error: message,
    status,
    timestamp: new Date().toISOString(),
  };
}
