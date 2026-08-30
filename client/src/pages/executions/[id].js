import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import { PlayCircle, ArrowLeft, CheckCircle2, AlertTriangle, Info, Bot, Activity, Pause, RefreshCw } from 'lucide-react';

export default function ExecutionTimelinePage() {
  const router = useRouter();
  const { id } = router.query;

  const [execution, setExecution] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExecutionAndLogs = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [execRes, logRes] = await Promise.all([
        api.get(`/executions/${id}`),
        api.get(`/executions/${id}/timeline`)
      ]);
      if (execRes.data.success) setExecution(execRes.data.data);
      if (logRes.data.success) setLogs(logRes.data.data);
    } catch (e) {
      console.warn('Execution fetch error:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutionAndLogs();

    const socket = getSocket();
    if (socket && id) {
      socket.emit('subscribe_execution', id);

      socket.on('agent_event', (eventData) => {
        setLogs(prev => [...prev, eventData]);
        api.get(`/executions/${id}`).then(res => {
          if (res.data.success) setExecution(res.data.data);
        });
      });
    }

    return () => {
      if (socket && id) {
        socket.emit('unsubscribe_execution', id);
        socket.off('agent_event');
      }
    };
  }, [id]);

  const getAgentBadge = (agent) => {
    switch (agent) {
      case 'planner': return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'execution': return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'validation': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'recovery': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'monitoring':
      default: return 'bg-purple-100 text-purple-800 border-purple-300';
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AppShell>
          <div className="text-center py-20 text-slate-400 text-xs">Loading execution timeline...</div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center space-x-3">
              <button onClick={() => router.push('/executions')} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                  <PlayCircle className="w-5 h-5 text-sky-600" />
                  <span>Execution Timeline #{id?.substring(0, 8)}</span>
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">Workflow: {execution?.workflowId?.name || 'Snapshot Run'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                execution?.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                execution?.status === 'FAILED' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700'
              }`}>
                {execution?.status}
              </span>
              <button onClick={fetchExecutionAndLogs} className="p-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Timeline Feed */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2 border-b border-slate-200 pb-3">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span>Granular Agent Step Logs</span>
            </h3>

            {logs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No logs recorded yet for this execution.
              </div>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {logs.map((log, index) => (
                  <div key={index} className="relative text-xs">
                    <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-sky-500 ring-4 ring-white" />
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getAgentBadge(log.agent)}`}>
                          [{log.agent} agent]
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(log.createdAt || log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-slate-900 font-medium leading-relaxed">{log.message}</p>
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <pre className="p-2.5 bg-slate-900 text-slate-200 rounded-lg font-mono text-[10px] overflow-x-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

