import { Router } from 'express';
import { getDb } from '../database/db';

export const statusRouter = Router();

statusRouter.get('/:jobId', (req, res) => {
  const { jobId } = req.params;
  const db = getDb();

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as any;

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const progress = job.total_comments > 0
    ? Math.round((job.processed_comments / job.total_comments) * 100)
    : 0;

  res.json({
    jobId: job.id,
    url: job.url,
    platform: job.platform,
    status: job.status,
    progress,
    totalComments: job.total_comments,
    processedComments: job.processed_comments,
    createdAt: job.created_at,
    updatedAt: job.updated_at,
    completedAt: job.completed_at,
    error: job.error,
  });
});
