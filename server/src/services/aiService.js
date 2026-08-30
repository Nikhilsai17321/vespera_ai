const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const env = require('../config/env');

const generateDeterministicGraph = (promptText) => {
  const text = promptText.toLowerCase();
  const nodes = [];
  const edges = [];

  // Node 1: Trigger Node
  nodes.push({
    id: 'node_trigger_1',
    type: 'triggerNode',
    position: { x: 100, y: 150 },
    data: {
      label: 'Manual / Webhook Trigger',
      provider: text.includes('sheet') ? 'google-sheets' : 'webhook',
      event: text.includes('sheet') ? 'new_row' : 'webhook_received',
      config: { endpoint: '/api/v1/trigger', description: 'Triggers workflow execution' }
    }
  });

  // Node 2: Logic / Parsing / AI Decision
  if (text.includes('invoice') || text.includes('classify') || text.includes('analyze') || text.includes('priority')) {
    nodes.push({
      id: 'node_ai_2',
      type: 'aiNode',
      position: { x: 400, y: 150 },
      data: {
        label: 'AI Content Analyzer',
        provider: 'gemini',
        model: 'gemini-1.5-flash',
        config: {
          promptTemplate: 'Analyze input payload, extract sentiment, intent, and priority level.',
          outputKey: 'analysisResult'
        }
      }
    });
    edges.push({ id: 'edge_1_2', source: 'node_trigger_1', target: 'node_ai_2', animated: true });
  } else {
    nodes.push({
      id: 'node_transform_2',
      type: 'transformNode',
      position: { x: 400, y: 150 },
      data: {
        label: 'Transform & Filter Data',
        provider: 'transform',
        config: { mapping: '{ summary: input.title || input.message }' }
      }
    });
    edges.push({ id: 'edge_1_2', source: 'node_trigger_1', target: 'node_transform_2', animated: true });
  }

  // Node 3: Action Node (Gmail, Slack, Discord, Google Sheets)
  let actionLabel = 'Send Email Notification';
  let actionProvider = 'gmail';
  let actionConfig = { to: 'operator@example.com', subject: 'Automated Alert', body: 'Workflow trigger executed successfully.' };

  if (text.includes('slack')) {
    actionLabel = 'Post Slack Message';
    actionProvider = 'slack';
    actionConfig = { channel: '#general', message: 'Automated alert: {{input.summary || "Trigger received"}}' };
  } else if (text.includes('discord')) {
    actionLabel = 'Send Discord Embed';
    actionProvider = 'discord';
    actionConfig = { channel: 'announcements', content: 'New notification from Agentflow_AI' };
  } else if (text.includes('sheet') || text.includes('row')) {
    actionLabel = 'Append Google Sheet Row';
    actionProvider = 'google-sheets';
    actionConfig = { spreadsheetId: 'sheet_123', range: 'Sheet1!A:E' };
  }

  const prevNodeId = nodes[nodes.length - 1].id;
  const actionNodeId = 'node_action_3';

  nodes.push({
    id: actionNodeId,
    type: 'actionNode',
    position: { x: 700, y: 150 },
    data: {
      label: actionLabel,
      provider: actionProvider,
      config: actionConfig
    }
  });

  edges.push({ id: `edge_${prevNodeId}_${actionNodeId}`, source: prevNodeId, target: actionNodeId, animated: true });

  // Optional Node 4: Secondary Action if multiple integrations mentioned
  if ((text.includes('slack') || text.includes('discord')) && text.includes('email')) {
    const secondaryNodeId = 'node_action_4';
    nodes.push({
      id: secondaryNodeId,
      type: 'actionNode',
      position: { x: 700, y: 300 },
      data: {
        label: 'Post Backup Notification to Slack',
        provider: 'slack',
        config: { channel: '#alerts', message: 'Email sent successfully.' }
      }
    });
    edges.push({ id: `edge_${prevNodeId}_${secondaryNodeId}`, source: prevNodeId, target: secondaryNodeId, animated: true });
  }

  return {
    name: promptText.length > 50 ? `${promptText.substring(0, 47)}...` : promptText,
    description: `Auto-generated workflow graph from prompt: "${promptText}"`,
    triggerConfig: { type: 'manual' },
    nodes,
    edges,
    tags: ['ai-generated', 'deterministic']
  };
};

const generateWorkflowFromPrompt = async (promptText) => {
  // 1. Try OpenRouter if API key is present
  if (env.OPENROUTER_API_KEY) {
    try {
      console.log('[AI Service] Attempting OpenRouter workflow generation...');
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'meta-llama/llama-3.3-70b-instruct:free',
          messages: [
            {
              role: 'system',
              content: `You are an AI workflow architect. Return ONLY valid JSON with keys: name, description, nodes (array of React Flow nodes with id, type [triggerNode, actionNode, aiNode, transformNode], position {x, y}, data {label, provider, config}), edges (array of React Flow edges with id, source, target, animated: true), tags.`
            },
            { role: 'user', content: promptText }
          ]
        },
        {
          headers: {
            Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      const content = response.data.choices[0].message.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.nodes && parsed.edges) {
          return { ...parsed, generatorUsed: 'openrouter' };
        }
      }
    } catch (err) {
      console.warn(`[AI Service] OpenRouter generation failed (${err.message}). Falling back.`);
    }
  }

  // 2. Try Gemini if API key is present
  if (env.GEMINI_API_KEY) {
    try {
      console.log('[AI Service] Attempting Google Gemini workflow generation...');
      const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `Return ONLY JSON matching: { "name": string, "description": string, "nodes": [{"id": string, "type": "triggerNode"|"actionNode"|"aiNode"|"transformNode", "position": {"x": number, "y": number}, "data": {"label": string, "provider": string, "config": object}}], "edges": [{"id": string, "source": string, "target": string, "animated": true}], "tags": [string] } for this automation prompt: "${promptText}"`;
      
      const result = await model.generateContent(prompt);
      const content = result.response.text();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.nodes && parsed.edges) {
          return { ...parsed, generatorUsed: 'gemini' };
        }
      }
    } catch (err) {
      console.warn(`[AI Service] Gemini generation failed (${err.message}). Falling back.`);
    }
  }

  // 3. Deterministic rule-based builder fallback
  console.log('[AI Service] Using deterministic rule-based builder fallback.');
  const graph = generateDeterministicGraph(promptText);
  return { ...graph, generatorUsed: 'deterministic' };
};

module.exports = {
  generateWorkflowFromPrompt
};

