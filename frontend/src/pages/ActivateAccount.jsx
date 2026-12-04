import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';

export default function ActivateAccountPage() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const email = form.get('email');
    const password = form.get('password');
    setError('');
    try {
      await apiFetch('/api/auth/activate', {
        method: 'POST',
        body: { email, password },
      });
      navigate('/login');
    } catch (err) {
      setError(err.code ?? 'Activation failed');
    }
  }

  return (
    <div className="mx-auto max-w-md mt-10 px-4 sm:px-6 sm:mt-12">
      <h2 className="text-lg font-semibold sm:text-xl mb-6">Activate account</h2>
      <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
        <div>
          <label htmlFor="activate-email" className="block text-sm font-medium sm:text-base">
            E-mail
          </label>
          <input
            id="activate-email"
            name="email"
            type="email"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2 text-sm sm:text-base focus-visible:ring-2 focus-visible:ring-zinc-900"
            aria-describedby={error ? 'activate-email-error' : undefined}
          />
        </div>
        <div>
          <label htmlFor="activate-password" className="block text-sm font-medium sm:text-base">
            Password
          </label>
          <input
            id="activate-password"
            name="password"
            type="password"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2 text-sm sm:text-base focus-visible:ring-2 focus-visible:ring-zinc-900"
            aria-describedby={error ? 'activate-password-error' : undefined}
          />
        </div>
        {error && (
          <div id="activate-email-error" role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <button
          type="submit"
          className="w-full rounded-xl bg-zinc-900 py-3 px-4 text-white focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          Activate
        </button>
      </form>
      <p className="mt-4 sm:mt-6 text-sm text-zinc-500">
        Already have an account?{' '}
        <Link to="/login" className="text-zinc-900 underline sm:text-base">
          Sign in
        </Link>
      </p>
    </div>
  );
}
