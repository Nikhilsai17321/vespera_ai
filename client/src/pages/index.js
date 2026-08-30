import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';

export default function HomePage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-4xl mx-auto py-16">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Vespera_AI</p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Operator workspace</h1>
            <p className="mt-3 text-sm text-slate-600">
              Launch a workflow, monitor live agent activity, and manage your automation console from one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard" className="px-4 py-2.5 bg-sky-600 text-white rounded-xl text-sm font-medium">
                Go to dashboard
              </Link>
              <Link href="/workflows/builder" className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium">
                Create workflow
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
