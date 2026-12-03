import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { listWorkshops } from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

export default function WorkshopListPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    listWorkshops(token)
      .then(setWorkshops)
      .catch(() => setError('Failed to load workshops'))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-zinc-500">Loading workshops…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-3xl px-4">
      <h2 className="text-lg font-semibold mb-4">Available Workshops</h2>
      <div className="space-y-3">
        {workshops.length === 0 && (
          <p className="text-zinc-500">No workshops available.</p>
        )}
        {workshops.map((w) => (
          <div key={w.id} className="border rounded-lg p-4 flex justify-between items-start">
            <div>
              <h3 className="font-semibold">{w.title}</h3>
              <p className="text-sm text-zinc-600">{w.location} • {new Date(w.startTime).toLocaleDateString()}</p>
              <p className="text-xs text-zinc-500">{w.description ?? ''}</p>
              <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                w.status === 'REGISTRATION_OPEN' ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-700'
              }`}>{w.status}</span>
            </div>
            {w.status === 'REGISTRATION_OPEN' ? (
              <button
                onClick={() => navigate(`/register?workshopId=${w.id}`)}
                className="rounded-xl bg-zinc-900 px-4 py-2 text-white text-sm"
              >
                Register
              </button>
            ) : (
              <span className="text-sm text-zinc-500">Registration closed</span>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-zinc-500">
        View your{' '}
        <Link to="/registrations/me" className="text-zinc-900 underline">
          registration history
        </Link>
      </p>
    </div>
  );
}
