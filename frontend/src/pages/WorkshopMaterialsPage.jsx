import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listMaterials } from '../lib/api.js';
import { errorMessage } from '../lib/errorMessages.js';
import { useAuth } from '../lib/auth.js';

export default function WorkshopMaterialsPage() {
  const { workshopId } = useParams();
  const { token } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    listMaterials(workshopId, token)
      .then(setMaterials)
      .catch((err) => setError(errorMessage(err.code)))
      .finally(() => setLoading(false));
  }, [workshopId, token]);

  if (loading) return <p className="text-zinc-500 px-4 py-8">Loading materials…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto px-4 py-6 sm:max-w-3xl sm:px-6 sm:py-10">
      <div className="flex justify-between items-center mb-6 sm:mb-8 flex-col sm:flex-row gap-4">
        <h1 className="text-lg font-semibold sm:text-xl">Materials — Workshop #{workshopId}</h1>
        <Link to="/" className="text-sm text-zinc-900 underline sm:text-base">Back to workshops</Link>
      </div>
      {error && <div role="alert" className="mb-6 sm:mb-8 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {materials.length === 0 && (
        <p className="text-zinc-500">No materials available for this workshop.</p>
      )}
      <div className="overflow-x-auto sm:overflow-visible">
        <table className="min-w-full divide-y divide-zinc-200 mt-2 sm:mt-4">
          <thead className="bg-zinc-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Title</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">File</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase sm:text-sm">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {materials.map((m) => (
              <tr key={m.id} className="hover:bg-zinc-50/50">
                <td className="px-4 py-3 text-sm">{m.title}</td>
                <td className="px-4 py-3 text-sm text-zinc-600">{m.fileName}</td>
                <td className="px-4 py-3 text-sm text-zinc-500">{m.fileType ?? '-'}</td>
                <td className="px-4 py-3 text-sm">
                  <a
                    href={`/api/materials/${m.id}/download`}
                    className="text-xs sm:text-sm bg-zinc-900 text-white px-2 py-1 rounded hover:bg-zinc-800"
                  >
                    Download
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
