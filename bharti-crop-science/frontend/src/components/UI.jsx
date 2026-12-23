import { AlertCircle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react';

export function LoadingState({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500">
      <Loader2 className="w-6 h-6 animate-spin text-forest-700 mb-2" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

export function EmptyState({ title = 'No records found', description = 'Try adjusting your filters or add a new entry.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
      <Inbox className="w-8 h-8 text-slate-400 mb-2" />
      <p className="text-sm font-medium text-slate-800">{title}</p>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
    </div>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm">
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function SuccessBanner({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 p-3 rounded-md bg-forest-50 border border-forest-200 text-forest-800 text-sm">
      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    present: 'bg-forest-100 text-forest-800 border-forest-200',
    absent: 'bg-red-100 text-red-800 border-red-200',
    not_marked: 'bg-amber-100 text-amber-800 border-amber-200',
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    approved: 'bg-forest-100 text-forest-800 border-forest-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    active: 'bg-forest-100 text-forest-800 border-forest-200',
    inactive: 'bg-slate-100 text-slate-600 border-slate-200',
    cash: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    upi: 'bg-sky-50 text-sky-800 border-sky-200',
    bank_transfer: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    cheque: 'bg-amber-50 text-amber-800 border-amber-200',
  };
  const labels = {
    present: 'Present',
    absent: 'Absent',
    not_marked: 'Not Marked',
    pending: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
    active: 'Active',
    inactive: 'Inactive',
    cash: 'Cash',
    upi: 'UPI',
    bank_transfer: 'Bank Transfer',
    cheque: 'Cheque',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-sm text-slate-600">
      <span>
        Page {meta.page} of {meta.totalPages} ({meta.total} total)
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-secondary py-1.5 px-3"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn-secondary py-1.5 px-3"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="bg-white rounded-lg shadow-lg border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
