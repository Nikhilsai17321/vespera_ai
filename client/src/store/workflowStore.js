import { create } from 'zustand';

export const useWorkflowStore = create((set, get) => ({
  activeWorkflow: null,
  nodes: [],
  edges: [],
  selectedNode: null,
  isSaving: false,
  isGenerating: false,

  setActiveWorkflow: (workflow) => {
    set({
      activeWorkflow: workflow,
      nodes: workflow?.nodes || [],
      edges: workflow?.edges || [],
      selectedNode: null
    });
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    // Basic node state handler
  },

  addNode: (node) => {
    set((state) => ({ nodes: [...state.nodes, node] }));
  },

  updateNodeData: (nodeId, data) => {
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n)),
      selectedNode: state.selectedNode?.id === nodeId ? { ...state.selectedNode, data: { ...state.selectedNode.data, ...data } } : state.selectedNode
    }));
  },

  selectNode: (node) => set({ selectedNode: node }),

  clearSelectedNode: () => set({ selectedNode: null }),

  setIsGenerating: (val) => set({ isGenerating: val }),
  setIsSaving: (val) => set({ isSaving: val })
}));

