import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-4 py-3">
        <h1 className="text-lg font-semibold text-zinc-900">sikom-workshop</h1>
      </header>
      <main className="max-w-4xl mx-auto py-6 px-4">
        <Outlet />
      </main>
    </div>
  );
}
