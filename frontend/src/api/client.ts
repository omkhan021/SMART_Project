import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export async function startAnalysis(url: string): Promise<{ jobId: string; platform: string; status: string }> {
  const { data } = await api.post('/analyze', { url });
  return data;
}

export async function getJobStatus(jobId: string) {
  const { data } = await api.get(`/status/${jobId}`);
  return data;
}

export async function getResults(jobId: string, page = 1, limit = 50, sentiment?: string) {
  const params: Record<string, unknown> = { page, limit };
  if (sentiment) params.sentiment = sentiment;
  const { data } = await api.get(`/results/${jobId}`, { params });
  return data;
}

export function getExportUrl(jobId: string, format: 'json' | 'csv' | 'excel'): string {
  return `/api/export/${jobId}/${format}`;
}
