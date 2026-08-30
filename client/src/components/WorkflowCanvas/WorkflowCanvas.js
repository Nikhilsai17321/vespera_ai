import { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Handle,
  Position
} from '@xyflow/react';
import { Zap, Mail, MessageSquare, Table, Bot, Sliders } from 'lucide-react';

const CustomNode = ({ data, selected }) => {
  const getIcon = () => {
    switch (data.provider) {
      case 'gmail': return Mail;
      case 'slack': return MessageSquare;
      case 'discord': return MessageSquare;
      case 'google-sheets': return Table;
      case 'gemini':
      case 'openrouter': return Bot;
      case 'webhook': return Zap;
      default: return Sliders;
    }
  };

  const Icon = getIcon();

  return (
    <div
      className={`px-4 py-3 bg-white border-2 rounded-xl shadow-md min-w-[180px] transition-all ${
        selected ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-2.5 h-2.5 bg-slate-400 border-2 border-white" />
      <div className="flex items-center space-x-2.5">
        <div className="p-1.5 bg-sky-50 text-sky-600 rounded-lg">
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="font-semibold text-slate-900 text-xs">{data.label || 'Node'}</p>
          <span className="text-[10px] text-slate-500 font-mono capitalize">{data.provider || 'custom'}</span>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2.5 h-2.5 bg-sky-500 border-2 border-white" />
    </div>
  );
};

export default function WorkflowCanvas({
  nodes,
  edges,
  setNodes,
  setEdges,
  onSelectNode
}) {
  const nodeTypes = useMemo(
    () => ({
      triggerNode: CustomNode,
      actionNode: CustomNode,
      aiNode: CustomNode,
      transformNode: CustomNode,
      default: CustomNode
    }),
    []
  );

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback(
    (event, node) => {
      onSelectNode(node);
    },
    [onSelectNode]
  );

  return (
    <div className="w-full h-full bg-slate-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        fitView
      >
        <Background color="#cbd5e1" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  );
}

