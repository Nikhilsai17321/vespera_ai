import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';

export default function ExecutionsIndexPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-4xl mx-auto py-16">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Executions</p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Run history</h1>
            <p className="mt-3 text-sm text-slate-600">
              Monitor workflow execution logs, timing, and status from the live operator console.
            </p>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
