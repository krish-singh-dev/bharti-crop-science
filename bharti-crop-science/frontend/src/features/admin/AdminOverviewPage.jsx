import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { getErrorMessage } from '../../services/api';
import { formatINR, paymentModeLabel } from '../../utils/format';
import { ErrorBanner, LoadingState } from '../../components/UI';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  async function loadDashboard(s = startDate, e = endDate) {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (s) params.startDate = s;
      if (e) params.endDate = e;
      const res = await api.get('/reports/dashboard', { params });
      setData(res.data.data);
      if (!s) setStartDate(res.data.data.period.startDate);
      if (!e) setEndDate(res.data.data.period.endDate);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading && !data) return <LoadingState text="Loading admin overview..." />;
  if (error && !data) return <ErrorBanner message={error} />;
  if (!data) return null;

  const { cards } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
          <p className="text-sm text-slate-500 mt-1">
            Company-wide attendance, orders, and collections (Today: {data.period.today})
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="block text-xs text-slate-500 mb-1">From</label>
            <input
              type="date"
              className="input-field py-1.5"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">To</label>
            <input
              type="date"
              className="input-field py-1.5"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={() => loadDashboard(startDate, endDate)}
            className="btn-primary py-1.5"
          >
            Apply
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />

      {/* Attendance Today Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">Active Employees</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{cards.activeEmployees}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">Present Today</p>
          <p className="text-2xl font-bold text-forest-700 mt-1">{cards.presentToday}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">Absent Today</p>
          <p className="text-2xl font-bold text-red-700 mt-1">{cards.absentToday}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-slate-500 uppercase">Not Marked Today</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{cards.notMarkedToday}</p>
        </div>
      </div>

      {/* Period Financial Cards (Order Value vs Actual Collections) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Orders (Selected Period)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{cards.ordersCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Order Value (Not Collected Revenue)
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatINR(cards.orderValueMinor)}
          </p>
        </div>
        <div className="card p-5 bg-forest-50/50 border-forest-200">
          <p className="text-xs font-medium text-forest-800 uppercase">
            Actual Collections (Selected Period)
          </p>
          <p className="text-2xl font-bold text-forest-900 mt-1">
            {formatINR(cards.collectionTotalMinor)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Collection Trend (INR)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.collectionTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="businessDate" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="totalAmountRupees"
                  name="Collections (₹)"
                  stroke="#14532d"
                  fill="#dcfce7"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Order Value Trend (INR)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.orderTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="businessDate" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="totalAmountRupees"
                  name="Order Value (₹)"
                  stroke="#334155"
                  fill="#e2e8f0"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Employee-wise Collection Summary & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Employee-wise Collection Summary
          </h2>
          {data.employeeCollectionSummary.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No collections in selected period.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {data.employeeCollectionSummary.map((emp) => (
                <div key={emp.employeeId} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{emp.name}</p>
                    <p className="text-xs text-slate-500">
                      {emp.empCode} • {emp.count} entries
                    </p>
                  </div>
                  <span className="font-semibold text-forest-800">
                    {formatINR(emp.totalAmountMinor)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Recent Collections</h2>
          {data.recentCollections.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No recent collections.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {data.recentCollections.map((c) => (
                <div key={c._id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{c.customerName}</p>
                    <p className="text-xs text-slate-500">
                      {c.employeeId?.name} • {paymentModeLabel(c.paymentMode)} • {c.businessDate}
                    </p>
                  </div>
                  <span className="font-semibold text-forest-800">{formatINR(c.amountMinor)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
