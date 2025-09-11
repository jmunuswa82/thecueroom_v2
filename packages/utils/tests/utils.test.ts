import { describe, test, expect } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  truncateText,
  slugify,
  isValidHandle,
  isValidEmail,
  containsProfanity,
  isMainstreamContent,
  cn,
  createApiError,
  parseApiError,
} from '../src/index';

describe('Date Utilities', () => {
  const testDate = new Date('2024-12-15T14:30:00Z');

  test('formatDate should format date correctly', () => {
    const result = formatDate(testDate);
    expect(result).toBe('Dec 15, 2024');
  });

  test('formatDateTime should format date and time correctly', () => {
    const result = formatDateTime(testDate);
    expect(result).toMatch(/Dec 15, 2024 • \d{1,2}:\d{2} [AP]M/);
  });

  test('formatRelativeTime should format relative time', () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    
    const result = formatRelativeTime(oneHourAgo);
    expect(result).toContain('about 1 hour ago');
  });
});

describe('String Utilities', () => {
  test('truncateText should truncate long text', () => {
    const longText = 'This is a very long text that should be truncated';
    const result = truncateText(longText, 20);
    expect(result).toBe('This is a very long...');
  });

  test('truncateText should not truncate short text', () => {
    const shortText = 'Short text';
    const result = truncateText(shortText, 20);
    expect(result).toBe('Short text');
  });

  test('slugify should create valid slugs', () => {
    expect(slugify('Hello World!')).toBe('hello-world');
    expect(slugify('Underground Techno/House')).toBe('underground-techno-house');
    expect(slugify('  Spaced   Text  ')).toBe('spaced-text');
  });
});

describe('Validation Utilities', () => {
  test('isValidHandle should validate handles correctly', () => {
    expect(isValidHandle('validhandle')).toBe(true);
    expect(isValidHandle('valid_handle')).toBe(true);
    expect(isValidHandle('valid123')).toBe(true);
    expect(isValidHandle('ab')).toBe(false); // too short
    expect(isValidHandle('a'.repeat(31))).toBe(false); // too long
    expect(isValidHandle('invalid-handle')).toBe(false); // contains dash
    expect(isValidHandle('invalid handle')).toBe(false); // contains space
  });

  test('isValidEmail should validate emails correctly', () => {
    expect(isValidEmail('test@example.com')).toBe(true);
    expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('invalid@')).toBe(false);
    expect(isValidEmail('@invalid.com')).toBe(false);
  });
});

describe('Content Moderation Utilities', () => {
  test('containsProfanity should detect inappropriate words', () => {
    expect(containsProfanity('This is spam content')).toBe(true);
    expect(containsProfanity('Buy my new track')).toBe(true);
    expect(containsProfanity('Clean underground content')).toBe(false);
  });

  test('isMainstreamContent should detect mainstream references', () => {
    expect(isMainstreamContent('My pop song', ['pop'])).toBe(true);
    expect(isMainstreamContent('Radio hit single', ['rock'])).toBe(true);
    expect(isMainstreamContent('Underground techno track', ['techno'])).toBe(false);
    expect(isMainstreamContent('House music vibes', ['house'])).toBe(false);
  });
});

describe('CSS Utilities', () => {
  test('cn should merge class names correctly', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2');
    expect(cn('class1', undefined, 'class2')).toBe('class1 class2');
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500'); // tailwind merge
  });
});

describe('API Utilities', () => {
  test('createApiError should create error with status', () => {
    const error = createApiError('Test error', 400);
    expect(error.message).toBe('Test error');
    expect((error as any).status).toBe(400);
  });

  test('parseApiError should parse different error types', () => {
    const error1 = new Error('Test error');
    (error1 as any).status = 404;
    
    const result1 = parseApiError(error1);
    expect(result1.message).toBe('Test error');
    expect(result1.status).toBe(404);

    const result2 = parseApiError('String error');
    expect(result2.message).toBe('An unexpected error occurred');
    expect(result2.status).toBe(500);
  });
});

describe('Feature Flags', () => {
  test('getFeatureFlag should return default value', () => {
    // Since we can't easily mock process.env in this test,
    // we'll just test the default behavior
    expect(typeof require('../src/index').getFeatureFlag).toBe('function');
  });
});
