import { Queue, Worker, Job } from 'bullmq';
import { getDb } from '../database/db';
import { parseUrl } from '../utils/urlParser';
import { createScraper } from '../scrapers/scraperFactory';
import { analyzeSentimentBatch, computeSummaryStats } from '../analysis/sentimentAnalyzer';
import { analyzeDemographicsBatch } from '../analysis/demographicAnalyzer';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

let analysisQueue: Queue;

export function getQueue(): Queue {
  return analysisQueue;
}

export async function initQueue(): Promise<void> {
  const connection = { host: 'localhost', port: 6379 };

  try {
    // Parse REDIS_URL
    const url = new URL(REDIS_URL);
    connection.host = url.hostname;
    connection.port = parseInt(url.port) || 6379;
  } catch (e) {}

  analysisQueue = new Queue('analysis', { connection });

  const worker = new Worker('analysis', processJob, {
    connection,
    concurrency: 2,
  });

  worker.on('completed', (job) => {
    logger.info(`Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`Job ${job?.id} failed:`, err);
    if (job) {
      const db = getDb();
      db.prepare('UPDATE jobs SET status = ?, error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run('failed', err.message, job.data.jobId);
    }
  });

  logger.info('Job queue initialized');
}

async function processJob(job: Job): Promise<void> {
  const { jobId, url } = job.data;
  const db = getDb();

  try {
    // Update status to scraping
    db.prepare('UPDATE jobs SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run('scraping', jobId);

    const parsed = parseUrl(url);
    if (parsed.platform === 'unknown') {
      throw new Error('Unsupported platform or invalid URL');
    }

    // Scrape comments
    const scraper = createScraper(parsed.platform);
    const rawComments = await scraper.scrapeComments(url, (count) => {
      job.updateProgress(Math.min(30, count / 10));
      db.prepare('UPDATE jobs SET processed_comments = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(count, jobId);
    });

    logger.info(`Scraped ${rawComments.length} comments for job ${jobId}`);

    db.prepare('UPDATE jobs SET total_comments = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(rawComments.length, 'analyzing', jobId);

    await job.updateProgress(35);

    // Analyze sentiment in batches
    const contents = rawComments.map(c => c.content);
    const sentiments = await analyzeSentimentBatch(contents);

    await job.updateProgress(65);

    // Analyze demographics
    const usernames = rawComments.map(c => c.username);
    const demographics = await analyzeDemographicsBatch(usernames);

    await job.updateProgress(80);

    // Save all comments to database
    const insertComment = db.prepare(`
      INSERT OR REPLACE INTO comments
      (id, job_id, platform_id, username, display_name, content, timestamp, likes, replies_count,
       sentiment, sentiment_score, location, gender, age_range, profile_url, avatar_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((comments: typeof rawComments) => {
      comments.forEach((comment, i) => {
        const sentiment = sentiments[i];
        const demo = demographics[i];
        insertComment.run(
          uuidv4(),
          jobId,
          comment.platformId,
          comment.username,
          comment.displayName,
          comment.content,
          comment.timestamp,
          comment.likes,
          comment.repliesCount,
          sentiment.sentiment,
          sentiment.score,
          comment.location || null,
          demo.gender,
          demo.ageRange,
          comment.profileUrl,
          comment.avatarUrl,
        );
      });
    });

    insertMany(rawComments);

    // Compute summary stats
    const stats = computeSummaryStats(sentiments);

    // Location distribution
    const locationDist: Record<string, number> = {};
    rawComments.forEach(c => {
      if (c.location) {
        locationDist[c.location] = (locationDist[c.location] || 0) + 1;
      }
    });

    // Gender distribution
    const genderDist: Record<string, number> = { male: 0, female: 0, unknown: 0 };
    demographics.forEach(d => {
      if (d.gender === 'male') genderDist.male++;
      else if (d.gender === 'female') genderDist.female++;
      else genderDist.unknown++;
    });

    // Age distribution
    const ageDist: Record<string, number> = {};
    demographics.forEach(d => {
      if (d.ageRange) {
        ageDist[d.ageRange] = (ageDist[d.ageRange] || 0) + 1;
      }
    });

    // Timeline data (comments by day)
    const timelineDist: Record<string, number> = {};
    rawComments.forEach(c => {
      if (c.timestamp) {
        const day = c.timestamp.split('T')[0];
        timelineDist[day] = (timelineDist[day] || 0) + 1;
      }
    });

    // Save summary
    db.prepare(`
      INSERT OR REPLACE INTO job_summary
      (job_id, positive_pct, negative_pct, neutral_pct, avg_sentiment_score, top_keywords, demographics_data, timeline_data, location_data)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      jobId,
      stats.positive_pct,
      stats.negative_pct,
      stats.neutral_pct,
      stats.avg_score,
      JSON.stringify(stats.top_keywords),
      JSON.stringify({ gender: genderDist, age: ageDist }),
      JSON.stringify(timelineDist),
      JSON.stringify(locationDist),
    );

    // Mark job as complete
    db.prepare('UPDATE jobs SET status = ?, completed_at = CURRENT_TIMESTAMP, processed_comments = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run('completed', rawComments.length, jobId);

    await job.updateProgress(100);
    logger.info(`Job ${jobId} completed successfully with ${rawComments.length} comments`);

  } catch (error: any) {
    logger.error(`Job ${jobId} failed:`, error);
    db.prepare('UPDATE jobs SET status = ?, error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run('failed', error.message || 'Unknown error', jobId);
    throw error;
  }
}
