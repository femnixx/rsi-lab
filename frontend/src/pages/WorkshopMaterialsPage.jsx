import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listMaterials } from '../lib/api.js';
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
      .catch((err) => setError(err.code ?? 'Failed to load materials'))
      .finally(() => setLoading(false));
  }, [workshopId, token]);

  if (loading) return <p className="text-zinc-500">Loading materials…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-semibold">Materials — Workshop #{workshopId}</h1>
        <Link to="/" className="text-sm text-zinc-900 underline">Back to workshops</Link>
      </div>
      {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {materials.length === 0 && (
        <p className="text-zinc-500">No materials available for this workshop.</p>
      )}
      <table className="min-w-full divide-y divide-zinc-200 mt-2">
        <thead className="bg-zinc-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Title</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">File</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Type</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Action</th>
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
                  className="text-xs bg-zinc-900 text-white px-2 py-1 rounded hover:bg-zinc-800"
                >
                  Download
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
