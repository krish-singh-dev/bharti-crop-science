import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import { EmptyState, ErrorBanner, LoadingState, Pagination } from '../../components/UI';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadLogs(targetPage = page) {
    setLoading(true);
    try {
      const res = await api.get('/audit-logs', { params: { page: targetPage, limit: 20 } });
      setLogs(res.data.data.logs);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs(page);
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
        <p className="text-sm text-slate-500 mt-1">
          Immutable log of administrative actions and attendance corrections
        </p>
      </div>

      <ErrorBanner message={error} />

      <div className="card p-5">
        {loading ? (
          <LoadingState />
        ) : logs.length === 0 ? (
          <EmptyState title="No audit logs recorded yet" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Timestamp</th>
                    <th className="py-2.5 px-3 font-medium">Actor</th>
                    <th className="py-2.5 px-3 font-medium">Action</th>
                    <th className="py-2.5 px-3 font-medium">Entity</th>
                    <th className="py-2.5 px-3 font-medium">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="py-2.5 px-3 text-slate-600">{formatDateTime(log.createdAt)}</td>
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-900">{log.actorId?.name || '-'}</p>
                        <p className="text-xs text-slate-500">{log.actorId?.employeeId || ''}</p>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{log.action}</td>
                      <td className="py-2.5 px-3 text-slate-600">{log.entityType}</td>
                      <td className="py-2.5 px-3 text-slate-600">{log.reason || '-'}</td>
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
