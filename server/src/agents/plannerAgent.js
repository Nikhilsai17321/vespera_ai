/**
 * Planner Agent
 * Decides node ordering and emits confidence score.
 */
const planExecution = async (workflowSnapshot) => {
  const nodes = workflowSnapshot.nodes || [];
  const edges = workflowSnapshot.edges || [];

  if (nodes.length === 0) {
    return {
      plan: [],
      confidenceScore: 0.0,
      reason: 'No nodes present in workflow snapshot'
    };
  }

  // Topological sorting based on edges
  const inDegree = {};
  const adjList = {};

  nodes.forEach(n => {
    inDegree[n.id] = 0;
    adjList[n.id] = [];
  });

  edges.forEach(e => {
    if (adjList[e.source] && inDegree[e.target] !== undefined) {
      adjList[e.source].push(e.target);
      inDegree[e.target] += 1;
    }
  });

  const queue = nodes.filter(n => inDegree[n.id] === 0).map(n => n.id);
  const executionOrder = [];

  while (queue.length > 0) {
    const currentId = queue.shift();
    executionOrder.push(currentId);

    const neighbors = adjList[currentId] || [];
    for (const neighbor of neighbors) {
      inDegree[neighbor] -= 1;
      if (inDegree[neighbor] === 0) {
        queue.push(neighbor);
      }
    }
  }

  // Handle remaining unvisited nodes if graph has disconnected nodes
  nodes.forEach(n => {
    if (!executionOrder.includes(n.id)) {
      executionOrder.push(n.id);
    }
  });

  const orderedNodes = executionOrder.map(id => nodes.find(n => n.id === id));
  const confidenceScore = nodes.length > 0 ? 0.95 : 0.5;

  return {
    plan: orderedNodes,
    confidenceScore,
    reason: `Planned execution path across ${orderedNodes.length} nodes successfully.`
  };
};

module.exports = {
  planExecution
};

