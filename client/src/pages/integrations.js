import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';

export default function IntegrationsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-4xl mx-auto py-16">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Integrations</p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Connect external systems</h1>
            <p className="mt-3 text-sm text-slate-600">
              This workspace is ready for connectors, API routes, and live integration configuration.
            </p>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
