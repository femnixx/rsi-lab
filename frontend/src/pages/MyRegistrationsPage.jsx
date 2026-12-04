import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRegistrations } from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
import { useAuth } from '../lib/auth.js';

export default function MyRegistrationsPage() {
  const { token } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyRegistrations(token)
      .then(setRegistrations)
      .catch((err) => setError(errorMessage(err.code)))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto px-4 py-6 sm:max-w-3xl sm:px-6 sm:py-10">
      <div className="flex justify-between items-center mb-6 sm:mb-8 flex-col sm:flex-row gap-4">
        <h2 className="text-lg font-semibold sm:text-xl">My Registrations</h2>
        <Link to="/" className="text-sm text-zinc-900 underline sm:text-base">Back to workshops</Link>
      </div>
      {registrations.length === 0 && (
        <p className="text-zinc-500">No registrations yet.</p>
      )}
      <div className="overflow-x-auto sm:overflow-visible">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Workshop</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {registrations.map((r) => (
              <tr key={r.id} className="hover:bg-zinc-50/50">
                <td className="px-4 py-3 text-sm">{r.title ?? 'Workshop #' + r.workshopId}</td>
                <td className="px-4 py-3 text-sm text-zinc-500">{r.registeredAt ? new Date(r.registeredAt).toLocaleDateString() : '-'}</td>
                <td className="px-4 py-3 text-sm">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    r.status === 'REGISTERED' ? 'bg-green-100 text-green-700' :
                    r.status === 'ATTENDED' ? 'bg-blue-100 text-blue-700' :
                    r.status === 'ABSENT' ? 'bg-red-100 text-red-700' : 'bg-zinc-100 text-zinc-700'
                  }`}>{r.status}</span>
                </td>
                <td className="px-4 py-3 text-sm text-zinc-500">{r.registrationDetails ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
