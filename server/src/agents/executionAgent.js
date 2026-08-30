/**
 * Execution Agent
 * Runs each node against integration service or AI provider.
 */
const integrationService = require('../services/integrationService');
const aiService = require('../services/aiService');

const executeNode = async (userId, node, inputs) => {
  const { type, data } = node;
  const provider = data?.provider || 'default';
  const config = data?.config || {};

  console.log(`[Execution Agent] Running node ${node.id} (${type} / ${provider})`);

  switch (type) {
    case 'triggerNode':
      return {
        success: true,
        nodeId: node.id,
        output: {
          event: data?.event || 'triggered',
          payload: inputs || { timestamp: new Date().toISOString() }
        }
      };

    case 'actionNode': {
      if (['gmail', 'slack', 'discord', 'google-sheets'].includes(provider)) {
        try {
          const actionName = config.action || 'send';
          const result = await integrationService.executeIntegrationAction(userId, provider, actionName, { ...config, ...inputs });
          return {
            success: true,
            nodeId: node.id,
            output: result
          };
        } catch (err) {
          return {
            success: false,
            nodeId: node.id,
            errorType: err.code || 'API_FAILURE',
            error: err.message
          };
        }
      }

      return {
        success: true,
        nodeId: node.id,
        output: { status: 'action_completed', config }
      };
    }

    case 'aiNode': {
      const promptTemplate = config.promptTemplate || 'Process input: ' + JSON.stringify(inputs);
      const generated = await aiService.generateWorkflowFromPrompt(promptTemplate);
      return {
        success: true,
        nodeId: node.id,
        output: {
          analysis: 'AI node processing completed',
          aiResult: generated
        }
      };
    }

    case 'transformNode':
    default:
      return {
        success: true,
        nodeId: node.id,
        output: {
          transformed: true,
          inputReceived: inputs,
          timestamp: new Date().toISOString()
        }
      };
  }
};

module.exports = {
  executeNode
};

