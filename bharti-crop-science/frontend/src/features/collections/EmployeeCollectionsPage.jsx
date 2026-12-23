import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Pagination,
  StatusBadge,
  SuccessBanner,
} from '../../components/UI';

export default function EmployeeCollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [todaySummary, setTodaySummary] = useState({ totalAmountMinor: 0, count: 0 });
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [remarks, setRemarks] = useState('');

  async function loadCollections(targetPage = page) {
    setLoading(true);
    try {
      const res = await api.get('/collections/my', { params: { page: targetPage, limit: 15 } });
      setCollections(res.data.data.collections);
      setTodaySummary(res.data.data.todaySummary);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCollections(page);
  }, [page]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!customerName.trim() || Number(amount) <= 0) {
      setError('Customer name and positive amount are required.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/collections', {
        customerName,
        amount: Number(amount),
        paymentMode,
        referenceNumber,
        remarks,
      });
      setSuccess('Collection entry recorded.');
      setCustomerName('');
      setAmount('');
      setReferenceNumber('');
      setRemarks('');
      setPage(1);
      await loadCollections(1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Collections</h1>
          <p className="text-sm text-slate-500 mt-1">Record customer payments and view daily totals</p>
        </div>
        <div className="card px-4 py-2.5 bg-forest-50 border-forest-200">
          <p className="text-xs text-forest-700 font-medium">Today&apos;s Total ({todaySummary.count} entries)</p>
          <p className="text-lg font-bold text-forest-900">{formatINR(todaySummary.totalAmountMinor)}</p>
        </div>
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      {/* Add Collection Form */}
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Record Collection Entry</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Customer Name *</label>
            <input
              type="text"
              className="input-field"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹) *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="input-field"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Payment Mode *</label>
            <select
              className="input-field"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reference #</label>
            <input
              type="text"
              className="input-field"
              placeholder="UTR / Cheque No."
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
            <input
              type="text"
              className="input-field"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary shrink-0">
            {submitting ? 'Saving...' : 'Save Collection'}
          </button>
        </div>
      </form>

      {/* Collection History */}
      <div className="card p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Collection History</h2>
        {loading ? (
          <LoadingState />
        ) : collections.length === 0 ? (
          <EmptyState title="No collections recorded yet" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Collection #</th>
                    <th className="py-2.5 px-3 font-medium">Date</th>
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
