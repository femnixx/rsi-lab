import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { listWorkshops } from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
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
      .catch((err) => setError(errorMessage(err.code)))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading workshops…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-3xl px-2 py-6 sm:px-6">
      <div className="flex justify-between items-center mb-6 sm:mb-8 flex-col sm:flex-row gap-4">
        <h2 className="text-lg font-semibold sm:text-xl">Available Workshops</h2>
        <Link to="/registrations/me" className="text-sm text-zinc-900 underline sm:text-base">
          View my registrations
        </Link>
      </div>
      <div className="space-y-3 sm:space-y-4">
        {workshops.length === 0 && (
          <p className="text-zinc-500">No workshops available.</p>
        )}
        {workshops.map((w) => (
          <div key={w.id} className="border rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4 flex-1">
              <div className="flex flex-col sm:flex-row items-start gap-1 sm:items-center">
                <h3 className="font-semibold sm:text-base">{w.title}</h3>
                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                  w.status === 'REGISTRATION_OPEN' ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-700'
                }`}>{w.status}</span>
              </div>
              <p className="text-sm text-zinc-600">{w.location} • {new Date(w.startTime).toLocaleDateString()}</p>
              <p className="text-xs text-zinc-500 mt-1 sm:mt-0">{w.description ?? ''}</p>
            </div>
            {w.status === 'REGISTRATION_OPEN' ? (
              <button
                onClick={() => navigate(`/register?workshopId=${w.id}`)}
                className="w-full sm:w-auto rounded-xl bg-zinc-900 px-4 py-2 text-white text-sm sm:text-base"
              >
                Register
              </button>
            ) : (
              <span className="text-sm text-zinc-500">Registration closed</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
