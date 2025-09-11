import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);

// Profanity and inappropriate content detection
const PROFANITY_WORDS = [
  'spam', 'scam', 'fake', 'bot', 'advertisement', 'promo', 'sell', 'buy',
  'crypto', 'nft', 'investment', 'forex', 'trading', 'money', 'cash',
  'followers', 'likes', 'views', 'subscribe', 'follow4follow'
];

const MAINSTREAM_KEYWORDS = [
  'pop', 'commercial', 'radio', 'mainstream', 'chart', 'billboard',
  'top 40', 'hit single', 'radio edit', 'commercial release',
  'major label', 'universal music', 'sony music', 'warner music'
];

const SPAM_PATTERNS = [
  /\b(buy|sell|cheap|discount|offer|deal|free|win|prize)\b/gi,
  /\b(click|link|website|visit|check out)\b.*\b(bio|profile|dm)\b/gi,
  /\b(dm|message|contact)\s+(me|us)\b/gi,
  /\b(whatsapp|telegram|instagram|facebook)\b/gi,
  /\$\d+|\d+\$|€\d+|\d+€|£\d+|\d+£/g, // Money patterns
  /\b\d{10,}\b/g, // Phone numbers
];

export interface ModerationResult {
  allowed: boolean;
  flags: string[];
  score: number; // 0-1, higher is more problematic
  reason?: string;
}

export function moderateContent(text: string, userGenres: string[] = []): ModerationResult {
  const flags: string[] = [];
  let score = 0;
  
  const lowerText = text.toLowerCase();
  
  // Check for profanity/spam
  const profanityMatches = PROFANITY_WORDS.filter(word => 
    lowerText.includes(word.toLowerCase())
  );
  
  if (profanityMatches.length > 0) {
    flags.push('inappropriate_language');
    score += 0.3 * profanityMatches.length;
  }
  
  // Check for mainstream content
  const mainstreamMatches = MAINSTREAM_KEYWORDS.filter(keyword =>
    lowerText.includes(keyword.toLowerCase())
  );
  
  if (mainstreamMatches.length > 0) {
    flags.push('mainstream_content');
    score += 0.4 * mainstreamMatches.length;
  }
  
  // Check for spam patterns
  const spamMatches = SPAM_PATTERNS.filter(pattern => pattern.test(text));
  
  if (spamMatches.length > 0) {
    flags.push('spam_detected');
    score += 0.5 * spamMatches.length;
  }
  
  // Check if user's genres align with underground scene
  const undergroundGenres = ['techno', 'house', 'deep house', 'minimal techno', 'acid house'];
  const hasUndergroundGenres = userGenres.some(genre => 
    undergroundGenres.some(ug => genre.toLowerCase().includes(ug))
  );
  
  if (!hasUndergroundGenres && userGenres.length > 0) {
    flags.push('genre_mismatch');
    score += 0.2;
  }
  
  // Check for excessive self-promotion
  const selfPromoKeywords = ['my track', 'my music', 'my set', 'listen to', 'check out my'];
  const selfPromoCount = selfPromoKeywords.filter(keyword =>
    lowerText.includes(keyword)
  ).length;
  
  if (selfPromoCount > 2) {
    flags.push('excessive_self_promotion');
    score += 0.3;
  }
  
  // Normalize score to 0-1 range
  score = Math.min(score, 1);
  
  const allowed = score < 0.7 && !flags.includes('spam_detected');
  
  return {
    allowed,
    flags,
    score,
    reason: !allowed ? `Content flagged for: ${flags.join(', ')}` : undefined,
  };
}

export async function moderateContentWithAI(text: string): Promise<ModerationResult> {
  try {
    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: text,
      }),
    });
    
    if (!response.ok) {
      throw new Error('OpenAI moderation API failed');
    }
    
    const data = await response.json();
    const result = data.results[0];
    
    const flags: string[] = [];
    let score = 0;
    
    if (result.flagged) {
      const categories = Object.entries(result.categories)
        .filter(([, flagged]) => flagged)
        .map(([category]) => category);
      
      flags.push(...categories);
      
      // Calculate score based on category scores
      score = Math.max(...Object.values(result.category_scores) as number[]);
    }
    
    return {
      allowed: !result.flagged,
      flags,
      score,
      reason: result.flagged ? `AI flagged for: ${flags.join(', ')}` : undefined,
    };
  } catch (error) {
    console.error('AI moderation failed:', error);
    // Fallback to basic moderation
    return moderateContent(text);
  }
}

export function generateContentWarning(flags: string[]): string {
  const warnings: Record<string, string> = {
    inappropriate_language: 'Contains inappropriate language',
    mainstream_content: 'Contains mainstream music references',
    spam_detected: 'Appears to be spam or promotional content',
    genre_mismatch: 'Content may not align with underground electronic music',
    excessive_self_promotion: 'Contains excessive self-promotional content',
  };
  
  return flags.map(flag => warnings[flag] || flag).join('; ');
}

export function shouldAutoHide(moderationResult: ModerationResult): boolean {
  return (
    !moderationResult.allowed ||
    moderationResult.score > 0.8 ||
    moderationResult.flags.includes('spam_detected')
  );
}

export function shouldRequireApproval(moderationResult: ModerationResult): boolean {
  return (
    moderationResult.score > 0.5 ||
    moderationResult.flags.includes('mainstream_content') ||
    moderationResult.flags.includes('excessive_self_promotion')
  );
}

// Rate limiting for content creation
const userPostCounts = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(userId: string, maxPosts: number = 10, windowMs: number = 3600000): boolean {
  const now = Date.now();
  const userRecord = userPostCounts.get(userId);
  
  if (!userRecord || now > userRecord.resetTime) {
    userPostCounts.set(userId, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (userRecord.count >= maxPosts) {
    return false;
  }
  
  userRecord.count++;
  return true;
}

export function getRemainingPosts(userId: string, maxPosts: number = 10): number {
  const userRecord = userPostCounts.get(userId);
  if (!userRecord || Date.now() > userRecord.resetTime) {
    return maxPosts;
  }
  return Math.max(0, maxPosts - userRecord.count);
}
