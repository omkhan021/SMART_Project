import { BaseScraper, Comment } from './baseScraper';
import { logger } from '../utils/logger';

export class TruthSocialScraper extends BaseScraper {
  async scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]> {
    await this.initialize();
    const comments: Comment[] = [];
    const seenIds = new Set<string>();

    try {
      logger.info(`Scraping Truth Social URL: ${url}`);
      await this.page!.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await this.sleep(3000);

      let noNewContentCount = 0;
      let previousCount = 0;

      while (noNewContentCount < 3 && comments.length < 500) {
        const statusEls = await this.page!.$$('.status__wrapper, article[aria-label*="Status"]');

        for (const el of statusEls.slice(1)) {
          try {
            const id = await el.getAttribute('data-id') || `ts_${Date.now()}_${Math.random()}`;
            if (seenIds.has(id)) continue;

            const userNameEl = await el.$('.display-name__account, .username');
            const username = await userNameEl?.textContent() || '';

            const contentEl = await el.$('.status__content p, .e-content');
            const content = await contentEl?.textContent() || '';
            if (!content.trim()) continue;

            const timeEl = await el.$('time');
            const timestamp = await timeEl?.getAttribute('datetime') || null;

            const profileLink = await el.$eval('a.account__display-name', el => el.href).catch(() => null);

            seenIds.add(id);
            comments.push({
              platformId: id,
              username: username.replace('@', ''),
              displayName: username.replace('@', ''),
              content,
              timestamp,
              likes: 0,
              repliesCount: 0,
              profileUrl: profileLink,
              avatarUrl: null,
            });

            onProgress?.(comments.length);
          } catch (e) {
            logger.debug('Error parsing Truth Social comment:', e);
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
