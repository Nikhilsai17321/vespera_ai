import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import NodePalette from '../../components/NodePalette/NodePalette';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import NodeConfigPanel from '../../components/NodeConfigPanel/NodeConfigPanel';
import api from '../../services/api';
import { Save, Play, ArrowLeft, Loader2, Workflow as WorkflowIcon } from 'lucide-react';

export default function WorkflowEditorPage() {
  const router = useRouter();
  const { id } = router.query;

  const [workflow, setWorkflow] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchWorkflow = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await api.get(`/workflows/${id}`);
      if (res.data.success) {
        const wf = res.data.data;
        setWorkflow(wf);
        setNodes(wf.nodes || []);
        setEdges(wf.edges || []);
      }
    } catch (err) {
      alert('Error fetching workflow details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflow();
  }, [id]);

  const handleAddNode = (template) => {
    const newNode = {
      id: `node_${Date.now()}`,
      type: template.type,
      position: { x: 250 + Math.random() * 50, y: 150 + Math.random() * 50 },
      data: {
        label: template.label,
        provider: template.provider,
        config: {}
      }
    };
    setNodes((prev) => [...prev, newNode]);
  };

  const handleUpdateNode = (nodeId, data) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n)));
  };

  const handleDeleteNode = (nodeId) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setSelectedNode(null);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const res = await api.put(`/workflows/${id}`, {
        nodes,
        edges,
        version: (workflow.version || 1) + 1
      });
      if (res.data.success) {
        setWorkflow(res.data.data);
        alert('Workflow graph saved successfully!');
      }
    } catch (err) {
      alert('Save failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  const handleExecute = async () => {
    try {
      setIsExecuting(true);
      const res = await api.post(`/workflows/${id}/execute`, { inputs: {} });
      if (res.data.success) {
        alert('Execution run triggered!');
        router.push(`/executions/${res.data.data._id}`);
      }
    } catch (err) {
      alert('Execution failed to start: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsExecuting(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <AppShell>
          <div className="flex items-center justify-center py-20 text-slate-500 text-xs">
            Loading workflow canvas...
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3">
          {/* Header Controls */}
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center space-x-3">
              <button onClick={() => router.push('/workflows')} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                  <WorkflowIcon className="w-4 h-4 text-sky-600" />
                  <span>{workflow?.name}</span>
                </h1>
                <span className="text-[11px] text-slate-500">v{workflow?.version || 1} • {nodes.length} nodes</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleExecute}
                disabled={isExecuting}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center space-x-1.5 disabled:opacity-50"
              >
                {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                <span>Trigger Run</span>
              </button>

              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center space-x-1.5 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Workflow</span>
              </button>
            </div>
          </div>

          {/* Main Workspace Layout */}
          <div className="flex-1 flex bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs relative">
            {/* Left Node Palette */}
            <NodePalette onAddNode={handleAddNode} />

            {/* Center Canvas */}
            <div className="flex-1 relative">
              <WorkflowCanvas
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                onSelectNode={setSelectedNode}
              />
            </div>

            {/* Right Config Panel */}
            {selectedNode && (
              <NodeConfigPanel
                node={selectedNode}
                onClose={() => setSelectedNode(null)}
                onUpdateNode={handleUpdateNode}
                onDeleteNode={handleDeleteNode}
              />
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

