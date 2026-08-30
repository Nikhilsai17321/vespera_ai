import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../components/AppShell/AppShell';
import MetricGrid from '../components/MetricGrid/MetricGrid';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { Sparkles, PlayCircle, Workflow, Activity, ArrowRight, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [liveEvents, setLiveEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await api.get('/workflows/dashboard');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.warn('Dashboard stats error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    const socket = getSocket();
    if (socket) {
      socket.on('global_agent_event', (event) => {
        setLiveEvents(prev => [event, ...prev.slice(0, 19)]);
        fetchStats();
      });
    }

    return () => {
      if (socket) socket.off('global_agent_event');
    };
  }, []);

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Operator Dashboard</h1>
              <p className="text-xs text-slate-500 mt-1">Real-time multi-agent execution & workflow metrics console</p>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/workflows/builder"
                className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs rounded-xl shadow-xs flex items-center space-x-2 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Prompt to Workflow</span>
              </Link>
              <Link
                href="/workflows"
                className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-xs rounded-xl shadow-xs flex items-center space-x-2 transition-all"
              >
                <Workflow className="w-4 h-4 text-slate-500" />
                <span>All Workflows</span>
              </Link>
            </div>
          </div>

          {/* Metric Grid */}
          <MetricGrid stats={stats} />

          {/* Main Grid: Active Workflows & Live AI Activity Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Active Workflows & Recent Executions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Active Workflows */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                    <Workflow className="w-4 h-4 text-sky-600" />
                    <span>Active Workflows</span>
                  </h3>
                  <Link href="/workflows" className="text-xs text-sky-600 font-semibold hover:underline flex items-center space-x-1">
                    <span>Manage all</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {!stats?.activeWorkflowsList || stats.activeWorkflowsList.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No active workflows currently configured. Click &quot;Prompt to Workflow&quot; to generate one.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {stats.activeWorkflowsList.map((wf) => (
                      <div key={wf._id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-900">{wf.name}</p>
                          <p className="text-slate-500 text-[11px] mt-0.5">{wf.nodes?.length || 0} nodes • Version {wf.version || 1}</p>
                        </div>
                        <Link
                          href={`/workflows/${wf._id}`}
                          className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium rounded-md shadow-2xs"
                        >
                          Open Editor
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Executions Summary */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                    <PlayCircle className="w-4 h-4 text-indigo-600" />
                    <span>Recent Execution Runs</span>
                  </h3>
                  <Link href="/executions" className="text-xs text-sky-600 font-semibold hover:underline flex items-center space-x-1">
                    <span>View all runs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {!stats?.recentExecutions || stats.recentExecutions.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    No executions executed yet. Trigger a workflow run to view timeline logs.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {stats.recentExecutions.map((exec) => (
                      <div key={exec._id} className="p-3 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3">
                          {exec.status === 'COMPLETED' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                          {exec.status === 'FAILED' && <XCircle className="w-4 h-4 text-rose-600" />}
                          {exec.status === 'RUNNING' && <Clock className="w-4 h-4 text-amber-500 animate-spin" />}
                          <div>
                            <p className="font-semibold text-slate-900">{exec.workflowId?.name || 'Execution Run'}</p>
                            <p className="text-slate-500 text-[10px]">{new Date(exec.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            exec.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            exec.status === 'FAILED' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {exec.status}
                          </span>
                          <Link href={`/executions/${exec._id}`} className="text-sky-600 font-semibold hover:underline">
                            Timeline Log
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Live Agent Activity Stream */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col h-[520px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
                  <span>Real-Time Agent Activity</span>
                </h3>
                <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-mono">Socket.IO Live</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {liveEvents.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    Listening for active multi-agent events...
                  </div>
                ) : (
                  liveEvents.map((evt, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold uppercase tracking-wider text-sky-600">[{evt.agent}]</span>
                        <span className="text-slate-400">{new Date(evt.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-800 font-sans text-xs leading-snug">{evt.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

