import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyParticipation } from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
import { useAuth } from '../lib/auth.js';

export default function MyParticipationPage() {
  const { token } = useAuth();
  const [participation, setParticipation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyParticipation(token)
      .then(setParticipation)
      .catch((err) => setError(errorMessage(err.code)))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto px-4 py-6 sm:max-w-3xl sm:px-6 sm:py-10">
      <div className="flex justify-between items-center mb-6 sm:mb-8 flex-col sm:flex-row gap-4">
        <h2 className="text-lg font-semibold sm:text-xl">My Participation History</h2>
        <Link to="/" className="text-sm text-zinc-900 underline sm:text-base">Back to workshops</Link>
      </div>
      {participation.length === 0 && (
        <p className="text-zinc-500">No attendance records yet.</p>
      )}
      <div className="overflow-x-auto sm:overflow-visible">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Workshop</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Checked in at</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Verified</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {participation.map((p) => (
              <tr key={p.id} className="hover:bg-zinc-50/50">
                <td className="px-4 py-3 text-sm">{p.title ?? 'Workshop #' + p.workshopId}</td>
                <td className="px-4 py-3 text-sm text-zinc-500">
                  {p.checkedInAt ? new Date(p.checkedInAt).toLocaleString() : '-'}
                </td>
                <td className="px-4 py-3 text-sm">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    p.status === 'PRESENT' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>{p.status}</span>
                </td>
                <td className="px-4 py-3 text-sm">
                  {p.isVerified ? (
                    <span className="text-xs font-medium text-green-700">Yes</span>
                  ) : (
                    <span className="text-xs text-zinc-500">Pending</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
