import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { logger } from '../utils/logger';

export interface Comment {
  platformId: string;
  username: string;
  displayName: string;
  content: string;
  timestamp: string | null;
  likes: number;
  repliesCount: number;
  profileUrl: string | null;
  avatarUrl: string | null;
  location?: string | null;
}

export abstract class BaseScraper {
  protected browser: Browser | null = null;
  protected context: BrowserContext | null = null;
  protected page: Page | null = null;

  async initialize(): Promise<void> {
    this.browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
      ],
    });
    this.context = await this.browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 800 },
      locale: 'en-US',
    });
    this.page = await this.context.newPage();

    // Block unnecessary resources
    await this.page.route('**/*.{png,jpg,jpeg,gif,webp,svg,ico,woff,woff2,ttf,eot}', route => route.abort());
    await this.page.route('**/{analytics,tracking,ads}**', route => route.abort());
  }

  async close(): Promise<void> {
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }

  async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async retryWithBackoff<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxRetries) throw error;
        const delay = Math.pow(2, attempt) * 1000;
        logger.warn(`Retry attempt ${attempt} after ${delay}ms`);
        await this.sleep(delay);
      }
    }
    throw new Error('Max retries exceeded');
  }

  abstract scrapeComments(url: string, onProgress?: (count: number) => void): Promise<Comment[]>;

  async getLocation(profileUrl: string): Promise<string | null> {
    if (!this.page || !profileUrl) return null;
    try {
      const profilePage = await this.context!.newPage();
      await profilePage.goto(profileUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await this.sleep(2000);
      // Try to find "Account based in" text
      const locationText = await profilePage.evaluate(() => {
        const elements = document.querySelectorAll('*');
        for (const el of elements) {
          if (el.textContent?.includes('Account based in')) {
            return el.textContent.trim();
          }
        }
        return null;
      });
      await profilePage.close();
      if (locationText) {
        const match = locationText.match(/Account based in[:\s]+([^\n\r]+)/i);
        return match ? match[1].trim() : null;
      }
    } catch (error) {
      logger.debug(`Failed to get location for ${profileUrl}:`, error);
    }
    return null;
  }
}
