import { Download } from 'lucide-react';
import { getExportUrl } from '../api/client';

interface Props { jobId: string; }

export default function ExportButtons({ jobId }: Props) {
  const handleExport = (format: 'csv' | 'excel' | 'json') => {
    const url = getExportUrl(jobId, format);
    window.open(url, '_blank');
  };

  return (
    <div className="flex gap-2 flex-wrap">
      <button onClick={() => handleExport('csv')} className="btn-secondary text-sm">
        <Download className="w-4 h-4" /> CSV
      </button>
      <button onClick={() => handleExport('excel')} className="btn-secondary text-sm">
        <Download className="w-4 h-4" /> Excel
      </button>
      <button onClick={() => handleExport('json')} className="btn-secondary text-sm">
        <Download className="w-4 h-4" /> JSON
      </button>
    </div>
  );
}
