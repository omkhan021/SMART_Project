import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../database/db';
import { getQueue } from '../queue/worker';
import { parseUrl } from '../utils/urlParser';
import { logger } from '../utils/logger';

export const analyzeRouter = Router();

analyzeRouter.post('/', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    const parsed = parseUrl(url);
    if (parsed.platform === 'unknown') {
      return res.status(400).json({
        error: 'Unsupported platform. Supported: Twitter/X, Instagram, Facebook, TikTok, Threads, Truth Social',
      });
    }

    const jobId = uuidv4();
    const db = getDb();

    // Create job record
    db.prepare(`
      INSERT INTO jobs (id, url, platform, status) VALUES (?, ?, ?, 'pending')
    `).run(jobId, url, parsed.platform);

    // Queue the job
    const queue = getQueue();
    await queue.add('analyze', { jobId, url }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });

    logger.info(`Created analysis job ${jobId} for ${parsed.platform}: ${url}`);

    res.json({
      jobId,
      platform: parsed.platform,
      status: 'pending',
      message: 'Analysis job created. Use /api/status/:jobId to track progress.',
    });
  } catch (error: any) {
    logger.error('Error creating analysis job:', error);
    res.status(500).json({ error: 'Failed to create analysis job' });
  }
});
