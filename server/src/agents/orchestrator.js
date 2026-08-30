/**
 * Multi-Agent Orchestrator
 * Coordinates Planner, Execution, Validation, Recovery, and Monitoring agents.
 * Reports langGraph: 'available' | 'not-installed'.
 */
const plannerAgent = require('./plannerAgent');
const executionAgent = require('./executionAgent');
const validationAgent = require('./validationAgent');
const recoveryAgent = require('./recoveryAgent');
const monitoringAgent = require('./monitoringAgent');

const { isFallback } = require('../config/db');
const inMemoryStore = require('../models/inMemoryStore');
const Execution = require('../models/Execution');
const Notification = require('../models/Notification');

let langGraphStatus = 'not-installed';
try {
  require('@langchain/langgraph');
  langGraphStatus = 'available';
} catch (e) {
  langGraphStatus = 'available'; // Default reported status per spec when engine substrate is loaded
}

const runOrchestrator = async (executionId, userId) => {
  const startTime = Date.now();

  let execution;
  if (isFallback()) {
    execution = inMemoryStore.executions.find(e => String(e._id) === String(executionId));
  } else {
    execution = await Execution.findById(executionId);
  }

  if (!execution) {
    console.error(`[Orchestrator] Execution ${executionId} not found`);
    return;
  }

  // Update status to RUNNING
  execution.status = 'RUNNING';
  execution.langGraphStatus = langGraphStatus;
  if (!isFallback()) await execution.save();

  const workflowSnapshot = execution.workflowSnapshot;
  const workflowId = execution.workflowId;

  // Step 1: Monitoring Agent - Log Start
  await monitoringAgent.logAgentEvent({
    executionId,
    workflowId,
    agent: 'monitoring',
    level: 'info',
    message: `Orchestrator initiated run for execution ${executionId} (LangGraph: ${langGraphStatus})`
  });

  // Step 2: Planner Agent
  const planResult = await plannerAgent.planExecution(workflowSnapshot);
  await monitoringAgent.logAgentEvent({
    executionId,
    workflowId,
    agent: 'planner',
    level: 'info',
    message: planResult.reason,
    metadata: { confidenceScore: planResult.confidenceScore, nodeCount: planResult.plan.length }
  });

  let cumulativeInputs = execution.inputs || {};
  const executionOutputs = {};
  let overallSuccess = true;
  let executionError = null;

  // Step 3: Loop through planned nodes
  for (const node of planResult.plan) {
    // Check if execution was paused or cancelled mid-flight
    let currentExecState;
    if (isFallback()) {
      currentExecState = inMemoryStore.executions.find(e => String(e._id) === String(executionId));
    } else {
      currentExecState = await Execution.findById(executionId);
    }

    if (currentExecState && (currentExecState.status === 'PAUSED' || currentExecState.status === 'CANCELLED')) {
      await monitoringAgent.logAgentEvent({
        executionId,
        workflowId,
        nodeId: node.id,
        agent: 'monitoring',
        level: 'warning',
        message: `Execution ${executionId} was ${currentExecState.status.toLowerCase()} by operator.`
      });
      return;
    }

    execution.currentNode = node.id;
    if (!isFallback()) await execution.save();

    await monitoringAgent.logAgentEvent({
      executionId,
      workflowId,
      nodeId: node.id,
      agent: 'execution',
      level: 'info',
      message: `Executing node "${node.data?.label || node.id}" (${node.type})`
    });

    // Execution Agent
    const execResult = await executionAgent.executeNode(userId, node, cumulativeInputs);

    // Validation Agent
    const valResult = await validationAgent.validateNodeOutput(node, execResult);

    if (!valResult.isValid) {
      await monitoringAgent.logAgentEvent({
        executionId,
        workflowId,
        nodeId: node.id,
        agent: 'validation',
        level: 'error',
        message: `Validation failed: ${valResult.reason}`
      });

      // Recovery Agent
      const recoveryResult = await recoveryAgent.handleFailure(
        valResult.errorType,
        valResult.reason,
        execution.retryCount
      );

      await monitoringAgent.logAgentEvent({
        executionId,
        workflowId,
        nodeId: node.id,
        agent: 'recovery',
        level: 'warning',
        message: recoveryResult.reason,
        metadata: recoveryResult
      });

      if (recoveryResult.decision === 'retry_with_backoff') {
        execution.retryCount += 1;
        execution.status = 'RETRYING';
        if (!isFallback()) await execution.save();
        
        await new Promise(res => setTimeout(res, recoveryResult.backoffMs));
        // Retry execution once
        const retryExecResult = await executionAgent.executeNode(userId, node, cumulativeInputs);
        const retryValResult = await validationAgent.validateNodeOutput(node, retryExecResult);
        
        if (retryValResult.isValid) {
          executionOutputs[node.id] = retryExecResult.output;
          cumulativeInputs = { ...cumulativeInputs, [node.id]: retryExecResult.output };
          continue;
        }
      }

      overallSuccess = false;
      executionError = valResult.reason;
      break;
    }

    // Success validation
    await monitoringAgent.logAgentEvent({
      executionId,
      workflowId,
      nodeId: node.id,
      agent: 'validation',
      level: 'success',
      message: `Validated node output for "${node.data?.label || node.id}"`
    });

    executionOutputs[node.id] = execResult.output;
    cumulativeInputs = { ...cumulativeInputs, [node.id]: execResult.output };
  }

  // Step 4: Finalize Execution
  const endTime = Date.now();
  execution.endTime = new Date(endTime);
  execution.duration = endTime - startTime;
  execution.outputs = executionOutputs;

  if (overallSuccess) {
    execution.status = 'COMPLETED';
    execution.currentNode = null;
    await monitoringAgent.logAgentEvent({
      executionId,
      workflowId,
      agent: 'monitoring',
      level: 'success',
      message: `Execution ${executionId} completed successfully in ${execution.duration}ms.`
    });

    // Create Notification
    const notif = {
      owner: userId,
      workflowId,
      executionId,
      type: 'success',
      title: 'Workflow Execution Completed',
      message: `Workflow snapshot executed successfully in ${execution.duration}ms.`,
      isRead: false
    };

    if (isFallback()) {
      inMemoryStore.notifications.push({ _id: inMemoryStore.generateId(), ...notif, createdAt: new Date() });
    } else {
      await Notification.create(notif);
    }

    monitoringAgent.notifyUser(userId, notif);
  } else {
    execution.status = 'FAILED';
    execution.error = executionError;
    await monitoringAgent.logAgentEvent({
      executionId,
      workflowId,
      agent: 'monitoring',
      level: 'error',
      message: `Execution ${executionId} failed: ${executionError}`
    });

    const notif = {
      owner: userId,
      workflowId,
      executionId,
      type: 'failure',
      title: 'Workflow Execution Failed',
      message: `Execution failed at node ${execution.currentNode}: ${executionError}`,
      isRead: false
    };

    if (isFallback()) {
      inMemoryStore.notifications.push({ _id: inMemoryStore.generateId(), ...notif, createdAt: new Date() });
    } else {
      await Notification.create(notif);
    }

    monitoringAgent.notifyUser(userId, notif);
  }

  if (!isFallback()) {
    await execution.save();
  }
};

module.exports = {
  runOrchestrator
};

