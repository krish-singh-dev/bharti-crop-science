import { useEffect, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  SuccessBanner,
} from '../../components/UI';

export default function AdminAttendancePage() {
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [businessDate, setBusinessDate] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [correcting, setCorrecting] = useState(null);
  const [newStatus, setNewStatus] = useState('present');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadAttendance(targetPage = page) {
    setLoading(true);
    try {
      const params = { page: targetPage, limit: 20, status };
      if (businessDate) params.businessDate = businessDate;
      const res = await api.get('/attendance', { params });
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
  }, [page, status]);

  function openCorrection(rec) {
    setCorrecting(rec);
    setNewStatus(rec.status === 'present' ? 'absent' : 'present');
    setReason('');
  }

  async function handleCorrect(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.patch(`/attendance/${correcting._id}`, { status: newStatus, reason });
      setSuccess('Attendance corrected and audit-logged.');
      setCorrecting(null);
      await loadAttendance(page);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApproval(rec, approvalStatus) {
    setError('');
    setSuccess('');
    try {
      await api.patch(`/attendance/${rec._id}/approval`, { approvalStatus });
      setSuccess(`Attendance ${approvalStatus} and audit-logged.`);
      await loadAttendance(page);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance Register</h1>
        <p className="text-sm text-slate-500 mt-1">
          View company-wide attendance and make audited corrections
        </p>
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div className="card p-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Business Date</label>
          <input
            type="date"
            className="input-field"
            value={businessDate}
            onChange={(e) => setBusinessDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Status</label>
          <select
            className="input-field"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
          </select>
        </div>
        <button type="button" onClick={() => loadAttendance(1)} className="btn-primary">
          Filter
        </button>
        <button
          type="button"
          onClick={() => {
            const params = new URLSearchParams({ format: 'xlsx' });
            if (businessDate) {
              params.set('startDate', businessDate);
              params.set('endDate', businessDate);
            }
            if (status && status !== 'all') params.set('status', status);
            const base = import.meta.env.VITE_API_URL || '/api';
            window.open(`${base}/reports/attendance?${params.toString()}`, '_blank');
          }}
          className="btn-secondary"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export Excel
        </button>
      </div>

      <div className="card p-5">
        {loading ? (
          <LoadingState />
        ) : records.length === 0 ? (
          <EmptyState title="No attendance records found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Date</th>
                    <th className="py-2.5 px-3 font-medium">Employee</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium">Approval</th>
                    <th className="py-2.5 px-3 font-medium">Marked At</th>
                    <th className="py-2.5 px-3 font-medium">Correction Reason</th>
                    <th className="py-2.5 px-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((r) => (
                    <tr key={r._id}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{r.businessDate}</td>
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-900">{r.employeeId?.name}</p>
                        <p className="text-xs text-slate-500">{r.employeeId?.employeeId}</p>
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={r.approvalStatus || 'approved'} />
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{formatDateTime(r.markedAt)}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.correctionReason || '-'}</td>
                      <td className="py-2.5 px-3 text-right space-x-2">
                        {r.approvalStatus === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApproval(r, 'approved')}
                              className="text-xs font-medium text-forest-700 hover:underline"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproval(r, 'rejected')}
                              className="text-xs font-medium text-red-700 hover:underline"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openCorrection(r)}
                          className="text-xs font-medium text-slate-700 hover:underline"
                        >
                          Correct
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <Modal
        open={Boolean(correcting)}
        title="Correct Attendance Record"
        onClose={() => setCorrecting(null)}
      >
        <form onSubmit={handleCorrect} className="space-y-4">
          <p className="text-sm text-slate-600">
            Employee: <span className="font-medium text-slate-900">{correcting?.employeeId?.name}</span> (
            {correcting?.businessDate})
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">New Status</label>
            <select
              className="input-field"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <option value="present">Present</option>
              <option value="absent">Absent</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mandatory Reason *
            </label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="Explain why this attendance record is being corrected..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCorrecting(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Save Correction'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
