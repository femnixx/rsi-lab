import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyRegistrations } from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

export default function MyRegistrationsPage() {
  const { token } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyRegistrations(token)
      .then(setRegistrations)
      .catch((err) => setError(err.code ?? 'Failed to load registrations'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-zinc-500">Loading…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-3xl px-4">
      <h2 className="text-lg font-semibold mb-4">My Registrations</h2>
      {registrations.length === 0 && (
        <p className="text-zinc-500">No registrations yet.</p>
      )}
      <table className="min-w-full divide-y divide-zinc-200">
        <thead className="bg-zinc-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Workshop</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Date</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Details</th>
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
  );
}
