const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== Agentflow_AI System & API Verification ===\n');

  try {
    // 1. Health Check
    const healthRes = await axios.get(`${BASE_URL}/health`);
    console.log('✔ Health Check:', healthRes.data);

    // 2. User Registration
    const email = `test_operator_${Date.now()}@agentflow.ai`;
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Verification Operator',
      email,
      password: 'Password123!',
      role: 'operator'
    });
    console.log('✔ User Registration:', regRes.data.success, 'User ID:', regRes.data.data.user._id);

    const token = regRes.data.data.token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    // 3. AI Workflow Generation
    const genRes = await axios.post(
      `${BASE_URL}/workflows/generate`,
      { prompt: 'When an email arrives, analyze lead intent with AI and post summary to Slack #leads' },
      { headers: authHeaders }
    );
    console.log('✔ AI Workflow Generation:', genRes.data.success, 'Engine:', genRes.data.data.generatorUsed, 'Nodes count:', genRes.data.data.nodes.length);

    // 4. Create Workflow
    const createWfRes = await axios.post(
      `${BASE_URL}/workflows`,
      {
        name: genRes.data.data.name,
        description: genRes.data.data.description,
        status: 'active',
        nodes: genRes.data.data.nodes,
        edges: genRes.data.data.edges
      },
      { headers: authHeaders }
    );
    const workflowId = createWfRes.data.data._id;
    console.log('✔ Workflow Created:', createWfRes.data.success, 'Workflow ID:', workflowId);

    // 5. Trigger Execution Run
    const execRes = await axios.post(
      `${BASE_URL}/workflows/${workflowId}/execute`,
      { inputs: { sampleLead: 'John Doe' } },
      { headers: authHeaders }
    );
    const executionId = execRes.data.data._id;
    console.log('✔ Execution Triggered:', execRes.data.success, 'Execution ID:', executionId);

    // 6. Wait 1.5 seconds for orchestrator execution to finish
    await new Promise(r => setTimeout(r, 1500));

    // 7. Fetch Timeline Logs
    const logsRes = await axios.get(`${BASE_URL}/executions/${executionId}/timeline`, { headers: authHeaders });
    console.log('✔ Execution Timeline Logs Count:', logsRes.data.data.length);
    logsRes.data.data.forEach(l => {
      console.log(`   - [${l.agent.toUpperCase()}] (${l.level}): ${l.message}`);
    });

    console.log('\n🎉 ALL SYSTEM VERIFICATION TESTS PASSED SUCCESSFULLY!');
  } catch (error) {
    console.error('❌ Verification failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

runTests();

