import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  requestPrefill,
  submitRegistration,
} from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

export default function RegistrationFormPage() {
  const { token, user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);

  const workshopId = Number(searchParams.get('workshopId'));

  useEffect(() => {
    if (!workshopId) {
      setError('No workshop selected.');
      setLoading(false);
      return;
    }
    requestPrefill(workshopId, token)
      .then((data) => {
        setProfile(data.profile);
        setHistory(data.history);
      })
      .catch((err) => {
        setError(err.code ?? 'Failed to load pre-fill');
      })
      .finally(() => setLoading(false));
  }, [workshopId, token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const form = new FormData(e.target);
    const registrationDetails = form.get('registrationDetails') || undefined;
    try {
      await submitRegistration({ workshopId, registrationDetails }, token);
      setConfirmed(true);
    } catch (err) {
      setError(err.code ?? 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-zinc-500">Loading…</p>;
  if (!workshopId) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  if (confirmed) {
    return (
      <div className="mx-auto max-w-md mt-10 px-4 text-center">
        <div className="rounded-lg bg-green-50 p-6 text-green-800">
          <h2 className="text-lg font-semibold">Registration confirmed!</h2>
          <p className="mt-2">You have been registered for workshop #{workshopId}.</p>
        </div>
        <p className="mt-4">
          <Link to="/registrations/me" className="text-zinc-900 underline">
            View my registrations
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md mt-10 px-4">
      <h2 className="text-lg font-semibold mb-4">Register for Workshop</h2>
      {error && (
        <div role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {profile && (
        <div className="mb-6 rounded-lg bg-zinc-100 p-4">
          <h3 className="font-semibold mb-2">Your details</h3>
          <p className="text-sm"><strong>NIM:</strong> {profile.nim}</p>
          <p className="text-sm"><strong>Name:</strong> {profile.fullName}</p>
          <p className="text-sm"><strong>Program:</strong> {profile.studyProgram}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-sm">
          Registration details (optional)
          <textarea
            name="registrationDetails"
            rows={3}
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-zinc-900 py-3 px-4 text-white disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit Registration'}
        </button>
      </form>
      <p className="mt-4 text-sm text-zinc-500">
        Already registered?{' '}
        <Link to="/registrations/me" className="text-zinc-900 underline">
          View my registrations
        </Link>
      </p>
      {history.length > 0 && (
        <div className="mt-6 rounded-lg bg-zinc-100 p-4">
          <h3 className="font-semibold mb-2">Your registration history</h3>
          <ul className="text-sm space-y-1">
            {history.map((r) => (
              <li key={r.id} className="flex justify-between">
                <span>{r.title ?? 'Workshop #' + r.workshopId}</span>
                <span className="text-zinc-500">{r.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
