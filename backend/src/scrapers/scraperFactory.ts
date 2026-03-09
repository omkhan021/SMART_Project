import { Platform } from '../utils/urlParser';
import { BaseScraper } from './baseScraper';
import { TwitterScraper } from './twitterScraper';
import { InstagramScraper } from './instagramScraper';
import { TikTokScraper } from './tiktokScraper';
import { FacebookScraper } from './facebookScraper';
import { ThreadsScraper } from './threadsScraper';
import { TruthSocialScraper } from './truthsocialScraper';

export function createScraper(platform: Platform): BaseScraper {
  switch (platform) {
    case 'twitter': return new TwitterScraper();
    case 'instagram': return new InstagramScraper();
    case 'tiktok': return new TikTokScraper();
    case 'facebook': return new FacebookScraper();
    case 'threads': return new ThreadsScraper();
    case 'truthsocial': return new TruthSocialScraper();
    default: throw new Error(`Unsupported platform: ${platform}`);
  }
}
