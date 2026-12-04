import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { uploadMaterial, deleteMaterial, listMaterials } from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

export default function MaterialAdminPage() {
  const { workshopId } = useParams();
  const { token } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);

  useEffect(() => {
    listMaterials(workshopId, token)
      .then(setMaterials)
      .catch(() => setError('Failed to load materials'))
      .finally(() => setLoading(false));
  }, [workshopId, token]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await uploadMaterial(workshopId, formData, token);
      setFile(null);
      const updated = await listMaterials(workshopId, token);
      setMaterials(updated);
    } catch (err) {
      setError(err.code ?? 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMaterial(id, token);
      setMaterials(materials.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.code ?? 'Delete failed');
    }
  };

  if (loading) return <p className="text-zinc-500">Loading materials…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-semibold">Manage Materials — Workshop #{workshopId}</h1>
        <Link to="/admin/workshops" className="text-sm text-zinc-900 underline">Back to workshops</Link>
      </div>
      <form onSubmit={handleUpload} className="mb-6 flex gap-2 items-end">
        <input
          type="file"
          onChange={handleFileChange}
          className="block w-full rounded border border-zinc-300 px-3 py-2 text-sm"
          accept=".pdf,.png,.jpg,.jpeg,.gif,.txt"
        />
        <button
          type="submit"
          disabled={!file || uploading}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </form>
      <table className="min-w-full divide-y divide-zinc-200">
        <thead className="bg-zinc-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Title</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">File</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Type</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200">
          {materials.length === 0 && (
            <tr>
              <td colSpan="4" className="px-4 py-3 text-center text-zinc-500">No materials yet.</td>
            </tr>
          )}
          {materials.map((m) => (
            <tr key={m.id} className="hover:bg-zinc-50/50">
              <td className="px-4 py-3 text-sm">{m.title}</td>
              <td className="px-4 py-3 text-sm text-zinc-600">{m.fileName}</td>
              <td className="px-4 py-3 text-sm text-zinc-500">{m.fileType ?? '-'}</td>
              <td className="px-4 py-3 text-sm">
                <a
                  href={`/api/materials/${m.id}/download`}
                  className="text-xs bg-zinc-200 text-zinc-700 px-2 py-1 rounded hover:bg-zinc-300"
                >
                  Download
                </a>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="text-xs bg-red-200 text-red-700 px-2 py-1 rounded hover:bg-red-300 ml-1"
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
