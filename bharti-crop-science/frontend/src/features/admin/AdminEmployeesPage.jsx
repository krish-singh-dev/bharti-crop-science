import { useEffect, useState } from 'react';
import { Plus, Search, Edit2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  Modal,
  Pagination,
  StatusBadge,
  SuccessBanner,
} from '../../components/UI';

const initialForm = {
  employeeId: '',
  name: '',
  email: '',
  phone: '',
  department: '',
  role: 'employee',
  password: '',
};

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  async function loadEmployees(targetPage = page) {
    setLoading(true);
    try {
      const res = await api.get('/employees', {
        params: { page: targetPage, limit: 15, search, isActive: statusFilter, role: roleFilter },
      });
      setEmployees(res.data.data.employees);
      setMeta(res.data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees(page);
  }, [page, statusFilter, roleFilter]);

  function openCreate(defaultRole = 'employee') {
    setEditing(null);
    setForm({ ...initialForm, role: defaultRole });
    setModalOpen(true);
  }

  function openEdit(emp) {
    setEditing(emp);
    setForm({
      employeeId: emp.employeeId,
      name: emp.name,
      email: emp.email || '',
      phone: emp.phone || '',
      department: emp.department || '',
      password: '',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      if (editing) {
        await api.patch(`/employees/${editing._id}`, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          department: form.department,
          ...(form.password ? { password: form.password } : {}),
        });
        setSuccess('Employee updated successfully.');
      } else {
        await api.post('/employees', form);
        setSuccess(
          form.role === 'admin' ? 'Admin created successfully.' : 'Employee created successfully.'
        );
      }
      setModalOpen(false);
      await loadEmployees(1);
      setPage(1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(emp) {
    setError('');
    setSuccess('');
    try {
      await api.patch(`/employees/${emp._id}/status`, { isActive: !emp.isActive });
      setSuccess(`Employee ${emp.isActive ? 'deactivated' : 'activated'}.`);
      await loadEmployees(page);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employees</h1>
          <p className="text-sm text-slate-500 mt-1">Manage employee accounts and access status</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => openCreate('admin')} className="btn-secondary">
            <Plus className="w-4 h-4" /> Add Admin
          </button>
          <button type="button" onClick={() => openCreate('employee')} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search by name, ID, email, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadEmployees(1)}
          />
        </div>
        <select
          className="input-field sm:w-40"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Roles</option>
          <option value="employee">Employees</option>
          <option value="admin">Admins</option>
        </select>
        <select
          className="input-field sm:w-44"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
        <button type="button" onClick={() => loadEmployees(1)} className="btn-secondary">
          Search
        </button>
      </div>

      {/* Table */}
      <div className="card p-5">
        {loading ? (
          <LoadingState />
        ) : employees.length === 0 ? (
          <EmptyState title="No employees found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Employee ID</th>
                    <th className="py-2.5 px-3 font-medium">Name</th>
                    <th className="py-2.5 px-3 font-medium">Role</th>
                    <th className="py-2.5 px-3 font-medium">Department</th>
                    <th className="py-2.5 px-3 font-medium">Phone</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp) => (
                    <tr key={emp._id}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{emp.employeeId}</td>
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-900">{emp.name}</p>
                        <p className="text-xs text-slate-500">{emp.email || '-'}</p>
                      </td>
                      <td className="py-2.5 px-3 capitalize text-slate-700 font-medium">{emp.role}</td>
                      <td className="py-2.5 px-3 text-slate-600">{emp.department || '-'}</td>
                      <td className="py-2.5 px-3 text-slate-600">{emp.phone || '-'}</td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={emp.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEdit(emp)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-forest-800"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(emp)}
                          className={`text-xs font-medium ${
                            emp.isActive ? 'text-red-700 hover:underline' : 'text-forest-700 hover:underline'
                          }`}
                        >
                          {emp.isActive ? 'Deactivate' : 'Activate'}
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
        open={modalOpen}
        title={
          editing
            ? `Edit User (${editing.employeeId})`
            : form.role === 'admin'
            ? 'Add New Admin'
            : 'Add New Employee'
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {!editing && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Employee ID *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. BCS-EMP-001"
                  value={form.employeeId}
                  onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                <select
                  className="input-field"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                className="input-field"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                className="input-field"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
            <input
              type="text"
              className="input-field"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {editing ? 'New Password (leave blank to keep current)' : 'Password *'}
            </label>
            <input
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!editing}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
