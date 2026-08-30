import { useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute/ProtectedRoute';
import AppShell from '../../components/AppShell/AppShell';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import api from '../../services/api';
import { Sparkles, Save, ArrowLeft, Loader2, Bot, Layers } from 'lucide-react';

export default function WorkflowBuilderPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('When an invoice PDF is uploaded, analyze line items with AI, post a summary to Slack #finance, and send an email notification to accounting.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [name, setName] = useState('Invoice & Email Automation');
  const [description, setDescription] = useState('Auto-generated multi-agent workflow');
  const [generatorUsed, setGeneratorUsed] = useState('');

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!prompt.trim()) return;

    try {
      setIsGenerating(true);
      const res = await api.post('/workflows/generate', { prompt });
      if (res.data.success) {
        const graph = res.data.data;
        setName(graph.name || 'AI Generated Automation');
        setDescription(graph.description || prompt);
        setNodes(graph.nodes || []);
        setEdges(graph.edges || []);
        setGeneratorUsed(graph.generatorUsed || 'deterministic');
      }
    } catch (err) {
      alert('Generation error: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (nodes.length === 0) {
      alert('Please generate or add nodes before saving.');
      return;
    }

    try {
      setIsSaving(true);
      const res = await api.post('/workflows', {
        name,
        description,
        status: 'active',
        nodes,
        edges,
        tags: ['ai-generated']
      });
      if (res.data.success) {
        router.push(`/workflows/${res.data.data._id}`);
      }
    } catch (err) {
      alert('Failed to save workflow: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => router.push('/workflows')}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  <span>AI Prompt to Workflow Generator</span>
                </h1>
                <p className="text-xs text-slate-500">Describe what you want to automate in natural language</p>
              </div>
            </div>

            {nodes.length > 0 && (
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center space-x-2 disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save to Canvas</span>
              </button>
            )}
          </div>

          {/* Prompt Input Form */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <form onSubmit={handleGenerate} className="flex gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. When a lead submits a Google Form, parse with AI and post to Slack #sales..."
                  className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-sky-500 font-medium"
                />
              </div>
              <button
                type="submit"
                disabled={isGenerating}
                className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center space-x-2 shrink-0 disabled:opacity-50"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{isGenerating ? 'Generating Graph...' : 'Generate Graph'}</span>
              </button>
            </form>

            {generatorUsed && (
              <div className="mt-2 text-[11px] text-slate-500 flex items-center space-x-2 font-mono">
                <Bot className="w-3.5 h-3.5 text-sky-600" />
                <span>Engine Used: <strong className="text-slate-800 uppercase">{generatorUsed}</strong></span>
              </div>
            )}
          </div>

          {/* Graph Preview Canvas */}
          <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs relative">
            {nodes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
                <Layers className="w-12 h-12 text-slate-300 mb-3" />
                <h3 className="font-bold text-slate-700 text-sm mb-1">No Graph Generated Yet</h3>
                <p className="text-xs max-w-sm">
                  Enter an automation prompt above and click &quot;Generate Graph&quot; to materialize nodes and edges.
                </p>
              </div>
            ) : (
              <WorkflowCanvas
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                onSelectNode={() => {}}
              />
            )}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

