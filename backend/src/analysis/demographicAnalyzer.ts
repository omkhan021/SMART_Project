import https from 'https';
import { logger } from '../utils/logger';

export interface DemographicResult {
  gender: string | null;
  genderProbability: number;
  ageRange: string | null;
}

const demographicCache = new Map<string, DemographicResult>();

async function fetchJson(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

export async function analyzeDemographics(username: string): Promise<DemographicResult> {
  // Clean username - extract first name if possible
  const firstName = username.replace(/[^a-zA-Z]/g, '').slice(0, 20).toLowerCase();

  if (!firstName || firstName.length < 2) {
    return { gender: null, genderProbability: 0, ageRange: null };
  }

  const cached = demographicCache.get(firstName);
  if (cached) return cached;

  try {
    const [genderData, ageData] = await Promise.all([
      fetchJson(`https://api.genderize.io?name=${encodeURIComponent(firstName)}`).catch(() => null),
      fetchJson(`https://api.agify.io?name=${encodeURIComponent(firstName)}`).catch(() => null),
    ]);

    const gender = genderData?.gender || null;
    const genderProb = genderData?.probability || 0;
    const age = ageData?.age;

    let ageRange: string | null = null;
    if (age) {
      if (age < 18) ageRange = '13-17';
      else if (age < 25) ageRange = '18-24';
      else if (age < 35) ageRange = '25-34';
      else if (age < 45) ageRange = '35-44';
      else if (age < 55) ageRange = '45-54';
      else if (age < 65) ageRange = '55-64';
      else ageRange = '65+';
    }

    const result: DemographicResult = { gender, genderProbability: genderProb, ageRange };
    demographicCache.set(firstName, result);
    return result;
  } catch (error) {
    logger.debug(`Demographics lookup failed for ${username}:`, error);
    return { gender: null, genderProbability: 0, ageRange: null };
  }
}

export async function analyzeDemographicsBatch(usernames: string[]): Promise<DemographicResult[]> {
  const results: DemographicResult[] = [];
  for (const username of usernames) {
    const result = await analyzeDemographics(username);
    results.push(result);
    await new Promise(r => setTimeout(r, 100)); // Small delay
  }
  return results;
}
