import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  ShoppingBag,
  IndianRupee,
  FileBarChart,
  ShieldAlert,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/admin/employees', label: 'Employees', icon: Users },
        { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
        { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
        { to: '/admin/collections', label: 'Collections', icon: IndianRupee },
        { to: '/admin/reports', label: 'Reports & Exports', icon: FileBarChart },
        { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
        { to: '/profile', label: 'Profile', icon: UserCircle },
      ]
    : [
        { to: '/employee', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/employee/attendance', label: 'Attendance', icon: CalendarCheck },
        { to: '/employee/orders', label: 'My Orders', icon: ShoppingBag },
        { to: '/employee/collections', label: 'My Collections', icon: IndianRupee },
        { to: '/profile', label: 'Profile', icon: UserCircle },
      ];

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2.5">
        <img
          src="/logo.jpg"
          alt="Bharti Crop Science"
          className="w-9 h-9 rounded-md object-contain bg-white border border-slate-100 shrink-0"
        />
        <div>
          <Link to={isAdmin ? '/admin' : '/employee'} className="text-sm font-bold text-slate-900 block leading-tight">
            Bharti Crop Science
          </Link>
          <span className="text-[11px] font-medium text-forest-700 uppercase tracking-wider">
            {isAdmin ? 'Admin Portal' : 'Employee Portal'}
          </span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-forest-50 text-forest-800 border border-forest-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
          <p className="text-xs text-slate-500 truncate">{user?.employeeId}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-red-700 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="fixed inset-y-0 left-0 w-64">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <img
              src="/logo.jpg"
              alt="Bharti Crop Science"
              className="w-7 h-7 rounded object-contain bg-white"
            />
            <span className="font-bold text-sm text-slate-900">Bharti Crop Science</span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-md text-slate-600 hover:bg-slate-100"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
