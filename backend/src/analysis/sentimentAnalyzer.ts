import OpenAI from 'openai';
import { logger } from '../utils/logger';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface SentimentResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  score: number; // -1 to 1
  keywords: string[];
}

const cache = new Map<string, SentimentResult>();

export async function analyzeSentimentBatch(comments: string[]): Promise<SentimentResult[]> {
  const results: SentimentResult[] = [];
  const BATCH_SIZE = 20;

  for (let i = 0; i < comments.length; i += BATCH_SIZE) {
    const batch = comments.slice(i, i + BATCH_SIZE);
    const batchResults = await analyzeBatch(batch);
    results.push(...batchResults);

    if (i + BATCH_SIZE < comments.length) {
      await new Promise(r => setTimeout(r, 500)); // Rate limit buffer
    }
  }

  return results;
}

async function analyzeBatch(comments: string[]): Promise<SentimentResult[]> {
  // Check cache first
  const uncachedIndices: number[] = [];
  const results: (SentimentResult | null)[] = comments.map((comment, i) => {
    const cached = cache.get(comment.slice(0, 100));
    if (cached) return cached;
    uncachedIndices.push(i);
    return null;
  });

  if (uncachedIndices.length === 0) {
    return results as SentimentResult[];
  }

  const uncachedComments = uncachedIndices.map(i => comments[i]);

  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const prompt = `Analyze the sentiment of each comment below. For each, return a JSON object with:
- "sentiment": "positive", "negative", or "neutral"
- "score": a number from -1 (most negative) to 1 (most positive)
- "keywords": array of up to 3 key words/phrases

Return a JSON array with one object per comment, in the same order.

Comments:
${uncachedComments.map((c, i) => `${i + 1}. "${c}"`).join('\n')}

Respond with ONLY a valid JSON array, no other text.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content || '[]';
      const parsed = JSON.parse(content.trim());

      if (!Array.isArray(parsed) || parsed.length !== uncachedComments.length) {
        throw new Error('Invalid response format');
      }

      parsed.forEach((result: SentimentResult, idx: number) => {
        const originalIdx = uncachedIndices[idx];
        const normalized: SentimentResult = {
          sentiment: ['positive', 'negative', 'neutral'].includes(result.sentiment) ? result.sentiment : 'neutral',
          score: Math.max(-1, Math.min(1, result.score || 0)),
          keywords: Array.isArray(result.keywords) ? result.keywords.slice(0, 3) : [],
        };
        results[originalIdx] = normalized;
        cache.set(comments[originalIdx].slice(0, 100), normalized);
      });

      return results.map(r => r || { sentiment: 'neutral', score: 0, keywords: [] });
    } catch (error) {
      logger.error(`Sentiment analysis attempt ${attempt} failed:`, error);
      if (attempt === maxRetries) {
        // Return neutral for all failed
        return comments.map(() => ({ sentiment: 'neutral', score: 0, keywords: [] } as SentimentResult));
      }
      await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
    }
  }

  return comments.map(() => ({ sentiment: 'neutral', score: 0, keywords: [] } as SentimentResult));
}

export function computeSummaryStats(sentiments: SentimentResult[]) {
  const total = sentiments.length;
  if (total === 0) return { positive_pct: 0, negative_pct: 0, neutral_pct: 0, avg_score: 0, top_keywords: [] };

  const positive = sentiments.filter(s => s.sentiment === 'positive').length;
  const negative = sentiments.filter(s => s.sentiment === 'negative').length;
  const neutral = sentiments.filter(s => s.sentiment === 'neutral').length;
  const avgScore = sentiments.reduce((sum, s) => sum + s.score, 0) / total;

  // Extract top keywords
  const keywordFreq = new Map<string, number>();
  sentiments.forEach(s => {
    s.keywords.forEach(k => {
      keywordFreq.set(k, (keywordFreq.get(k) || 0) + 1);
    });
  });
  const topKeywords = Array.from(keywordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({ word, count }));

  return {
    positive_pct: (positive / total) * 100,
    negative_pct: (negative / total) * 100,
    neutral_pct: (neutral / total) * 100,
    avg_score: avgScore,
    top_keywords: topKeywords,
  };
}
