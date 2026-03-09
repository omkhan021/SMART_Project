export type Platform = 'twitter' | 'instagram' | 'facebook' | 'tiktok' | 'threads' | 'truthsocial' | null;

export function parseUrlPlatform(url: string): Platform {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase().replace('www.', '');
    if (host.includes('twitter.com') || host.includes('x.com')) return 'twitter';
    if (host.includes('instagram.com')) return 'instagram';
    if (host.includes('facebook.com') || host.includes('fb.com')) return 'facebook';
    if (host.includes('tiktok.com')) return 'tiktok';
    if (host.includes('threads.net')) return 'threads';
    if (host.includes('truthsocial.com')) return 'truthsocial';
  } catch {}
  return null;
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    twitter: '#1DA1F2',
    instagram: '#E1306C',
    facebook: '#1877F2',
    tiktok: '#010101',
    threads: '#000000',
    truthsocial: '#FF0000',
  };
  return colors[platform] || '#6B7280';
}

export function getPlatformIcon(platform: string): string {
  const icons: Record<string, string> = {
    twitter: '𝕏',
    instagram: '📷',
    facebook: 'f',
    tiktok: '🎵',
    threads: '@',
    truthsocial: 'T',
  };
  return icons[platform] || '🌐';
}
