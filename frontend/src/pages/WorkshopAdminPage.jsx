import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listWorkshops, changeWorkshopStatus } from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
import { useAuth } from '../lib/auth.js';

export default function WorkshopAdminPage() {
  const { token } = useAuth();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    listWorkshops(token)
      .then(setWorkshops)
      .catch((err) => setError(errorMessage(err.code)))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleStatusChange(id, nextStatus) {
    try {
      await changeWorkshopStatus(id, nextStatus, token);
      setWorkshops(workshops.map(w => (w.id === id ? { ...w, status: nextStatus } : w)));
    } catch (err) {
      setError(err.code ?? 'Status change failed');
    }
  }

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading workshops…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  const TRANSITIONS = {
    REGISTRATION_OPEN: ['REGISTRATION_CLOSED', 'ONGOING'],
    REGISTRATION_CLOSED: ['REGISTRATION_OPEN', 'ONGOING'],
    ONGOING: ['ENDED'],
    ENDED: [],
  };

  return (
    <div className="mx-auto px-4 py-6 sm:max-w-4xl sm:px-6 sm:py-10">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4 sm:gap-0">
        <h1 className="text-lg font-semibold sm:text-xl">Workshop Management</h1>
        <Link to="/admin/workshops/create" className="rounded-xl bg-zinc-900 px-4 py-2 text-white text-sm sm:text-base">
          Create Workshop
        </Link>
      </div>
      {error && <div role="alert" className="mb-6 sm:mb-8 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <div className="overflow-x-auto sm:overflow-visible">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Title</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Location</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {workshops.map((w) => {
              const nextStatuses = TRANSITIONS[w.status] || [];
              return (
                <tr key={w.id} className="hover:bg-zinc-50/50">
                  <td className="px-4 py-3 text-sm">{w.title}</td>
                  <td className="px-4 py-3 text-sm text-zinc-500">{w.location}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      w.status === 'REGISTRATION_OPEN' ? 'bg-green-100 text-green-700' :
                      w.status === 'ONGOING' ? 'bg-blue-100 text-blue-700' :
                      w.status === 'ENDED' ? 'bg-red-100 text-red-700' : 'bg-zinc-100 text-zinc-700'
                    }`}>{w.status}</span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-1">
                      {nextStatuses.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(w.id, s)}
                          className="w-full sm:w-auto rounded text-xs bg-zinc-200 text-zinc-700 px-2 py-1 hover:bg-zinc-300"
                        >
                          {s.replace(/_/g, ' ')}
                        </button>
                      ))}
                      <Link to={`/admin/workshops/${w.id}/edit`} className="w-full sm:w-auto rounded text-xs bg-zinc-200 text-zinc-700 px-2 py-1 hover:bg-zinc-300">
                        Edit
                      </Link>
                      <Link to={`/admin/workshops/${w.id}/roster`} className="w-full sm:w-auto rounded text-xs bg-zinc-200 text-zinc-700 px-2 py-1 hover:bg-zinc-300">
                        Roster
                      </Link>
                      <Link to={`/admin/workshops/${w.id}/materials`} className="w-full sm:w-auto rounded text-xs bg-zinc-200 text-zinc-700 px-2 py-1 hover:bg-zinc-300">
                        Materials
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
