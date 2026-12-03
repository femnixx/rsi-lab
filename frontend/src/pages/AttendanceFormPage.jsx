import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { submitAttendance } from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

const ERRORS = {
  SESSION_NOT_ONGOING: 'The session is not ongoing, check-in is closed.',
  NOT_REGISTERED: 'You are not on the registered list of this workshop.',
  ALREADY_RECORDED: 'Your attendance has already been recorded.',
};

export default function AttendanceFormPage() {
  const { workshopId } = useParams();
  const { token } = useAuth();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function checkIn() {
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const res = await submitAttendance({ workshopId: Number(workshopId) }, token);
      setResult(res);
    } catch (err) {
      setError(ERRORS[err.code] ?? err.code ?? 'Check-in failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-semibold mb-4">Workshop check-in</h1>
      <p className="text-zinc-600 mb-6">
        Tap the button below to check in for workshop <strong>#{workshopId}</strong>.
      </p>
      <button
        onClick={checkIn}
        disabled={submitting || result}
        className="mt-4 w-full rounded-xl bg-zinc-900 py-4 px-6 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? 'Checking in…' : 'Check in'}
      </button>
      {error && (
        <div role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {result && (
        <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          Attendance recorded. Waiting for organizer verification.
        </p>
      )}
      <p className="mt-6 text-sm text-zinc-500">
        <Link to="/registrations/me" className="text-zinc-900 underline">
          View my participation history
        </Link>
      </p>
    </div>
  );
}
