export type Platform = 'twitter' | 'instagram' | 'facebook' | 'tiktok' | 'threads' | 'truthsocial' | 'unknown';

export interface ParsedUrl {
  platform: Platform;
  postId: string | null;
  username: string | null;
  originalUrl: string;
}

export function parseUrl(url: string): ParsedUrl {
  const result: ParsedUrl = {
    platform: 'unknown',
    postId: null,
    username: null,
    originalUrl: url,
  };

  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase().replace('www.', '');

    if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
      result.platform = 'twitter';
      const match = parsed.pathname.match(/\/(\w+)\/status\/(\d+)/);
      if (match) {
        result.username = match[1];
        result.postId = match[2];
      }
    } else if (hostname.includes('instagram.com')) {
      result.platform = 'instagram';
      const match = parsed.pathname.match(/\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
      if (match) result.postId = match[2];
    } else if (hostname.includes('facebook.com')) {
      result.platform = 'facebook';
      const match = parsed.pathname.match(/\/(\d+)|posts\/(\d+)|videos\/(\d+)/);
      if (match) result.postId = match[1] || match[2] || match[3];
      if (!result.postId) {
        const idParam = parsed.searchParams.get('story_fbid') || parsed.searchParams.get('id');
        result.postId = idParam;
      }
    } else if (hostname.includes('tiktok.com')) {
      result.platform = 'tiktok';
      const match = parsed.pathname.match(/\/@([^\/]+)\/video\/(\d+)/);
      if (match) {
        result.username = match[1];
        result.postId = match[2];
      }
    } else if (hostname.includes('threads.net')) {
      result.platform = 'threads';
      const match = parsed.pathname.match(/\/@([^\/]+)\/post\/([A-Za-z0-9_-]+)/);
      if (match) {
        result.username = match[1];
        result.postId = match[2];
      }
    } else if (hostname.includes('truthsocial.com')) {
      result.platform = 'truthsocial';
      const match = parsed.pathname.match(/\/@([^\/]+)\/posts\/(\d+)/);
      if (match) {
        result.username = match[1];
        result.postId = match[2];
      }
    }
  } catch (e) {
    // Invalid URL
  }

  return result;
}
