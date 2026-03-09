import { Router } from 'express';
import { getDb } from '../database/db';
import { logger } from '../utils/logger';

export const exportRouter = Router();

exportRouter.get('/:jobId/:format', async (req, res) => {
  const { jobId, format } = req.params;
  const db = getDb();

  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as any;
  if (!job) return res.status(404).json({ error: 'Job not found' });
  if (job.status !== 'completed') return res.status(400).json({ error: 'Job not completed yet' });

  const comments = db.prepare('SELECT * FROM comments WHERE job_id = ? ORDER BY timestamp DESC').all(jobId) as any[];
  const summary = db.prepare('SELECT * FROM job_summary WHERE job_id = ?').get(jobId) as any;

  const filename = `smart-analysis-${jobId.slice(0, 8)}`;

  try {
    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      res.json({
        job: { id: job.id, url: job.url, platform: job.platform, completedAt: job.completed_at },
        summary: summary ? {
          positivePct: summary.positive_pct,
          negativePct: summary.negative_pct,
          neutralPct: summary.neutral_pct,
          avgSentimentScore: summary.avg_sentiment_score,
          topKeywords: JSON.parse(summary.top_keywords || '[]'),
          demographics: JSON.parse(summary.demographics_data || '{}'),
        } : null,
        comments,
      });

    } else if (format === 'csv') {
      const { Parser } = await import('json2csv');
      const fields = ['username', 'display_name', 'content', 'sentiment', 'sentiment_score', 'gender', 'age_range', 'location', 'likes', 'timestamp'];
      const parser = new Parser({ fields });
      const csv = parser.parse(comments);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      res.send(csv);

    } else if (format === 'excel') {
      const XLSX = await import('xlsx');
      const ws = XLSX.utils.json_to_sheet(comments.map(c => ({
        Username: c.username,
        'Display Name': c.display_name,
        Comment: c.content,
        Sentiment: c.sentiment,
        Score: c.sentiment_score,
        Gender: c.gender,
        'Age Range': c.age_range,
        Location: c.location,
        Likes: c.likes,
        Timestamp: c.timestamp,
      })));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Comments');

      if (summary) {
        const summaryData = [
          { Metric: 'Positive %', Value: summary.positive_pct?.toFixed(1) + '%' },
          { Metric: 'Negative %', Value: summary.negative_pct?.toFixed(1) + '%' },
          { Metric: 'Neutral %', Value: summary.neutral_pct?.toFixed(1) + '%' },
          { Metric: 'Avg Sentiment Score', Value: summary.avg_sentiment_score?.toFixed(3) },
        ];
        const wsSummary = XLSX.utils.json_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
      }

      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
      res.send(buffer);

    } else {
      res.status(400).json({ error: 'Invalid format. Use: json, csv, or excel' });
    }
  } catch (error: any) {
    logger.error('Export error:', error);
    res.status(500).json({ error: 'Export failed: ' + error.message });
  }
});
