import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getPresentList,
  updateEntry,
  finalizeAttendance,
} from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
import { useAuth } from '../lib/auth.js';

const ACTIONS = { CORRECT: 'Correct', REMOVE: 'Remove' };

export default function AttendanceAdminPanel() {
  const { workshopId } = useParams();
  const { token } = useAuth();
  const [list, setList] = useState({ matchedList: [], unmatchedList: [] });
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState('');
  const [finalized, setFinalized] = useState(false);
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    loadList();
    setPolling(true);
    const id = setInterval(() => loadList(), 5000);
    setTimer(id);
    return () => clearInterval(id);
  }, [workshopId, token]);

  async function loadList() {
    try {
      const data = await getPresentList(workshopId, token);
      setList(data);
      setFinalized(false);
    } catch (err) {
      if (err.code === 'ALREADY_FINALIZED') {
        setFinalized(true);
        setPolling(false);
      } else {
        setError(errorMessage(err.code));
      }
    }
  }

  async function handleAction(rec, action) {
    try {
      await updateEntry(
        { workshopId: Number(workshopId), nim: rec.studentNim, action },
        token
      );
      await loadList();
    } catch (err) {
      setError(errorMessage(err.code));
    }
  }

  async function handleFinalize() {
    try {
      await finalizeAttendance({ workshopId: Number(workshopId) }, token);
      setFinalized(true);
      setPolling(false);
    } catch (err) {
      setError(errorMessage(err.code));
    }
  }

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading attendance list…</p>;
  if (finalized) {
    return (
      <div className="mx-auto px-4 py-8 sm:max-w-3xl sm:px-6 sm:py-10 text-center">
        <div className="rounded-lg bg-green-50 p-6 text-green-800 inline-block sm:p-8">
          <h2 className="text-lg font-semibold sm:text-xl">Attendance finalized ✓</h2>
          <p className="mt-2 sm:mt-4 text-sm sm:text-base">All verified attendees marked ATTENDED; no-shows marked ABSENT.</p>
        </div>
        <p className="mt-4 sm:mt-6">
          <Link to="/registrations/me" className="text-zinc-900 underline sm:text-base">
            Back to dashboard
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto px-4 py-6 sm:max-w-4xl sm:px-6 sm:py-10">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4 sm:gap-0">
        <h1 className="text-lg font-semibold sm:text-xl">Verify Attendance — Workshop #{workshopId}</h1>
        <button
          onClick={handleFinalize}
          disabled={finalized}
          className="w-full sm:w-auto rounded-xl bg-zinc-900 px-4 py-2 text-white disabled:opacity-50 sm:text-base"
        >
          Finalize Attendance
        </button>
      </div>
      {error && (
        <div role="alert" className="mb-6 sm:mb-8 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div>
          <h2 className="font-semibold text-green-700 mb-3 sm:mb-4">Matched ({list.matchedList.length})</h2>
          <ul className="divide-y divide-zinc-200">
            {list.matchedList.map((r) => (
              <li key={r.id} className="p-3 rounded-lg bg-green-50/50 flex justify-between items-center sm:p-4">
                <span className="text-sm sm:text-base">{r.fullName}</span>
                <span className="text-xs text-zinc-500 sm:text-sm">{new Date(r.checkedInAt).toLocaleTimeString()}</span>
              </li>
            ))}
            {list.matchedList.length === 0 && <p className="text-xs text-zinc-500 italic">None</p>}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold text-red-700 mb-3 sm:mb-4">Unmatched ({list.unmatchedList.length})</h2>
          <ul className="divide-y divide-zinc-200">
            {list.unmatchedList.map((r) => (
              <li key={r.id} className="p-3 rounded-lg bg-red-50/50 flex justify-between items-start sm:p-4">
                <div>
                  <span className="text-sm sm:text-base">{r.fullName}</span>
                  <p className="text-xs text-zinc-500 sm:text-sm">{new Date(r.checkedInAt).toLocaleTimeString()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction(r, 'CORRECT')}
                    className="text-xs sm:text-sm bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                  >
                    Correct
                  </button>
                  <button
                    onClick={() => handleAction(r, 'REMOVE')}
                    className="text-xs sm:text-sm bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
            {list.unmatchedList.length === 0 && <p className="text-xs text-zinc-500 italic">None</p>}
          </ul>
        </div>
      </div>
      <p className="mt-6 sm:mt-8 text-xs text-zinc-500 sm:text-sm">
        Polling every 5s (NFR-10). Matched rows auto-verified on finalize.
      </p>
    </div>
  );
}
