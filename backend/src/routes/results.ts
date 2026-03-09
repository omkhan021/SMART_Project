import { Router } from 'express';
import { getDb } from '../database/db';

export const resultsRouter = Router();

resultsRouter.get('/:jobId', (req, res) => {
  const { jobId } = req.params;
  const { page = '1', limit = '50', sentiment } = req.query;
  const db = getDb();

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as any;
  if (!job) return res.status(404).json({ error: 'Job not found' });
  if (job.status !== 'completed') {
    return res.status(202).json({ status: job.status, message: 'Analysis still in progress' });
  }

  const summary = db.prepare('SELECT * FROM job_summary WHERE job_id = ?').get(jobId) as any;

  // Paginated comments
  const pageNum = Math.max(1, parseInt(page as string));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string)));
  const offset = (pageNum - 1) * limitNum;

  let whereClause = 'WHERE job_id = ?';
  const params: any[] = [jobId];

  if (sentiment && ['positive', 'negative', 'neutral'].includes(sentiment as string)) {
    whereClause += ' AND sentiment = ?';
    params.push(sentiment);
  }

  const totalCount = (db.prepare(`SELECT COUNT(*) as count FROM comments ${whereClause}`).get(...params) as any).count;
  const comments = db.prepare(`SELECT * FROM comments ${whereClause} ORDER BY likes DESC, timestamp DESC LIMIT ? OFFSET ?`)
    .all(...params, limitNum, offset);

  res.json({
    jobId,
    platform: job.platform,
    url: job.url,
    summary: summary ? {
      positivePct: summary.positive_pct,
      negativePct: summary.negative_pct,
      neutralPct: summary.neutral_pct,
      avgSentimentScore: summary.avg_sentiment_score,
      topKeywords: JSON.parse(summary.top_keywords || '[]'),
      demographics: JSON.parse(summary.demographics_data || '{}'),
      timeline: JSON.parse(summary.timeline_data || '{}'),
      locations: JSON.parse(summary.location_data || '{}'),
    } : null,
    comments: {
      data: comments,
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalCount / limitNum),
    },
  });
});
