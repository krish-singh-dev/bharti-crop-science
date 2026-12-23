import { useEffect, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Pagination,
  StatusBadge,
} from '../../components/UI';

export default function AdminCollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [totalAmountMinor, setTotalAmountMinor] = useState(0);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [paymentMode, setPaymentMode] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadCollections(targetPage = page) {
    setLoading(true);
    try {
      const params = { page: targetPage, limit: 20, paymentMode };
      if (customerName) params.customerName = customerName;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const res = await api.get('/collections', { params });
      setCollections(res.data.data.collections);
      setTotalAmountMinor(res.data.data.summary?.totalAmountMinor || 0);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCollections(page);
  }, [page, paymentMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Collections Register</h1>
          <p className="text-sm text-slate-500 mt-1">Company-wide customer payment collections</p>
        </div>
        <div className="card px-4 py-2.5 bg-forest-50 border-forest-200">
          <p className="text-xs text-forest-700 font-medium">Filtered Total</p>
          <p className="text-lg font-bold text-forest-900">{formatINR(totalAmountMinor)}</p>
        </div>
      </div>

      <ErrorBanner message={error} />

      <div className="card p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs text-slate-500 mb-1">Customer</label>
          <input
            type="text"
            className="input-field"
            placeholder="Search customer..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Payment Mode</label>
          <select
            className="input-field"
            value={paymentMode}
            onChange={(e) => {
              setPaymentMode(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Modes</option>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cheque">Cheque</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">From</label>
          <input
            type="date"
            className="input-field"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">To</label>
          <input
            type="date"
            className="input-field"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <button type="button" onClick={() => loadCollections(1)} className="btn-primary">
          Filter
        </button>
        <button
          type="button"
          onClick={() => {
            const params = new URLSearchParams({ format: 'xlsx' });
            if (startDate) params.set('startDate', startDate);
            if (endDate) params.set('endDate', endDate);
            if (paymentMode && paymentMode !== 'all') params.set('paymentMode', paymentMode);
            const base = import.meta.env.VITE_API_URL || '/api';
            window.open(`${base}/reports/collections?${params.toString()}`, '_blank');
          }}
          className="btn-secondary"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export Excel
        </button>
      </div>

      <div className="card p-5">
        {loading ? (
          <LoadingState />
        ) : collections.length === 0 ? (
          <EmptyState title="No collections found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Collection #</th>
                    <th className="py-2.5 px-3 font-medium">Date</th>
                    <th className="py-2.5 px-3 font-medium">Employee</th>
                    <th className="py-2.5 px-3 font-medium">Customer</th>
                    <th className="py-2.5 px-3 font-medium">Mode</th>
                    <th className="py-2.5 px-3 font-medium">Reference</th>
                    <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {collections.map((c) => (
                    <tr key={c._id}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{c.collectionNumber}</td>
                      <td className="py-2.5 px-3 text-slate-600">{c.businessDate}</td>
                      <td className="py-2.5 px-3">
                        <p className="text-slate-900">{c.employeeId?.name}</p>
                        <p className="text-xs text-slate-500">{c.employeeId?.employeeId}</p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-900">{c.customerName}</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={c.paymentMode} />
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{c.referenceNumber || '-'}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-forest-800">
                        {formatINR(c.amountMinor)}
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
    </div>
  );
}
