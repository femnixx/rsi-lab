import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.js';

export default function Layout() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-4 py-3">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-lg font-semibold text-zinc-900">sikom-workshop</h1>
          {token && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-zinc-500">{user?.email}</span>
              <NavLink to="/" end className="text-sm text-zinc-900 hover:text-zinc-700">Workshops</NavLink>
              <NavLink to="/registrations/me" className="text-sm text-zinc-900 hover:text-zinc-700">My Registrations</NavLink>
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="text-sm text-zinc-900 hover:text-zinc-700 underline"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="max-w-4xl mx-auto py-6 px-4">
        <Outlet />
      </main>
    </div>
  );
}
