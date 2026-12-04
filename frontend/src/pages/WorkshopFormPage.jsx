import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createWorkshop, updateWorkshop, getWorkshop } from '../lib/api.js';
import { useAuth } from '../lib/auth.js';

export default function WorkshopFormPage() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState(id ? 'edit' : 'create');
  const [form, setForm] = useState({
    title: '', description: '', startTime: '', endTime: '', location: '', status: 'REGISTRATION_OPEN',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'create') {
        await createWorkshop(form, token);
      } else {
        await updateWorkshop(Number(id), form, token);
      }
      navigate('/admin/workshops');
    } catch (err) {
      setError(err.code ?? 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-zinc-500">Loading…</p>;
  if (error) return <div role="alert" className="p-4 rounded-lg bg-red-50 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <h1 className="text-lg font-semibold mb-4">{mode === 'create' ? 'Create Workshop' : 'Edit Workshop'}</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input
            name="title"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea
            name="description"
            rows={3}
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Location</label>
          <input
            name="location"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Start time</label>
          <input
            name="startTime"
            type="datetime-local"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
            value={form.startTime}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">End time</label>
          <input
            name="endTime"
            type="datetime-local"
            required
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
            value={form.endTime}
            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Status</label>
          <select
            name="status"
            className="mt-1 block w-full rounded border border-zinc-300 px-3 py-2"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="REGISTRATION_OPEN">Registration Open</option>
            <option value="REGISTRATION_CLOSED">Registration Closed</option>
            <option value="ONGOING">Ongoing</option>
            <option value="ENDED">Ended</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-zinc-900 py-3 px-4 text-white disabled:opacity-50"
        >
          {submitting ? 'Saving…' : mode === 'create' ? 'Create Workshop' : 'Save Changes'}
        </button>
      </form>
      <p className="mt-4">
        <button
          onClick={() => navigate('/admin/workshops')}
          className="text-sm text-zinc-500 underline hover:text-zinc-700"
        >
          Cancel
        </button>
      </p>
    </div>
  );
}
