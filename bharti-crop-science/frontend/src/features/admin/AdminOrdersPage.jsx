import { useEffect, useState } from 'react';
import { Eye, FileSpreadsheet } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Modal,
  Pagination,
} from '../../components/UI';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  async function loadOrders(targetPage = page) {
    setLoading(true);
    try {
      const params = { page: targetPage, limit: 20 };
      if (customerName) params.customerName = customerName;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const res = await api.get('/orders', { params });
      setOrders(res.data.data.orders);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(page);
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Orders Register</h1>
        <p className="text-sm text-slate-500 mt-1">
          Company-wide product orders (Order Value is separate from Actual Collections)
        </p>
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
        <button type="button" onClick={() => loadOrders(1)} className="btn-primary">
          Filter
        </button>
        <button
          type="button"
          onClick={() => {
            const params = new URLSearchParams({ format: 'xlsx' });
            if (startDate) params.set('startDate', startDate);
            if (endDate) params.set('endDate', endDate);
            const base = import.meta.env.VITE_API_URL || '/api';
            window.open(`${base}/reports/orders?${params.toString()}`, '_blank');
          }}
          className="btn-secondary"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export Excel
        </button>
      </div>

      <div className="card p-5">
        {loading ? (
          <LoadingState />
        ) : orders.length === 0 ? (
          <EmptyState title="No orders found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Order #</th>
                    <th className="py-2.5 px-3 font-medium">Date</th>
                    <th className="py-2.5 px-3 font-medium">Employee</th>
                    <th className="py-2.5 px-3 font-medium">Customer</th>
                    <th className="py-2.5 px-3 font-medium">Items</th>
                    <th className="py-2.5 px-3 font-medium text-right">Order Value</th>
                    <th className="py-2.5 px-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{o.orderNumber}</td>
                      <td className="py-2.5 px-3 text-slate-600">{o.businessDate}</td>
                      <td className="py-2.5 px-3">
                        <p className="text-slate-900">{o.employeeId?.name}</p>
                        <p className="text-xs text-slate-500">{o.employeeId?.employeeId}</p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-900">{o.customerName}</td>
                      <td className="py-2.5 px-3 text-slate-600">{o.items.length}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                        {formatINR(o.totalAmountMinor)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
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
        open={Boolean(selectedOrder)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
        onClose={() => setSelectedOrder(null)}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-slate-500">Customer</p>
                <p className="font-medium text-slate-900">{selectedOrder.customerName}</p>
              </div>
              <div>
                <p className="text-slate-500">Employee</p>
                <p className="font-medium text-slate-900">{selectedOrder.employeeId?.name}</p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-3 space-y-2">
              {selectedOrder.items.map((it, i) => (
                <div key={i} className="flex justify-between text-xs bg-slate-50 p-2 rounded">
                  <span>
                    {it.productName} ({it.quantity} {it.unit} × {formatINR(it.unitPriceMinor)})
                  </span>
                  <span className="font-semibold">{formatINR(it.lineTotalMinor)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 font-bold text-base">
              <span>Total Order Value</span>
              <span>{formatINR(selectedOrder.totalAmountMinor)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
