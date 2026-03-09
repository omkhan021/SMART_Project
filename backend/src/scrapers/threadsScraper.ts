import { BaseScraper, Comment } from './baseScraper';
import { logger } from '../utils/logger';

export class ThreadsScraper extends BaseScraper {
  async scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]> {
    await this.initialize();
    const comments: Comment[] = [];
    const seenIds = new Set<string>();

    try {
      logger.info(`Scraping Threads URL: ${url}`);
      await this.page!.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await this.sleep(3000);

      let noNewContentCount = 0;
      let previousCount = 0;

      while (noNewContentCount < 3 && comments.length < 500) {
        // Threads uses article elements for posts/replies
        const replyEls = await this.page!.$$('article, [role="article"]');

        // Skip first element (the original post)
        const commentEls = replyEls.slice(1);

        for (const el of commentEls) {
          try {
            const id = await el.getAttribute('aria-labelledby') || `th_${Date.now()}_${Math.random()}`;
            if (seenIds.has(id)) continue;

            const userLink = await el.$('a[href*="/@"]');
            const href = await userLink?.getAttribute('href');
            const username = href?.match(/@([^\/]+)/)?.[1] || '';
            const profileUrl = href ? `https://www.threads.net${href}` : null;

            const contentEl = await el.$('span[dir="auto"], div[dir="auto"] span');
            const content = await contentEl?.textContent() || '';
            if (!content.trim() || content.length < 2) continue;

            const timeEl = await el.$('time');
            const timestamp = await timeEl?.getAttribute('datetime') || null;

            seenIds.add(id);
            comments.push({
              platformId: id,
              username,
              displayName: username,
              content,
              timestamp,
              likes: 0,
              repliesCount: 0,
              profileUrl,
              avatarUrl: null,
            });

            onProgress?.(comments.length);
          } catch (e) {
            logger.debug('Error parsing Threads comment:', e);
          }
        }

        if (comments.length === previousCount) {
          noNewContentCount++;
        } else {
          noNewContentCount = 0;
          previousCount = comments.length;
        }

        await this.page!.evaluate(() => window.scrollBy(0, window.innerHeight * 1.5));
        await this.sleep(2000);
      }

      // Get locations for first 30 comments using "Account based in" from profile
      for (const comment of comments.slice(0, 30)) {
        if (comment.profileUrl) {
          comment.location = await this.getLocationFromThreadsProfile(comment.profileUrl);
          await this.sleep(800);
        }
      }

    } finally {
      await this.close();
    }

    return comments;
  }

  private async getLocationFromThreadsProfile(profileUrl: string): Promise<string | null> {
    try {
      const profilePage = await this.context!.newPage();
      await profilePage.goto(profileUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await this.sleep(2000);

      // Look for "Account based in" section - it appears when clicking on join date
      const joinedEl = await profilePage.$('text=/Joined/');
      if (joinedEl) {
        await joinedEl.click();
        await this.sleep(1000);
      }

      const locationText = await profilePage.evaluate(() => {
        const allElements = Array.from(document.querySelectorAll('*'));
        for (const el of allElements) {
          const text = el.textContent || '';
          if (text.includes('Account based in') && el.children.length === 0) {
            return text.trim();
          }
        }
        // Try parent elements
        for (const el of allElements) {
          const text = el.textContent || '';
          if (text.includes('Account based in') && el.children.length <= 3) {
            return text.trim();
          }
        }
        return null;
      });

      await profilePage.close();

      if (locationText) {
        const match = locationText.match(/Account based in[:\s]+([^\n\r.]+)/i);
        return match ? match[1].trim() : null;
      }
    } catch (e) {
      logger.debug(`Failed to get Threads location for ${profileUrl}:`, e);
    }
    return null;
  }
}
