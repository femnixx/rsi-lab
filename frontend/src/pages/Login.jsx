import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';

export default function LoginPage() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const email = form.get('email');
    const password = form.get('password');
    setError('');
    try {
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      navigate('/');
    } catch (err) {
      setError(err.code ?? 'Login failed');
    }
  }

  return (
    <div className="mx-auto max-w-md mt-10 px-4">
      <h2 className="text-lg font-semibold mb-4">Sign in</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-sm">
          E-mail
          <input
            name="email"
            type="email"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        {error && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <button
          type="submit"
          className="w-full rounded-xl bg-zinc-900 py-3 px-4 text-white"
        >
          Sign in
        </button>
      </form>
      <p className="mt-4 text-sm text-zinc-500">
        No account?{' '}
        <Link to="/activate" className="text-zinc-900 underline">
          Activate account
        </Link>
      </p>
    </div>
  );
}
