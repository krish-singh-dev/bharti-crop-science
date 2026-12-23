import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ShoppingBag, IndianRupee, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { formatINR, paymentModeLabel } from '../../utils/format';
import { ErrorBanner, LoadingState, StatusBadge } from '../../components/UI';

export default function EmployeeOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/reports/my-dashboard');
        setData(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingState text="Loading your dashboard..." />;
  if (error) return <ErrorBanner message={error} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {data.employee.name}</h1>
          <p className="text-sm text-slate-500">
            ID: {data.employee.employeeId} • Business Date: {data.businessDate}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/employee/attendance" className="btn-secondary">
            <CalendarCheck className="w-4 h-4" />
            Attendance
          </Link>
          <Link to="/employee/orders" className="btn-primary">
            <ShoppingBag className="w-4 h-4" />
            New Order
          </Link>
          <Link to="/employee/collections" className="btn-primary">
            <IndianRupee className="w-4 h-4" />
            Add Collection
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Today&apos;s Attendance</p>
          <div className="mt-2">
            <StatusBadge status={data.todayAttendance} />
          </div>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Today&apos;s Orders</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{data.todayOrdersCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Today&apos;s Order Value</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatINR(data.todayOrderValueMinor)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Today&apos;s Collections</p>
          <p className="text-2xl font-bold text-forest-800 mt-1">
            {formatINR(data.todayCollectionTotalMinor)}
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Orders</h2>
            <Link to="/employee/orders" className="text-xs font-medium text-forest-700 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No orders recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentOrders.map((o) => (
                <div key={o._id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{o.customerName}</p>
                    <p className="text-xs text-slate-500">
                      {o.orderNumber} • {o.businessDate}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900">{formatINR(o.totalAmountMinor)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Collections</h2>
            <Link to="/employee/collections" className="text-xs font-medium text-forest-700 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.recentCollections.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No collections recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentCollections.map((c) => (
                <div key={c._id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{c.customerName}</p>
                    <p className="text-xs text-slate-500">
                      {paymentModeLabel(c.paymentMode)} • {c.businessDate}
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
