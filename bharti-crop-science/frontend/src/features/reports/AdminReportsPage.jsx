import { useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';

export default function AdminReportsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  function downloadReport(type, format) {
    const params = new URLSearchParams({ format });
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    const base = import.meta.env.VITE_API_URL || '/api';
    window.open(`${base}/reports/${type}?${params.toString()}`, '_blank');
  }

  const reports = [
    {
      key: 'attendance',
      title: 'Attendance Report',
      description: 'Export employee attendance records with status and correction reasons.',
    },
    {
      key: 'orders',
      title: 'Orders Report',
      description: 'Export product orders and order values (separate from collections).',
    },
    {
      key: 'collections',
      title: 'Collections Report',
      description: 'Export customer-wise payment collections with payment modes and references.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports & Exports</h1>
        <p className="text-sm text-slate-500 mt-1">
          Download Excel (.xlsx) and PDF (.pdf) reports with active date filters
        </p>
      </div>

      <div className="card p-4 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs text-slate-500 mb-1">From Date</label>
          <input
            type="date"
            className="input-field"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">To Date</label>
          <input
            type="date"
            className="input-field"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reports.map((rep) => (
          <div key={rep.key} className="card p-5 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">{rep.title}</h2>
              <p className="text-sm text-slate-500 mt-1">{rep.description}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => downloadReport(rep.key, 'xlsx')}
                className="btn-primary flex-1 text-xs"
              >
                <FileSpreadsheet className="w-4 h-4" /> Excel
              </button>
              <button
                type="button"
                onClick={() => downloadReport(rep.key, 'pdf')}
                className="btn-secondary flex-1 text-xs"
              >
                <FileText className="w-4 h-4" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
