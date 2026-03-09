import { BaseScraper, Comment } from './baseScraper';
import { logger } from '../utils/logger';

export class FacebookScraper extends BaseScraper {
  async scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]> {
    await this.initialize();
    const comments: Comment[] = [];
    const seenIds = new Set<string>();

    try {
      logger.info(`Scraping Facebook URL: ${url}`);
      await this.page!.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await this.sleep(3000);

      // Click "Most relevant" -> "All comments" if needed
      const sortBtn = await this.page!.$('[aria-label*="comment"], button:has-text("Most relevant")');
      if (sortBtn) {
        await sortBtn.click().catch(() => {});
        await this.sleep(1000);
        const allCommentsOption = await this.page!.$('text=All comments');
        if (allCommentsOption) {
          await allCommentsOption.click();
          await this.sleep(2000);
        }
      }

      let noNewContentCount = 0;
      let previousCount = 0;

      while (noNewContentCount < 3 && comments.length < 500) {
        // Facebook comment selectors
        const commentEls = await this.page!.$$('[data-testid="UFI2Comment/root_depth_0"], div[aria-label*="Comment by"]');

        for (const el of commentEls) {
          try {
            const id = await el.getAttribute('id') || `fb_${Date.now()}_${Math.random()}`;
            if (seenIds.has(id)) continue;

            const userLink = await el.$('a[role="link"][tabindex="0"]');
            const username = await userLink?.textContent() || '';
            const profileUrl = await userLink?.getAttribute('href') || null;

            const contentEl = await el.$('div[dir="auto"] > span, [data-ad-comet-preview="message"]');
            const content = await contentEl?.textContent() || '';
            if (!content.trim()) continue;

            seenIds.add(id);
            comments.push({
              platformId: id,
              username,
              displayName: username,
              content,
              timestamp: null,
              likes: 0,
              repliesCount: 0,
              profileUrl,
              avatarUrl: null,
            });

            onProgress?.(comments.length);
          } catch (e) {
            logger.debug('Error parsing Facebook comment:', e);
          }
        }

        if (comments.length === previousCount) {
          noNewContentCount++;
        } else {
          noNewContentCount = 0;
          previousCount = comments.length;
        }

        const loadMoreBtn = await this.page!.$('div[role="button"]:has-text("View more comments")');
        if (loadMoreBtn) {
          await loadMoreBtn.click();
          await this.sleep(2000);
        } else {
          await this.page!.evaluate(() => window.scrollBy(0, window.innerHeight));
          await this.sleep(2000);
        }
      }

    } finally {
      await this.close();
    }

    return comments;
  }
}
