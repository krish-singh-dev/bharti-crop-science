import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sprout, Lock, User } from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { getErrorMessage } from '../../services/api';
import { ErrorBanner } from '../../components/UI';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your Employee ID / Email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(identifier, password);
      navigate(user.role === 'admin' ? '/admin' : '/employee', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md card p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-forest-800 text-white flex items-center justify-center mb-3">
            <Sprout className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Bharti Crop Science</h1>
          <p className="text-sm text-slate-500 mt-1">
            Employee Attendance, Order & Collection Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorBanner message={error} />

          <div>
            <label htmlFor="identifier" className="block text-sm font-medium text-slate-700 mb-1">
              Employee ID or Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="identifier"
                type="text"
                className="input-field pl-9"
                placeholder="e.g. BCS-EMP-001 or name@bharticrop.local"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="password"
                type="password"
                className="input-field pl-9"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
