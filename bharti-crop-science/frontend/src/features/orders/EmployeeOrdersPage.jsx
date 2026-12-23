import { useEffect, useState } from 'react';
import { Plus, Trash2, Eye } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatINR } from '../../utils/format';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Modal,
  Pagination,
  SuccessBanner,
} from '../../components/UI';

const emptyItem = { productName: '', quantity: 1, unit: 'unit', unitPrice: '' };

export default function EmployeeOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState([{ ...emptyItem }]);

  const [selectedOrder, setSelectedOrder] = useState(null);

  async function loadOrders(targetPage = page) {
    setLoading(true);
    try {
      const res = await api.get('/orders/my', { params: { page: targetPage, limit: 15 } });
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

  function updateItem(index, field, value) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
  }

  function addItemRow() {
    setItems((prev) => [...prev, { ...emptyItem }]);
  }

  function removeItemRow(index) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  const estimatedTotalMinor = items.reduce((sum, it) => {
    const qty = Number(it.quantity) || 0;
    const price = Number(it.unitPrice) || 0;
    return sum + Math.round(qty * Math.round(price * 100));
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/orders', {
        customerName,
        customerPhone,
        customerAddress,
        remarks,
        items: items.map((it) => ({
          productName: it.productName,
          quantity: Number(it.quantity),
          unit: it.unit || 'unit',
          unitPrice: Number(it.unitPrice),
        })),
      });
      setSuccess('Order submitted successfully.');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setRemarks('');
      setItems([{ ...emptyItem }]);
      setPage(1);
      await loadOrders(1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create product orders and view your submitted orders
        </p>
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      {/* Create Order Form */}
      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900">Create New Order</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              className="input-field"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Customer Phone
            </label>
            <input
              type="text"
              className="input-field"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Customer Address
            </label>
            <input
              type="text"
              className="input-field"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
            />
          </div>
        </div>

        {/* Dynamic Product Rows */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-800">Product Line Items</h3>
            <button type="button" onClick={addItemRow} className="btn-secondary py-1.5 px-3 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Product
            </button>
          </div>

          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-3 rounded-md bg-slate-50 border border-slate-200"
            >
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. BioGrow 500ml"
                  value={item.productName}
                  onChange={(e) => updateItem(idx, 'productName', e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Qty *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input-field"
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Unit</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="kg / ltr / unit"
                  value={item.unit}
                  onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Unit Price (₹) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="input-field"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeItemRow(idx)}
                  disabled={items.length <= 1}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-30"
                  aria-label="Remove product row"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-slate-200">
          <div className="flex-1 max-w-md">
            <input
              type="text"
              className="input-field"
              placeholder="Optional order remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-500">Estimated Order Value</p>
              <p className="text-lg font-bold text-slate-900">{formatINR(estimatedTotalMinor)}</p>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Submitting...' : 'Submit Order'}
            </button>
          </div>
        </div>
      </form>

      {/* Orders List */}
      <div className="card p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Order History</h2>
        {loading ? (
          <LoadingState />
        ) : orders.length === 0 ? (
          <EmptyState title="No orders submitted yet" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Order #</th>
                    <th className="py-2.5 px-3 font-medium">Date</th>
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
                <p className="text-slate-500">Business Date</p>
                <p className="font-medium text-slate-900">{selectedOrder.businessDate}</p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <p className="font-medium text-slate-800 mb-2">Line Items</p>
              <div className="space-y-2">
                {selectedOrder.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-xs bg-slate-50 p-2 rounded">
                    <span>
                      {it.productName} ({it.quantity} {it.unit} × {formatINR(it.unitPriceMinor)})
                    </span>
                    <span className="font-semibold">{formatINR(it.lineTotalMinor)}</span>
                  </div>
                ))}
              </div>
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
