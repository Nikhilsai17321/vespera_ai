import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';
import { Workflow, Plus, Search, Sparkles, Copy, Trash2, Play, ExternalLink } from 'lucide-react';

export default function WorkflowsIndexPage() {
  const [workflows, setWorkflows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const res = await api.get('/workflows', { params: { search } });
      if (res.data.success) {
        setWorkflows(res.data.data.items);
      }
    } catch (err) {
      console.warn('Error fetching workflows:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, [search]);

  const handleDuplicate = async (id) => {
    try {
      await api.post(`/workflows/${id}/duplicate`);
      fetchWorkflows();
    } catch (e) {
      alert('Failed to duplicate workflow');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    try {
      await api.delete(`/workflows/${id}`);
      fetchWorkflows();
    } catch (e) {
      alert('Failed to delete workflow');
    }
  };

  const handleExecute = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/execute`, { inputs: {} });
      if (res.data.success) {
        alert('Workflow execution triggered successfully!');
      }
    } catch (e) {
      alert('Failed to trigger execution: ' + (e.response?.data?.error || e.message));
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Workflows</h1>
              <p className="text-xs text-slate-500 mt-1">Manage, design, and trigger your agentic automation graphs</p>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/workflows/builder"
                className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium text-xs rounded-xl shadow-xs flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Prompt Generator</span>
              </Link>
              <Link
                href="/workflows/builder?mode=manual"
                className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-xs rounded-xl shadow-xs flex items-center space-x-2"
              >
                <Plus className="w-4 h-4 text-slate-500" />
                <span>Create Manually</span>
              </Link>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workflows by name or tag..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-sky-500 shadow-2xs"
            />
          </div>

          {/* Workflow Cards List */}
          {loading ? (
            <div className="text-center py-16 text-slate-400 text-xs">Loading workflows...</div>
          ) : workflows.length === 0 ? (
            <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-xs p-8">
              <Workflow className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-sm mb-1">No Workflows Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                Describe an automation in natural language or create a visual graph on the canvas.
              </p>
              <Link
                href="/workflows/builder"
                className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl shadow-xs inline-flex items-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Build with AI Prompt</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {workflows.map((wf) => (
                <div key={wf._id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-sky-300 transition-all">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        wf.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {wf.status || 'draft'}
                      </span>
                      <span className="text-[10px] text-slate-400">v{wf.version || 1}</span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm mb-1 line-clamp-1">{wf.name}</h3>
                    <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed mb-4">{wf.description || 'No description provided.'}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleExecute(wf._id)}
                        title="Execute Workflow"
                        className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-medium border border-emerald-200 flex items-center space-x-1"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Run</span>
                      </button>
                      <button
                        onClick={() => handleDuplicate(wf._id)}
                        title="Duplicate"
                        className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(wf._id)}
                        title="Delete"
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <Link
                      href={`/workflows/${wf._id}`}
                      className="px-3 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 font-semibold rounded-lg flex items-center space-x-1"
                    >
                      <span>Canvas Editor</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

