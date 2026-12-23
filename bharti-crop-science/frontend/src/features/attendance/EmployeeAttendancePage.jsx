import { useEffect, useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Pagination,
  StatusBadge,
  SuccessBanner,
} from '../../components/UI';

export default function EmployeeAttendancePage() {
  const [today, setToday] = useState(null);
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadAttendance(targetPage = page) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/attendance/my', { params: { page: targetPage, limit: 15 } });
      setToday(res.data.data.today);
      setRecords(res.data.data.records);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAttendance(page);
  }, [page]);

  async function handleMark(status) {
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/attendance', { status });
      setSuccess(`Attendance marked as ${status.toUpperCase()} for today.`);
      await loadAttendance(1);
      setPage(1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>
        <p className="text-sm text-slate-500 mt-1">
          Mark your daily attendance and view your history
        </p>
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      {/* Today's Action Card */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">
              Today ({today?.businessDate || '...'})
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span className="text-sm text-slate-700">Current Status:</span>
              <StatusBadge status={today?.status || 'not_marked'} />
              {today?.record?.approvalStatus && (
                <StatusBadge status={today.record.approvalStatus} />
              )}
            </div>
          </div>

          {today?.status === 'not_marked' && (
            <div className="flex gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleMark('present')}
                className="btn-primary"
              >
                <CheckCircle className="w-4 h-4" />
                Mark Present
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleMark('absent')}
                className="btn-secondary text-red-700 border-red-200 hover:bg-red-50"
              >
                <XCircle className="w-4 h-4" />
                Mark Absent
              </button>
            </div>
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="card p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Attendance History</h2>
        {loading ? (
          <LoadingState />
        ) : records.length === 0 ? (
          <EmptyState title="No attendance records yet" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Business Date</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium">Approval</th>
                    <th className="py-2.5 px-3 font-medium">Marked At</th>
                    <th className="py-2.5 px-3 font-medium">Remarks / Correction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((r) => (
                    <tr key={r._id}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{r.businessDate}</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={r.approvalStatus || 'approved'} />
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{formatDateTime(r.markedAt)}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.correctionReason || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
