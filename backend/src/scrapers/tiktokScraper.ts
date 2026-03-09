import { BaseScraper, Comment } from './baseScraper';
import { logger } from '../utils/logger';

export class TikTokScraper extends BaseScraper {
  async scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]> {
    await this.initialize();
    const comments: Comment[] = [];
    const seenIds = new Set<string>();

    try {
      logger.info(`Scraping TikTok URL: ${url}`);

      // TikTok needs special headers
      await this.context!.setExtraHTTPHeaders({
        'Accept-Language': 'en-US,en;q=0.9',
      });

      await this.page!.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await this.sleep(4000);

      // Scroll to load comments
      await this.page!.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
      await this.sleep(2000);

      let noNewContentCount = 0;
      let previousCount = 0;

      while (noNewContentCount < 4 && comments.length < 500) {
        const commentEls = await this.page!.$$('[data-e2e="comment-level-1"], .DivCommentContentWrapper, [class*="CommentItem"]');

        for (const el of commentEls) {
          try {
            const id = await el.getAttribute('data-comment-id') || `tt_${Date.now()}_${Math.random()}`;
            if (seenIds.has(id)) continue;

            const usernameEl = await el.$('[data-e2e="comment-username-1"], a[href*="/@"]');
            const username = await usernameEl?.textContent() || '';
            const profileUrl = username ? `https://www.tiktok.com/@${username.replace('@', '')}` : null;

            const contentEl = await el.$('[data-e2e="comment-level-1-text"], p[dir="auto"]');
            const content = await contentEl?.textContent() || '';
            if (!content.trim()) continue;

            const likesEl = await el.$('[data-e2e="comment-like-count"]');
            const likesText = await likesEl?.textContent() || '0';
            const likes = parseInt(likesText.replace(/[^0-9]/g, '')) || 0;

            seenIds.add(id);
            comments.push({
              platformId: id,
              username: username.replace('@', ''),
              displayName: username.replace('@', ''),
              content,
              timestamp: null,
              likes,
              repliesCount: 0,
              profileUrl,
              avatarUrl: null,
            });

            onProgress?.(comments.length);
          } catch (e) {
            logger.debug('Error parsing TikTok comment:', e);
          }
        }

        if (comments.length === previousCount) {
          noNewContentCount++;
        } else {
          noNewContentCount = 0;
          previousCount = comments.length;
        }

        await this.page!.evaluate(() => window.scrollBy(0, window.innerHeight));
        await this.sleep(2000);
      }

    } finally {
      await this.close();
    }

    return comments;
  }
}
