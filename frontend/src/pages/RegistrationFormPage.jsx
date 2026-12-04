import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  requestPrefill,
  submitRegistration,
} from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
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
        setError(errorMessage(err.code));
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
      setError(errorMessage(err.code));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading…</p>;
  if (!workshopId) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  if (confirmed) {
    return (
      <div className="mx-auto px-4 py-8 sm:max-w-md sm:px-6 sm:py-10 text-center">
        <div className="rounded-lg bg-green-50 p-6 text-green-800">
          <h2 className="text-lg font-semibold sm:text-xl">Registration confirmed!</h2>
          <p className="mt-2 sm:mt-4">You have been registered for workshop #{workshopId}.</p>
        </div>
        <p className="mt-4 sm:mt-6">
          <Link to="/registrations/me" className="text-zinc-900 underline sm:text-base">
            View my registrations
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto px-4 py-6 sm:max-w-md sm:px-6 sm:py-10">
      <h2 className="text-lg font-semibold sm:text-xl mb-6">Register for Workshop</h2>
      {error && (
        <div role="alert" className="mb-6 sm:mb-8 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {profile && (
        <div className="mb-6 sm:mb-8 rounded-lg bg-zinc-100 p-4 sm:p-6">
          <h3 className="font-semibold mb-2 sm:mb-3">Your details</h3>
          <p className="text-sm"><strong>NIM:</strong> {profile.nim}</p>
          <p className="text-sm"><strong>Name:</strong> {profile.fullName}</p>
          <p className="text-sm"><strong>Program:</strong> {profile.studyProgram}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
        <label className="block text-sm font-medium sm:text-base">
          Registration details (optional)
        </label>
        <textarea
          name="registrationDetails"
          rows={3}
          className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2 text-sm sm:text-base"
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-zinc-900 py-3 px-4 text-white sm:text-base disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit Registration'}
        </button>
      </form>
      <p className="mt-6 sm:mt-8 text-sm text-zinc-500">
        Already registered?{' '}
        <Link to="/registrations/me" className="text-zinc-900 underline sm:text-base">
          View my registrations
        </Link>
      </p>
      {history.length > 0 && (
        <div className="mt-8 sm:mt-10 rounded-lg bg-zinc-100 p-4 sm:p-6">
          <h3 className="font-semibold mb-2 sm:mb-3">Your registration history</h3>
          <ul className="text-sm space-y-1 sm:space-y-2">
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
