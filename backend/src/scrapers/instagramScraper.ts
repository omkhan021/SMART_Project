import { BaseScraper, Comment } from './baseScraper';
import { logger } from '../utils/logger';

export class InstagramScraper extends BaseScraper {
  async scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]> {
    await this.initialize();
    const comments: Comment[] = [];
    const seenIds = new Set<string>();

    try {
      logger.info(`Scraping Instagram URL: ${url}`);
      await this.page!.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await this.sleep(3000);

      // Click "View all X comments" if present
      const viewAllBtn = await this.page!.$('text=View all');
      if (viewAllBtn) {
        await viewAllBtn.click();
        await this.sleep(2000);
      }

      let noNewContentCount = 0;
      let previousCount = 0;

      while (noNewContentCount < 3 && comments.length < 500) {
        // Try to find comment elements
        const commentEls = await this.page!.$$('ul > li[role="menuitem"], [aria-label*="comment"]');
        const allComments = await this.page!.$$('article ul ul li, div[role="dialog"] ul li');

        const targets = allComments.length > 0 ? allComments : commentEls;

        for (const el of targets) {
          try {
            const id = await el.getAttribute('data-id') || `ig_${Date.now()}_${Math.random()}`;
            if (seenIds.has(id)) continue;

            const links = await el.$$('a[href*="/"]');
            let username = '';
            let profileUrl = null;

            for (const link of links) {
              const href = await link.getAttribute('href');
              if (href && href.startsWith('/') && !href.includes('/p/') && !href.includes('/reel/')) {
                username = href.replace(/\//g, '');
                profileUrl = `https://www.instagram.com${href}`;
                break;
              }
            }

            const spans = await el.$$('span');
            let content = '';
            for (const span of spans) {
              const text = await span.textContent();
              if (text && text.length > 20 && !text.includes('@') && text !== username) {
                content = text.trim();
                break;
              }
            }

            if (!content || !username) continue;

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
            logger.debug('Error parsing Instagram comment:', e);
          }
        }

        if (comments.length === previousCount) {
          noNewContentCount++;
        } else {
          noNewContentCount = 0;
          previousCount = comments.length;
        }

        // Load more comments
        const loadMoreBtn = await this.page!.$('button:has-text("Load more"), button:has-text("View more")');
        if (loadMoreBtn) {
          await loadMoreBtn.click();
          await this.sleep(2000);
        } else {
          await this.page!.evaluate(() => window.scrollBy(0, 500));
          await this.sleep(1500);
        }
      }

      // Get locations for first 30 comments
      for (const comment of comments.slice(0, 30)) {
        if (comment.profileUrl) {
          comment.location = await this.getLocation(comment.profileUrl);
          await this.sleep(1000);
        }
      }

    } finally {
      await this.close();
    }

    return comments;
  }
}
