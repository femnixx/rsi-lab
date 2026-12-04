import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getRoster } from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

export default function RosterPage() {
  const { workshopId } = useParams();
  const { token } = useAuth();
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getRoster(workshopId, token)
      .then(setRoster)
      .catch(() => setError('Failed to load roster'))
      .finally(() => setLoading(false));
  }, [workshopId, token]);

  if (loading) return <p className="text-zinc-500">Loading roster…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-lg font-semibold mb-4">Registered Participants — Workshop #{workshopId}</h1>
      {roster.length === 0 && <p className="text-zinc-500">No registered participants yet.</p>}
      <table className="min-w-full divide-y divide-zinc-200 mt-2">
        <thead className="bg-zinc-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">NIM</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Name</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Program</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Status</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Registered</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {roster.map((r) => (
            <tr key={r.id} className="hover:bg-zinc-50/50">
              <td className="px-4 py-3 text-sm">{r.studentNim}</td>
              <td className="px-4 py-3 text-sm">{r.fullName}</td>
              <td className="px-4 py-3 text-sm text-zinc-500">{r.studyProgram}</td>
              <td className="px-4 py-3 text-sm">
                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                  r.status === 'REGISTERED' ? 'bg-green-100 text-green-700' :
                  r.status === 'ATTENDED' ? 'bg-blue-100 text-blue-700' :
                  'bg-red-100 text-red-700'
                }`}>{r.status}</span>
              </td>
              <td className="px-4 py-3 text-sm text-zinc-500">
                {r.registeredAt ? new Date(r.registeredAt).toLocaleString() : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
