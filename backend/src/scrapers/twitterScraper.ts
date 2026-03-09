import { BaseScraper, Comment } from './baseScraper';
import { logger } from '../utils/logger';

export class TwitterScraper extends BaseScraper {
  async scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]> {
    await this.initialize();
    const comments: Comment[] = [];
    const seenIds = new Set<string>();

    try {
      logger.info(`Scraping Twitter URL: ${url}`);
      await this.page!.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await this.sleep(3000);

      // Handle login wall if present
      const loginButton = await this.page!.$('[data-testid="loginButton"]');
      if (loginButton) {
        logger.warn('Twitter requires login - scraping limited public data');
      }

      let previousHeight = 0;
      let noNewContentCount = 0;

      while (noNewContentCount < 3) {
        const tweets = await this.page!.$$('[data-testid="tweet"]');

        for (const tweet of tweets) {
          try {
            const tweetId = await tweet.getAttribute('aria-labelledby') || `tweet_${Date.now()}_${Math.random()}`;
            if (seenIds.has(tweetId)) continue;
            seenIds.add(tweetId);

            const userCell = await tweet.$('[data-testid="User-Name"]');
            const username = await userCell?.$eval('span:first-child', el => el.textContent?.replace('@', '').trim()) || '';
            const displayName = await userCell?.$eval('[dir="ltr"] > span', el => el.textContent?.trim()) || username;

            const contentEl = await tweet.$('[data-testid="tweetText"]');
            const content = await contentEl?.textContent() || '';
            if (!content.trim()) continue;

            const timeEl = await tweet.$('time');
            const timestamp = await timeEl?.getAttribute('datetime') || null;

            const likesEl = await tweet.$('[data-testid="like"] [dir]');
            const likesText = await likesEl?.textContent() || '0';
            const likes = parseInt(likesText.replace(/[^0-9]/g, '')) || 0;

            const profileLink = await userCell?.$eval('a', el => el.href).catch(() => null);

            comments.push({
              platformId: tweetId,
              username,
              displayName,
              content,
              timestamp,
              likes,
              repliesCount: 0,
              profileUrl: profileLink || null,
              avatarUrl: null,
            });

            onProgress?.(comments.length);
          } catch (e) {
            logger.debug('Error parsing tweet:', e);
          }
        }

        const currentHeight = await this.page!.evaluate(() => document.body.scrollHeight);
        if (currentHeight === previousHeight) {
          noNewContentCount++;
        } else {
          noNewContentCount = 0;
          previousHeight = currentHeight;
        }

        await this.page!.evaluate(() => window.scrollBy(0, window.innerHeight * 2));
        await this.sleep(2000);

        if (comments.length >= 500) break;
      }

      // Get locations for first 50 comments with profile URLs
      const commentsWithProfiles = comments.slice(0, 50).filter(c => c.profileUrl);
      for (const comment of commentsWithProfiles) {
        comment.location = await this.getLocation(comment.profileUrl!);
        await this.sleep(500);
      }

    } finally {
      await this.close();
    }

    return comments;
  }
}
